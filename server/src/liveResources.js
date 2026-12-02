/**
 * Live Real Resource Fetcher
 * Retrieves genuine YouTube videos, online courses, and books from public APIs
 * for any arbitrary skill without fabricating titles or links.
 */

const PIPED_INSTANCES = [
  'https://api.piped.private.coffee',
];

function formatDurationSeconds(sec) {
  const num = Number(sec);
  if (!Number.isFinite(num) || num <= 0) return 'Video lesson';
  const hrs = Math.floor(num / 3600);
  const mins = Math.max(1, Math.round((num % 3600) / 60));
  if (hrs > 0) return `${hrs}h ${mins}m video`;
  return `${mins} min video`;
}

function titleFromCourseraSlug(url) {
  const slug = String(url || '').split('/').filter(Boolean).pop() || 'Online Course';
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 5500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchLiveYoutubeVideos(skillName, level = 'beginner', limit = 4) {
  const query = `${skillName} ${level} tutorial course`;
  for (const base of PIPED_INSTANCES) {
    try {
      const res = await fetchWithTimeout(
        `${base}/search?q=${encodeURIComponent(query)}&filter=videos`,
        { headers: { 'User-Agent': 'Skill-Verse/1.0' } }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const items = Array.isArray(data?.items) ? data.items : [];
      const videos = [];
      const seen = new Set();

      for (const item of items) {
        const match = String(item?.url || '').match(/v=([A-Za-z0-9_-]{11})/);
        if (!match) continue;
        const videoId = match[1];
        if (seen.has(videoId)) continue;
        seen.add(videoId);

        videos.push({
          id: `live-yt-${videoId}`,
          type: 'youtube',
          platform: 'YouTube',
          difficulty: level,
          title: item.title || `${skillName} Video Lesson`,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          author: item.uploaderName || 'YouTube Creator',
          durationOrPages: formatDurationSeconds(item.duration),
          description: `Video lesson on ${skillName} by ${item.uploaderName || 'YouTube Creator'}.`,
          whyRecommended: `Recommended ${level} YouTube walkthrough covering ${skillName} concepts.`,
        });
        if (videos.length >= limit) break;
      }

      if (videos.length > 0) return videos;
    } catch {
      // Try next mirror or fall through
    }
  }
  return [];
}

export async function fetchLiveBooks(skillName, level = 'beginner', limit = 4) {
  try {
    const res = await fetchWithTimeout(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(skillName)}&limit=${limit + 8}`,
      { headers: { 'User-Agent': 'Skill-Verse/1.0' } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const docs = Array.isArray(data?.docs) ? data.docs : [];
    // Prioritize books that have an actual scanned cover image
    const sortedDocs = [...docs].sort((a, b) => Number(Boolean(b.cover_i)) - Number(Boolean(a.cover_i)));
    const books = [];
    const seen = new Set();

    for (const doc of sortedDocs) {
      if (!doc?.key || !doc?.title) continue;
      const url = `https://openlibrary.org${doc.key}`;
      if (seen.has(url)) continue;
      seen.add(url);

      const author = Array.isArray(doc.author_name) && doc.author_name[0]
        ? doc.author_name[0]
        : 'Published Author';
      const year = doc.first_publish_year ? ` (${doc.first_publish_year})` : '';
      const imageUrl = doc.cover_i
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
        : null;

      books.push({
        id: `live-bk-${doc.key.replace(/[^a-zA-Z0-9]/g, '')}`,
        type: 'book',
        platform: 'Open Library',
        difficulty: level,
        title: doc.title,
        url,
        ...(imageUrl ? { imageUrl } : {}),
        author,
        durationOrPages: doc.number_of_pages_median
          ? `${doc.number_of_pages_median} pages`
          : `Book${year}`,
        description: `Published book on ${skillName} by ${author}${year}.`,
        whyRecommended: `Structured reference book to deepen ${level} mastery of ${skillName}.`,
      });
      if (books.length >= limit) break;
    }

    return books;
  } catch {
    return [];
  }
}

function extractMetaImage(html, baseUrl) {
  const patterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
  ];
  for (const p of patterns) {
    const m = html.match(p);
    if (m?.[1]) {
      try {
        return new URL(m[1], baseUrl).href;
      } catch {
        // Ignore invalid URL
      }
    }
  }
  return null;
}

async function resolveCourseBanner(url) {
  try {
    const res = await fetchWithTimeout(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, 3500);
    if (!res.ok) return null;
    const html = await res.text();
    return extractMetaImage(html, url);
  } catch {
    return null;
  }
}

export async function fetchLiveCourses(skillName, level = 'beginner', limit = 4) {
  const courses = [];
  const seenUrls = new Set();

  // 1. Coursera public catalog JSON-LD
  try {
    const res = await fetchWithTimeout(
      `https://www.coursera.org/courses?query=${encodeURIComponent(skillName)}`,
      { headers: { 'User-Agent': 'Mozilla/5.0' } }
    );
    if (res.ok) {
      const html = await res.text();
      const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
      const rawCandidates = [];
      for (const block of ldBlocks) {
        try {
          const parsed = JSON.parse(block[1]);
          if (parsed['@type'] !== 'ItemList' || !Array.isArray(parsed.itemListElement)) continue;
          for (const el of parsed.itemListElement) {
            const url = el.item?.url || el.url;
            if (!url || !url.includes('coursera.org/') || seenUrls.has(url)) continue;
            seenUrls.add(url);
            rawCandidates.push({
              url,
              title: el.item?.name || titleFromCourseraSlug(url),
              provider: el.item?.provider?.name || 'Coursera',
              image: el.item?.image || null,
            });
            if (rawCandidates.length >= limit) break;
          }
        } catch {
          // Ignore malformed JSON-LD block
        }
        if (rawCandidates.length >= limit) break;
      }

      const banners = await Promise.all(
        rawCandidates.map((c) => (c.image ? Promise.resolve(c.image) : resolveCourseBanner(c.url)))
      );

      rawCandidates.forEach((c, idx) => {
        courses.push({
          id: `live-cr-coursera-${courses.length + 1}-${Date.now().toString(36).slice(-4)}`,
          type: 'course',
          platform: 'Coursera',
          difficulty: level,
          title: c.title,
          url: c.url,
          ...(banners[idx] ? { imageUrl: banners[idx] } : {}),
          author: c.provider,
          durationOrPages: 'Self-paced online course',
          description: `Structured online course on ${skillName} hosted on Coursera.`,
          whyRecommended: `Guided syllabus with graded exercises for ${skillName} at ${level} pace.`,
        });
      });
    }
  } catch {
    // Ignore Coursera lookup failure
  }

  // 2. MIT Open Learning public API
  if (courses.length < limit) {
    try {
      const res = await fetchWithTimeout(
        `https://api.learn.mit.edu/api/v1/learning_resources_search/?q=${encodeURIComponent(skillName)}&resource_type=course&limit=4`,
        { headers: { 'User-Agent': 'Skill-Verse/1.0' } }
      );
      if (res.ok) {
        const data = await res.json();
        const results = Array.isArray(data?.results) ? data.results : [];
        for (const item of results) {
          if (!item?.url || !item?.title || seenUrls.has(item.url)) continue;
          seenUrls.add(item.url);
          const org = item.offered_by?.name || item.platform?.name || 'MIT Open Learning';
          const imageUrl = item.image?.url || null;
          courses.push({
            id: `live-cr-mit-${courses.length + 1}`,
            type: 'course',
            platform: item.platform?.name || 'MIT Open Learning',
            difficulty: level,
            title: item.title,
            url: item.url,
            ...(imageUrl ? { imageUrl } : {}),
            author: org,
            durationOrPages: 'University course',
            description: `Course on ${skillName} offered through ${org}.`,
            whyRecommended: `University-grade curriculum covering ${skillName} concepts.`,
          });
          if (courses.length >= limit) break;
        }
      }
    } catch {
      // Ignore MIT lookup failure
    }
  }

  // 3. Wikiversity open courses fallback if still < limit
  if (courses.length < limit) {
    try {
      const res = await fetchWithTimeout(
        `https://en.wikiversity.org/w/api.php?action=opensearch&search=${encodeURIComponent(skillName)}&limit=4&format=json`,
        { headers: { 'User-Agent': 'Skill-Verse/1.0' } }
      );
      if (res.ok) {
        const data = await res.json();
        const titles = Array.isArray(data?.[1]) ? data[1] : [];
        const urls = Array.isArray(data?.[3]) ? data[3] : [];
        for (let i = 0; i < titles.length; i++) {
          const url = urls[i];
          if (!url || seenUrls.has(url)) continue;
          seenUrls.add(url);
          courses.push({
            id: `live-cr-wv-${courses.length + 1}`,
            type: 'course',
            platform: 'Wikiversity',
            difficulty: level,
            title: `${titles[i]} (Open Course)`,
            url,
            author: 'Wikiversity',
            durationOrPages: 'Open self-study course',
            description: `Open-access learning modules and exercises for ${titles[i]}.`,
            whyRecommended: `Free structured study modules for ${skillName}.`,
          });
          if (courses.length >= limit) break;
        }
      }
    } catch {
      // Ignore Wikiversity lookup failure
    }
  }

  return courses;
}

export async function fetchLiveResourcesForSkill({
  skillName,
  level = 'beginner',
  roadmapTopics = [],
  existingResources = [],
}) {
  const existingVideos = existingResources.filter((r) => r.type === 'youtube').length;
  const existingCourses = existingResources.filter((r) => r.type === 'course').length;
  const existingBooks = existingResources.filter((r) => r.type === 'book').length;

  const [videos, courses, books] = await Promise.all([
    existingVideos < 3 ? fetchLiveYoutubeVideos(skillName, level, 4) : Promise.resolve([]),
    existingCourses < 3 ? fetchLiveCourses(skillName, level, 4) : Promise.resolve([]),
    existingBooks < 3 ? fetchLiveBooks(skillName, level, 4) : Promise.resolve([]),
  ]);

  const combined = [...videos, ...courses, ...books];
  return combined.map((item, idx) => ({
    ...item,
    roadmapTopicId:
      item.roadmapTopicId ||
      (roadmapTopics.length > 0 ? roadmapTopics[idx % roadmapTopics.length].id : 'dyn-1'),
  }));
}
