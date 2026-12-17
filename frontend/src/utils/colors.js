// Colour lists are typed by hand: "اسود .. بني", "بيج و اورنج", one per line, or comma separated.
// Split all of those into separate colour names.
const SEPARATOR = /\r?\n|[,،;؛|/]|\.{2,}|…|\s[وو]\s|\s-\s/;

export const splitColors = (values) => [...new Set((Array.isArray(values) ? values : [values])
  .flatMap((value) => String(value ?? '').split(SEPARATOR))
  .map((c) => c.replace(/^[\s.]+|[\s.]+$/g, '').trim())
  .filter(Boolean))];
