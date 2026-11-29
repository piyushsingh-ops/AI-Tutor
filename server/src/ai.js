/**
 * AI Tutor Service with Gemini API integration and contextual fallback
 */

export async function askAiTutor({ skill, level, message, history = [] }) {
  const apiKey = process.env.GEMINI_API_KEY;

  const systemInstruction = `You are an expert AI Tutor for "${skill}" at the "${level}" level.
Your mission is to help the learner understand concepts deeply, solve their doubts, provide actionable practice tips, and assist with their study schedule and planning.
Rules:
- Be encouraging, clear, and direct.
- Explain technical ideas simply with concrete examples or analogies.
- Suggest a practical next step or drill.
- Keep your response structured and concise (around 150-220 words).`;

  if (apiKey) {
    try {
      // Call Google Gemini API
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
      
      const contents = [];
      // Include recent history if any
      for (const turn of history.slice(-6)) {
        contents.push({
          role: turn.sender === 'user' ? 'user' : 'model',
          parts: [{ text: turn.text }]
        });
      }

      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          return { reply, source: 'gemini-live' };
        }
      } else {
        const errText = await response.text();
        console.warn("Gemini API returned error, falling back to smart local tutor:", errText);
      }
    } catch (err) {
      console.warn("Gemini API call failed, using local tutor model:", err.message);
    }
  }

  // Smart Contextual Local AI Tutor Engine (guarantees instantaneous, relevant responses even without API key)
  const reply = generateSmartTutorResponse(skill, level, message);
  return { reply, source: 'local-tutor-engine' };
}

function generateSmartTutorResponse(skill, level, message) {
  const query = message.toLowerCase();
  const capSkill = skill.charAt(0).toUpperCase() + skill.slice(1);
  const capLevel = level.charAt(0).toUpperCase() + level.slice(1);

  if (query.includes('schedule') || query.includes('plan') || query.includes('time') || query.includes('routine')) {
    return `For **${capSkill}** at the **${capLevel}** level, here is an optimal weekly practice schedule:

📅 **Recommended Cadence: 4-5 sessions/week (30-45 mins each)**
1. **Warm-up & Fundamentals (10 mins):** Review core mechanics and basic drills without pressure.
2. **Deliberate Challenge (20 mins):** Work on one targeted concept slightly outside your comfort zone (check the Roadmap tab!).
3. **Synthesis & Application (10 mins):** Apply what you learned in a mini-project, live play, or real-world problem.
4. **Debrief (5 mins):** Note 1 thing you did well and 1 friction point to attack tomorrow.

🎯 **Next Step:** Check out Topic 1 or 2 on the Roadmap tab and set a timer for 25 minutes today!`;
  }

  if (query.includes('where to start') || query.includes('how to start') || query.includes('beginner') || query.includes('basics')) {
    return `Welcome to **${capSkill}**! The absolute key at the **${capLevel}** stage is to avoid cognitive overload and master the high-leverage primitives first.

🔑 **Top 3 Priorities to Start:**
1. **Understand the Core Mental Model:** Know the primary objectives, key terms, and the layout of the discipline.
2. **Develop Clean Habits Early:** Posture, correct form, and avoiding bad shortcuts pay compound interest later.
3. **Micro-Practices:** 15 minutes of daily focused effort beats a 2-hour cram session once a week every single time.

🚀 **Actionable Drill:** Head over to the **Roadmap** tab right now and mark off the first topic after completing its quick practical exercise!`;
  }

  if (query.includes('mistake') || query.includes('hard') || query.includes('struggling') || query.includes('stuck') || query.includes('plateau')) {
    return `Hitting a plateau or feeling friction is actually the strongest indicator that your brain is actively reorganizing neural pathways for **${capSkill}**!

💡 **How to Break Through at the ${capLevel} Level:**
1. **Isolate the Micro-Step:** Don't practice the whole exercise. Identify the exact 3-second transition or step where you fumble, and loop *just that step* 10 times slowly.
2. **Slow Down to 50% Speed:** Speed is a byproduct of clean precision. If you can't do it slowly with zero tension, you can't do it reliably at tempo.
3. **Self-Review:** Record or log your attempt. You will immediately spot subtle flaws you couldn't perceive in the heat of the moment.

What specific exercise or concept in ${capSkill} is causing the most trouble right now? Tell me and we will break it down!`;
  }

  if (query.includes('resource') || query.includes('book') || query.includes('video') || query.includes('recommend')) {
    return `I've curated top-tier, battle-tested learning materials for **${capSkill} (${capLevel})**!

📚 Check out the **Resources tab** in the top navigation to access:
- **Guided Video Masterclasses:** Step-by-step visual demonstrations by recognized masters.
- **Foundational Books:** Deep dive theory and structured curricula.
- **Reference Papers & Guides:** High-yield articles to review on the go.

Which learning medium do you absorb information fastest with—video tutorials, structured reading, or hands-on interactive challenges?`;
  }

  if (query.includes('test') || query.includes('quiz') || query.includes('exam') || query.includes('check')) {
    return `Ready to test your knowledge in **${capSkill} (${capLevel})**?

Head over to the **Test tab** to take our diagnostic multiple-choice assessment. It features:
- Core tactical and theoretical scenarios.
- Instant scoring and detailed answer explanations.
- A direct measurement of your conceptual retention.

Go ahead and give it a shot—making mistakes on the quiz is one of the fastest ways to reinforce understanding!`;
  }

  // General tutor mentorship
  return `Great question regarding **${capSkill}**!

At the **${capLevel}** level, the most effective approach is to bridge concept with immediate physical or analytical execution:

1. **The Core Concept:** Every skill has fundamental leverage points. For ${capSkill}, focus on recognizing patterns early and keeping your execution relaxed and intentional.
2. **Key Insight:** Don't just absorb the idea passively—re-explain it in your own words or apply it to a quick problem immediately.
3. **Next Step:** Spend 15 minutes today experimenting with this concept, then take the quiz in the **Test** section to lock it in your long-term memory.

What specific scenario or subtopic within ${capSkill} would you like us to explore next?`;
}
