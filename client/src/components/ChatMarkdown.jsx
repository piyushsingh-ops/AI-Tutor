import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-slate-700/60 bg-[#14141a]">
      <div className="px-3.5 py-1.5 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <span className="font-mono uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-slate-400 hover:text-accent transition-colors cursor-pointer"
          title="Copy code"
        >
          {copied ? <Check className="w-3 h-3 text-accent" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs leading-relaxed font-mono text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text) {
  if (!text) return null;
  // Tokenize inline code, bold, italic, and markdown links
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-[#14141a] border border-slate-700/60 text-accent font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return (
        <em key={idx} className="italic text-slate-200">
          {part.slice(1, -1)}
        </em>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline hover:opacity-80"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return part;
  });
}

function renderTextSegment(segment, keyPrefix) {
  const lines = segment.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      elements.push(<div key={`${keyPrefix}-sp-${i}`} className="h-2" />);
      i++;
      continue;
    }

    // Markdown table
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|\s*[-:]+/.test(lines[i + 1].trim())
    ) {
      const headerCells = trimmed
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim());
      i += 2; // Skip header + separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(
          lines[i]
            .trim()
            .split('|')
            .slice(1, -1)
            .map((c) => c.trim())
        );
        i++;
      }
      elements.push(
        <div
          key={`${keyPrefix}-tbl-${i}`}
          className="my-3 overflow-x-auto rounded-xl border border-slate-800"
        >
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#14141a] border-b border-slate-800">
                {headerCells.map((cell, ci) => (
                  <th key={ci} className="px-3 py-2 font-semibold text-white">
                    {renderInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className="border-b border-slate-800/60 last:border-b-0">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 text-slate-200">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const cls =
        level === 1
          ? 'text-base font-bold text-white mt-3 mb-1.5'
          : level === 2
          ? 'text-sm font-bold text-white mt-3 mb-1'
          : 'text-sm font-semibold text-accent mt-2.5 mb-1';
      elements.push(
        <div key={`${keyPrefix}-h-${i}`} className={cls}>
          {renderInline(headingMatch[2])}
        </div>
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      elements.push(
        <blockquote
          key={`${keyPrefix}-bq-${i}`}
          className="my-2 pl-3 border-l-2 border-accent text-slate-300 italic"
        >
          {renderInline(trimmed.slice(2))}
        </blockquote>
      );
      i++;
      continue;
    }

    // Bullet list item
    if (/^[-*•]\s+/.test(trimmed)) {
      elements.push(
        <div key={`${keyPrefix}-ul-${i}`} className="flex items-start gap-2 ml-1.5 my-1">
          <span className="text-accent font-bold mt-0.5">•</span>
          <span className="text-slate-200 flex-1">{renderInline(trimmed.replace(/^[-*•]\s+/, ''))}</span>
        </div>
      );
      i++;
      continue;
    }

    // Numbered list item
    const numMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
    if (numMatch) {
      elements.push(
        <div key={`${keyPrefix}-ol-${i}`} className="flex items-start gap-2 ml-1.5 my-1">
          <span className="text-accent font-semibold shrink-0">{numMatch[1]}</span>
          <span className="text-slate-200 flex-1">{renderInline(numMatch[2])}</span>
        </div>
      );
      i++;
      continue;
    }

    // Paragraph
    elements.push(
      <p key={`${keyPrefix}-p-${i}`} className="my-1 text-slate-200 leading-relaxed">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return elements;
}

export default function ChatMarkdown({ content }) {
  if (!content) return null;

  // Split by fenced code blocks ```lang\n...\n```
  const segments = String(content).split(/(```[\w-]*\n[\s\S]*?```)/g);

  return (
    <div className="space-y-0.5 break-words">
      {segments.map((seg, idx) => {
        if (seg.startsWith('```') && seg.endsWith('```')) {
          const firstNewline = seg.indexOf('\n');
          const lang = firstNewline > 3 ? seg.slice(3, firstNewline).trim() : '';
          const code =
            firstNewline !== -1
              ? seg.slice(firstNewline + 1, -3).replace(/\n$/, '')
              : seg.slice(3, -3);
          return <CodeBlock key={`cb-${idx}`} language={lang} code={code} />;
        }
        return <React.Fragment key={`txt-${idx}`}>{renderTextSegment(seg, `seg-${idx}`)}</React.Fragment>;
      })}
    </div>
  );
}
