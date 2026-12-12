import { describe, expect, it } from 'vitest';
import { parseDictionaryResponse, type RawDictionaryEntry } from './services/dictionaryService';
import { splitExampleForHighlight } from './wordUtils';

describe('wordUtils & dictionaryService (Module 4)', () => {
  it('highlights target term and basic inflections case-insensitively', () => {
    const segments = splitExampleForHighlight(
      'She proved resilient, and resilient teams recover faster.',
      'Resilient'
    );
    const highlightedTexts = segments.filter((s) => s.highlighted).map((s) => s.text);
    expect(highlightedTexts).toEqual(['resilient', 'resilient']);
  });

  it('parses IPA, US audio URL, and unique examples from Free Dictionary payload', () => {
    const payload: RawDictionaryEntry[] = [
      {
        word: 'coffee',
        phonetics: [
          { text: '/ˈkɒf.i/', audio: 'https://api.dictionaryapi.dev/media/pronunciations/en/coffee-uk.mp3' },
          { text: '/ˈkɔːfi/', audio: 'https://api.dictionaryapi.dev/media/pronunciations/en/coffee-us.mp3' },
        ],
        meanings: [
          {
            partOfSpeech: 'noun',
            definitions: [
              {
                definition: 'A brewed drink prepared from roasted coffee beans.',
                example: 'I drink a cup of coffee every morning.',
              },
              {
                definition: 'Roasted coffee beans.',
                example: 'Could you buy some coffee on your way home?',
              },
            ],
          },
        ],
      },
    ];

    const parsed = parseDictionaryResponse('coffee', payload);
    expect(parsed.ipa).toBe('/ˈkɒf.i/');
    expect(parsed.audioUrl).toContain('-us.mp3');
    expect(parsed.examples).toHaveLength(2);
    expect(parsed.partOfSpeech).toBe('noun');
  });
});
