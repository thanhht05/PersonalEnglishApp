export interface DictionaryLookupResult {
  term: string;
  ipa: string | null;
  audioUrl: string | null;
  examples: string[];
  partOfSpeech: string | null;
  definitionEn: string | null;
}

interface RawPhonetic {
  text?: string;
  audio?: string;
}

interface RawDefinition {
  definition?: string;
  example?: string;
}

interface RawMeaning {
  partOfSpeech?: string;
  definitions?: RawDefinition[];
}

export interface RawDictionaryEntry {
  word?: string;
  phonetic?: string;
  phonetics?: RawPhonetic[];
  meanings?: RawMeaning[];
}

export function parseDictionaryResponse(
  term: string,
  entries: RawDictionaryEntry[]
): DictionaryLookupResult {
  const first = entries[0];
  if (!first) {
    return {
      term,
      ipa: null,
      audioUrl: null,
      examples: [],
      partOfSpeech: null,
      definitionEn: null,
    };
  }

  const phonetics = entries.flatMap((e) => e.phonetics ?? []);
  const ipa =
    first.phonetic?.trim() ||
    phonetics.find((p) => p.text && p.text.trim().length > 0)?.text?.trim() ||
    null;

  const validAudios = phonetics
    .map((p) => p.audio?.trim())
    .filter((url): url is string => Boolean(url && url.startsWith('http')));

  const audioUrl =
    validAudios.find((url) => url.includes('-us.')) ??
    validAudios.find((url) => url.includes('-uk.')) ??
    validAudios[0] ??
    null;

  const exampleSet = new Set<string>();
  let partOfSpeech: string | null = null;
  let definitionEn: string | null = null;

  for (const entry of entries) {
    for (const meaning of entry.meanings ?? []) {
      if (!partOfSpeech && meaning.partOfSpeech) {
        partOfSpeech = meaning.partOfSpeech;
      }
      for (const def of meaning.definitions ?? []) {
        if (!definitionEn && def.definition) {
          definitionEn = def.definition;
        }
        if (def.example && def.example.trim().length > 0) {
          exampleSet.add(def.example.trim());
        }
      }
    }
  }

  return {
    term: first.word?.trim() || term,
    ipa,
    audioUrl,
    examples: Array.from(exampleSet).slice(0, 4),
    partOfSpeech,
    definitionEn,
  };
}

export async function lookupEnglishWord(term: string): Promise<DictionaryLookupResult> {
  const cleaned = term.trim();
  if (!cleaned) {
    throw new Error('Vui lòng nhập từ tiếng Anh trước khi tra.');
  }

  const response = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleaned)}`
  );

  if (response.status === 404) {
    throw new Error(`Không tìm thấy từ "${cleaned}" trong từ điển tự động.`);
  }
  if (!response.ok) {
    throw new Error('Không thể kết nối API từ điển lúc này.');
  }

  const data = (await response.json()) as RawDictionaryEntry[];
  return parseDictionaryResponse(cleaned, data);
}
