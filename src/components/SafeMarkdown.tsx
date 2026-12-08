import React from 'react';
import { sanitizeHttpUrl } from '../utils/sanitize';

interface SafeMarkdownProps {
  content: string;
  className?: string;
}

/**
 * Pure React JSX Markdown renderer.
 * Never uses dangerouslySetInnerHTML or innerHTML, and restricts links strictly to http(s)://.
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches `code`, **bold**, *italic*, or [label](url)
  const tokenRegex = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^)\s]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-[var(--canvas-bg)] border border-[var(--border-primary)] font-mono text-[11px] text-[var(--brand-accent)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-[var(--text-primary)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic text-[var(--text-secondary)]">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]\n]+)\]\(([^)\s]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, rawUrl] = linkMatch;
        const safeHref = sanitizeHttpUrl(rawUrl);
        if (safeHref) {
          nodes.push(
            <a
              key={key}
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--brand-accent)] underline underline-offset-2 hover:brightness-110 break-all"
            >
              {label}
            </a>
          );
        } else {
          nodes.push(<span key={key}>{label}</span>);
        }
      } else {
        nodes.push(token);
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ content, className = '' }) => {
  const normalized = (content || '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks: React.ReactNode[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(
        <div
          key={`code-${i}`}
          className="my-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] overflow-x-auto"
        >
          {lang && (
            <div className="px-3 py-1 border-b border-[var(--border-primary)] text-[10px] font-mono uppercase text-[var(--text-muted)]">
              {lang}
            </div>
          )}
          <pre className="p-3 text-xs font-mono text-[var(--brand-accent)] leading-relaxed whitespace-pre">
            {codeLines.join('\n')}
          </pre>
        </div>
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      blocks.push(
        <h4 key={`h3-${i}`} className="text-sm font-bold text-[var(--text-primary)] pt-1">
          {renderInline(line.slice(4), `h3-${i}`)}
        </h4>
      );
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      blocks.push(
        <h3 key={`h2-${i}`} className="text-base font-bold text-[var(--text-primary)] pt-1">
          {renderInline(line.slice(3), `h2-${i}`)}
        </h3>
      );
      i++;
      continue;
    }
    if (line.startsWith('# ')) {
      blocks.push(
        <h2 key={`h1-${i}`} className="text-base sm:text-lg font-bold text-[var(--text-primary)] pt-1">
          {renderInline(line.slice(2), `h1-${i}`)}
        </h2>
      );
      i++;
      continue;
    }

    // Unordered list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      const startIdx = i;
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${startIdx}`} className="space-y-1.5 pl-4 list-disc marker:text-[var(--brand-accent)]">
          {items.map((item, idx) => (
            <li key={`li-${startIdx}-${idx}`} className="text-xs sm:text-sm leading-relaxed">
              {renderInline(item, `ul-${startIdx}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      const startIdx = i;
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${startIdx}`} className="space-y-1.5 pl-5 list-decimal marker:text-[var(--brand-accent)] marker:font-mono">
          {items.map((item, idx) => (
            <li key={`oli-${startIdx}-${idx}`} className="text-xs sm:text-sm leading-relaxed">
              {renderInline(item, `ol-${startIdx}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [];
    const startIdx = i;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].startsWith('# ') &&
      !lines[i].startsWith('## ') &&
      !lines[i].startsWith('### ') &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={`p-${startIdx}`} className="text-xs sm:text-sm leading-relaxed">
        {renderInline(paraLines.join(' '), `p-${startIdx}`)}
      </p>
    );
  }

  return <div className={`space-y-2 text-[var(--text-primary)] font-sans ${className}`}>{blocks}</div>;
};
