// Free machine translation through Google's public web endpoint (no API key needed).
const ENDPOINT = 'https://translate.googleapis.com/translate_a/single';
const MAX_CHARS = 4000;

async function translateText(text, to, from = 'ar') {
  const value = String(text || '').trim();
  if (!value) return '';
  const params = new URLSearchParams({ client: 'gtx', sl: from, tl: to, dt: 't', q: value.slice(0, MAX_CHARS) });
  const response = await fetch(`${ENDPOINT}?${params}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Translation service returned ${response.status}`);
  const data = await response.json();
  return (Array.isArray(data?.[0]) ? data[0] : []).map((part) => part?.[0] || '').join('').trim();
}

module.exports = { translateText };
