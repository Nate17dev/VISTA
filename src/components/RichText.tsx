import { Fragment, type ReactNode } from 'react';

/**
 * Renders the model's light markdown (paragraphs, headings, bullets, **bold**,
 * `code`) as React elements. Never as HTML: model output can echo scanner
 * data, which the target controls.
 */
export function RichText({ text }: { text: string }): JSX.Element {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-2.5">
      {blocks.map((block, bi) => {
        const lines = block.split('\n');
        if (lines.length === 1 && /^#{1,4}\s+/.test(lines[0])) {
          return (
            <h4 key={bi} className="pt-1 text-[13px] font-semibold text-ink">
              {inline(lines[0].replace(/^#+\s*/, ''))}
            </h4>
          );
        }
        if (lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l))) {
          const ordered = /^\s*\d+\./.test(lines[0]);
          const Tag = ordered ? 'ol' : 'ul';
          return (
            <Tag key={bi} className={ordered ? 'list-decimal space-y-1 pl-5' : 'list-disc space-y-1 pl-4'}>
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^\s*([-*•]|\d+\.)\s+/, ''))}</li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                {inline(l.replace(/^#+\s*/, ''))}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i} className="rounded bg-canvas px-1 font-mono text-xs text-accent-soft">{part.slice(1, -1)}</code>;
    return part;
  });
}
