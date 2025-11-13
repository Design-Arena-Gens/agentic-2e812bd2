export type SearchResult = { title: string; url: string; snippet?: string };

export async function searchWithSerpApi(query: string, num: number = 5): Promise<SearchResult[]> {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) {
    throw new Error('SERPAPI_KEY is not set');
  }
  const params = new URLSearchParams({
    engine: 'google',
    q: query,
    num: String(Math.min(Math.max(num, 1), 10)),
    api_key: apiKey,
  });
  const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`, { cache: 'no-store' });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`SerpAPI error: ${res.status} ${text}`);
  }
  const data = await res.json();
  const organic: any[] = data.organic_results || [];
  return organic.slice(0, num).map((it) => ({ title: it.title, url: it.link, snippet: it.snippet }));
}
