export interface ImageSearchResult {
  id: string;
  thumbnailUrl: string;
  fullUrl: string;
  alt: string;
  source: 'pixabay' | 'wikimedia';
}

interface PixabayHit {
  id: number;
  previewURL: string;
  webformatURL: string;
  tags: string;
}

interface PixabayResponse {
  hits?: PixabayHit[];
}

interface WikimediaPage {
  pageid: number;
  title: string;
  imageinfo?: Array<{
    thumburl?: string;
    url?: string;
  }>;
}

interface WikimediaResponse {
  query?: {
    pages?: Record<string, WikimediaPage>;
  };
}

const pixabayKey = (import.meta.env.VITE_PIXABAY_API_KEY as string | undefined)?.trim();

async function searchPixabay(
  query: string,
  imageType: 'photo' | 'all' = 'photo'
): Promise<ImageSearchResult[]> {
  if (!pixabayKey) return [];

  const params = new URLSearchParams({
    key: pixabayKey,
    q: query.slice(0, 100),
    lang: 'en',
    image_type: imageType,
    safesearch: 'true',
    order: 'popular',
    per_page: '12',
  });

  const response = await fetch(`https://pixabay.com/api/?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Không thể tìm ảnh từ Pixabay lúc này.');
  }

  const data = (await response.json()) as PixabayResponse;
  return (data.hits ?? []).map((hit) => ({
    id: `px-${hit.id}`,
    thumbnailUrl: hit.previewURL,
    fullUrl: hit.webformatURL,
    alt: hit.tags || query,
    source: 'pixabay',
  }));
}

async function searchWikimedia(query: string): Promise<ImageSearchResult[]> {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: '6',
    gsrlimit: '8',
    prop: 'imageinfo',
    iiprop: 'url',
    iiurlwidth: '480',
    format: 'json',
    origin: '*',
  });

  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Không thể tìm ảnh miễn phí lúc này.');
  }

  const data = (await response.json()) as WikimediaResponse;
  const pages = Object.values(data.query?.pages ?? {});

  return pages
    .map<ImageSearchResult | null>((page) => {
      const info = page.imageinfo?.[0];
      const url = info?.thumburl || info?.url;
      if (!url) return null;
      return {
        id: `wm-${page.pageid}`,
        thumbnailUrl: url,
        fullUrl: url,
        alt: page.title.replace(/^File:/i, ''),
        source: 'wikimedia',
      };
    })
    .filter((item): item is ImageSearchResult => item !== null);
}

export async function searchImages(query: string): Promise<ImageSearchResult[]> {
  const cleaned = query.trim();
  if (!cleaned) return [];

  if (pixabayKey) {
    const photoHits = await searchPixabay(cleaned, 'photo');
    if (photoHits.length >= 4) return photoHits;

    const allHits = await searchPixabay(cleaned, 'all');
    if (allHits.length > 0) return allHits;
    return photoHits;
  }

  return searchWikimedia(cleaned);
}

export const isPixabayConfigured = Boolean(pixabayKey);
