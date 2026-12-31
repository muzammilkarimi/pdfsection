import Link from 'next/link';

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Inline bold, code and [text](url) link renderer
function renderInline(str) {
  const parts = [];
  const regex = /(\*\*.*?\*\*|`.*?`|\[[^\]]+\]\([^)\s]+\))/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      parts.push(str.substring(lastIndex, match.index));
    }

    const segment = match[0];
    if (segment.startsWith('**') && segment.endsWith('**')) {
      parts.push(<strong key={match.index}>{segment.slice(2, -2)}</strong>);
    } else if (segment.startsWith('[')) {
      const [, label, href] = segment.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      parts.push(
        href.startsWith('/') ? (
          <Link key={match.index} href={href}>{label}</Link>
        ) : (
          <a key={match.index} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
        )
      );
    } else if (segment.startsWith('`') && segment.endsWith('`')) {
      parts.push(<code key={match.index}>{segment.slice(1, -1)}</code>);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < str.length) {
    parts.push(str.substring(lastIndex));
  }

  return parts.length > 0 ? parts : str;
}

/**
 * Turns a guide's markdown-like text into sections, one per "### " heading.
 * Each section is { heading, id, blocks } where blocks are JSX elements.
 */
export function parseSections(text) {
  const sections = [{ heading: null, id: null, blocks: [] }];
  let list = null; // { type: 'ul' | 'ol', items: [] }
  let paragraph = [];
  const current = () => sections.at(-1);

  const flushParagraph = (key) => {
    if (paragraph.length) {
      current().blocks.push(<p key={`p-${key}`}>{renderInline(paragraph.join(' '))}</p>);
      paragraph = [];
    }
  };

  const flushList = (key) => {
    if (!list) return;
    const ListTag = list.type;
    current().blocks.push(
      <ListTag key={`list-${key}`}>
        {list.items.map((item, i) => {
          const lead = item.match(/^\*\*(.*?)\*\*:(.*)$/);
          return lead ? (
            <li key={i}><strong>{lead[1]}:</strong>{renderInline(lead[2])}</li>
          ) : (
            <li key={i}>{renderInline(item)}</li>
          );
        })}
      </ListTag>
    );
    list = null;
  };

  const lines = (text || '').split('\n');
  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line || line === '---') {
      flushParagraph(idx);
      flushList(idx);
      return;
    }
    if (line.startsWith('### ')) {
      flushParagraph(idx);
      flushList(idx);
      const heading = line.slice(4);
      sections.push({ heading, id: slugify(heading), blocks: [] });
      return;
    }
    const ordered = /^\d+\.\s/.test(line);
    if (line.startsWith('* ') || ordered) {
      flushParagraph(idx);
      const type = ordered ? 'ol' : 'ul';
      if (!list || list.type !== type) {
        flushList(idx);
        list = { type, items: [] };
      }
      list.items.push(ordered ? line.replace(/^\d+\.\s/, '') : line.slice(2));
      return;
    }
    flushList(idx);
    paragraph.push(line);
  });
  flushParagraph(lines.length);
  flushList(lines.length);

  return sections.filter((section) => section.heading || section.blocks.length);
}
