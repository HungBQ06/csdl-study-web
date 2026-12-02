/**
 * Renders CSDL question/option text cleanly, preserving line breaks and formatting
 * SQL blocks, relational schemas, FD sets, and tabular data in readable monospace blocks.
 */
interface FormattedTextProps {
  text: string;
  className?: string;
}

const CODE_LINE_PATTERN =
  /^\s*(SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|GRANT|REVOKE|UNION|INTERSECT|EXCEPT|JOIN|LEFT|RIGHT|INNER|OUTER|ON\s|VALUES|SET\s|INTO\s|<[!/?]?[A-Za-z]|-{3,}|R\s*=|S\s*=|[A-Za-z_][A-Za-z0-9_]*\s*\([^)]+,[^)]+\)|[A-Z]{1,4}\s*->)/i;

export function FormattedText({ text, className = '' }: FormattedTextProps) {
  const lines = text.split('\n');
  if (lines.length <= 1) {
    const isCode = CODE_LINE_PATTERN.test(text);
    if (isCode) {
      return (
        <code
          className={`block font-mono text-[13px] bg-slate-100/90 dark:bg-slate-800/80 px-2.5 py-1.5 rounded-md text-slate-800 dark:text-slate-100 overflow-x-auto whitespace-pre-wrap ${className}`}
        >
          {text}
        </code>
      );
    }
    return <span className={className}>{text}</span>;
  }

  // Group consecutive code/table lines vs prose lines
  const blocks: { isCode: boolean; lines: string[] }[] = [];
  for (const line of lines) {
    const looksLikeTableRow = /^\s*(\d+\s+\S+|\S+\s+\d+\s+\d+|-{3,})/.test(line);
    const isCode = CODE_LINE_PATTERN.test(line) || looksLikeTableRow;
    const prev = blocks[blocks.length - 1];
    if (prev && prev.isCode === isCode) {
      prev.lines.push(line);
    } else {
      blocks.push({ isCode, lines: [line] });
    }
  }

  return (
    <div className={`space-y-1.5 ${className}`}>
      {blocks.map((blk, i) =>
        blk.isCode ? (
          <pre
            key={i}
            className="font-mono text-[12.5px] leading-relaxed bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 px-3 py-2 rounded-lg text-slate-800 dark:text-slate-100 overflow-x-auto whitespace-pre-wrap"
          >
            {blk.lines.join('\n')}
          </pre>
        ) : (
          <p key={i} className="whitespace-pre-line leading-relaxed">
            {blk.lines.join('\n')}
          </p>
        )
      )}
    </div>
  );
}
