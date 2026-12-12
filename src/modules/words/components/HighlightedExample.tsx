import { splitExampleForHighlight } from '../wordUtils';

export interface HighlightedExampleProps {
  example: string;
  term: string;
  className?: string;
}

export function HighlightedExample({
  example,
  term,
  className = '',
}: HighlightedExampleProps) {
  const segments = splitExampleForHighlight(example, term);

  return (
    <p className={`text-sm leading-relaxed text-slate-600 ${className}`}>
      {segments.map((seg, idx) =>
        seg.highlighted ? (
          <strong
            key={idx}
            className="rounded bg-indigo-50 px-1 py-0.5 font-semibold text-indigo-700"
          >
            {seg.text}
          </strong>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </p>
  );
}
