import {Fragment, type ReactNode} from 'react';

function renderInlineFormatting(line: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<Fragment key={keyCounter++}>{line.slice(lastIndex, match.index)}</Fragment>);
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={keyCounter++} className="font-semibold text-slate-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={keyCounter++} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(<Fragment key={keyCounter++}>{line.slice(lastIndex)}</Fragment>);
  }

  return parts;
}

export function MarkdownText({content, className = ''}: {content: string; className?: string}) {
  if (!content) return null;

  const lines = content.split('\n');
  const blocks: ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul key={keyPrefix} className="list-disc pl-5 space-y-1 my-2">
        {listBuffer.map((item, idx) => (
          <li key={idx}>{renderInlineFormatting(item)}</li>
        ))}
      </ul>,
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('- ')) {
      listBuffer.push(trimmed.slice(2));
    } else {
      flushList(`list-${index}`);
      if (trimmed === '') {
        blocks.push(<div key={`gap-${index}`} className="h-2" />);
      } else {
        blocks.push(
          <p key={`p-${index}`} className="leading-relaxed">
            {renderInlineFormatting(rawLine)}
          </p>,
        );
      }
    }
  });

  flushList('list-end');

  return <div className={`space-y-1 ${className}`}>{blocks}</div>;
}
