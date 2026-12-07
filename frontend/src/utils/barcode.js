// Barcodes for the shop: generate, validate, draw (Code 39) and print labels.
// Kept in sync with the backend rule in productController (letters, digits, dashes; 4-32 chars).
import { escapeHtml } from './escapeHtml';

export const BARCODE_PATTERN = /^[A-Z0-9-]{4,32}$/;

export const normalizeBarcode = (value) => String(value ?? '').trim().replace(/\s+/g, '').toUpperCase();

export const isValidBarcode = (value) => BARCODE_PATTERN.test(normalizeBarcode(value));

// "ARM" + 10 random digits, e.g. ARM4821937065. Readable by every handheld scanner.
export const generateBarcode = () => {
  const digits = new Uint32Array(2);
  crypto.getRandomValues(digits);
  return `ARM${String(digits[0] % 100000).padStart(5, '0')}${String(digits[1] % 100000).padStart(5, '0')}`;
};

// Code 39 bar patterns: n = narrow, w = wide; bars and spaces alternate.
const CODE39 = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw',
  'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn',
  'G': 'nnnnnwwnw', 'H': 'wnnnnwwnn', 'I': 'nnwnnwwnn', 'J': 'nnnnwwwnn',
  'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww',
  'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn',
  'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn', 'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw',
  'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '*': 'nwnnwnwnn',
};

// Returns an SVG string, or '' when the value cannot be encoded.
export const buildCode39Svg = (value) => {
  const code = normalizeBarcode(value);
  if (!BARCODE_PATTERN.test(code)) return '';
  let x = 10;
  const bars = [];
  for (const char of `*${code}*`) {
    CODE39[char].split('').forEach((token, index) => {
      const width = token === 'w' ? 6 : 2;
      if (index % 2 === 0) bars.push(`<rect x="${x}" y="8" width="${width}" height="70" fill="#000" />`);
      x += width;
    });
    x += 2;
  }
  const width = x + 10;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="100" viewBox="0 0 ${width} 100">`
    + `<rect width="100%" height="100%" fill="#fff" />${bars.join('')}`
    + `<text x="${width / 2}" y="94" text-anchor="middle" font-family="monospace" font-size="13" letter-spacing="2">${code}</text></svg>`;
};

// Turns a product into one label per barcode: the product's own code and one per option.
export const productLabels = (product, { name, price, optionPrice }) => {
  const labels = [];
  const ownCode = normalizeBarcode(product?.specs?.barcode);
  if (ownCode) labels.push({ name, option: '', barcode: ownCode, price });
  (product?.variants || []).forEach((variant) => {
    const code = normalizeBarcode(variant.barcode);
    if (code) labels.push({ name, option: [variant.color, variant.size !== 'Standard' ? variant.size : ''].filter(Boolean).join(' · '), barcode: code, price: optionPrice(variant) });
  });
  return labels;
};

// Opens a print window with one label per entry. Returns false if nothing could be printed.
export const printBarcodeLabels = (labels, title = 'ARAM') => {
  const printable = labels.filter((label) => isValidBarcode(label.barcode));
  if (!printable.length) return false;
  const win = window.open('', '_blank', 'width=480,height=640');
  if (!win) return false;

  const cards = printable.map((label) => `
    <div class="label">
      <div class="brand">ARAM TELECOM</div>
      <div class="name">${escapeHtml(label.name)}</div>
      ${label.option ? `<div class="option">${escapeHtml(label.option)}</div>` : ''}
      <div class="code">${buildCode39Svg(label.barcode)}</div>
      ${label.price ? `<div class="price">${escapeHtml(label.price)}</div>` : ''}
    </div>`).join('');

  win.document.write(`<!doctype html><html dir="auto"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
    <style>
      body { margin: 0; padding: 12px; font-family: Arial, sans-serif; color: #000; }
      .sheet { display: flex; flex-wrap: wrap; gap: 8px; }
      .label { width: 62mm; box-sizing: border-box; border: 1px dashed #9aa7b8; border-radius: 6px; padding: 6px 8px; text-align: center; break-inside: avoid; }
      .brand { font-size: 9px; font-weight: 700; letter-spacing: .2em; color: #0f2a4d; }
      .name { margin-top: 2px; font-size: 12px; font-weight: 700; line-height: 1.3; }
      .option { font-size: 11px; color: #333; }
      .code svg { width: 100%; height: auto; }
      .price { font-size: 13px; font-weight: 800; }
      @media print { body { padding: 0; } .label { border-color: #ccc; } }
    </style></head><body><div class="sheet">${cards}</div></body></html>`);
  win.document.close();
  win.focus();
  win.print();
  return true;
};
