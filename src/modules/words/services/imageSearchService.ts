export type ImageSearchProvider = 'serper' | 'pixabay' | 'wikimedia';

export interface ImageSearchResult {
  id: string;
  thumbnailUrl: string;
  fullUrl: string;
  alt: string;
  source: ImageSearchProvider;
}

interface SerperImageItem {
  title?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
}

interface SerperImagesResponse {
  images?: SerperImageItem[];
  message?: string;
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

const serperApiKey = (import.meta.env.VITE_SERPER_API_KEY as string | undefined)?.trim();
const pixabayKey = (import.meta.env.VITE_PIXABAY_API_KEY as string | undefined)?.trim();

export const isSerperConfigured = Boolean(serperApiKey);
export const isPixabayConfigured = Boolean(pixabayKey);

export const activeImageSearchProvider: ImageSearchProvider = isSerperConfigured
  ? 'serper'
  : isPixabayConfigured
    ? 'pixabay'
    : 'wikimedia';

async function searchSerperGoogleImages(query: string): Promise<ImageSearchResult[]> {
  if (!serperApiKey) return [];

  const response = await fetch('https://google.serper.dev/images', {
    method: 'POST',
    headers: {
      'X-API-KEY': serperApiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      q: query.slice(0, 100),
      num: 12,
    }),
  });

  const data = (await response.json()) as SerperImagesResponse;

  if (!response.ok) {
    throw new Error(data.message || 'Không thể tìm ảnh Google Images qua Serper lúc này.');
  }

  return (data.images ?? [])
    .map<ImageSearchResult | null>((item, index) => {
      const fullUrl = item.imageUrl?.trim();
      const thumbnailUrl = item.thumbnailUrl?.trim() || fullUrl;
      if (!fullUrl || !thumbnailUrl) return null;
      return {
        id: `sp-${index}-${fullUrl}`,
        thumbnailUrl,
        fullUrl,
        alt: item.title || query,
        source: 'serper',
      };
    })
    .filter((item): item is ImageSearchResult => item !== null);
}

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

  if (isSerperConfigured) {
    return searchSerperGoogleImages(cleaned);
  }

  if (pixabayKey) {
    const photoHits = await searchPixabay(cleaned, 'photo');
    if (photoHits.length >= 4) return photoHits;

    const allHits = await searchPixabay(cleaned, 'all');
    if (allHits.length > 0) return allHits;
    return photoHits;
  }

  return searchWikimedia(cleaned);
}
