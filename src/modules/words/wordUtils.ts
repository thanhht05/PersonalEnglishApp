export interface ExampleSegment {
  text: string;
  highlighted: boolean;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Splits an example sentence into segments, marking occurrences of the target
 * English term (case-insensitive, allowing basic English inflections like -s, -es, -ed, -ing).
 */
export function splitExampleForHighlight(example: string, term: string): ExampleSegment[] {
  const cleanedTerm = term.trim();
  if (!cleanedTerm || !example) {
    return [{ text: example, highlighted: false }];
  }

  const escaped = escapeRegExp(cleanedTerm);
  const regex = new RegExp(`(\\b${escaped}(?:s|es|ed|ing)?\\b)`, 'gi');
  const parts = example.split(regex);

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlighted: new RegExp(`^${escaped}(?:s|es|ed|ing)?$`, 'i').test(part),
    }));
}
