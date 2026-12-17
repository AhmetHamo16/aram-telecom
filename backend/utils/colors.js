// Same rules as frontend/src/utils/colors.js: split hand-typed colour lists into separate names.
const SEPARATOR = /\r?\n|[,،;؛|/]|\.{2,}|…|\s[وو]\s|\s-\s/;

const splitColors = (values) => [...new Set((Array.isArray(values) ? values : [values])
  .flatMap((value) => String(value ?? '').split(SEPARATOR))
  .map((c) => c.replace(/^[\s.]+|[\s.]+$/g, '').trim())
  .filter(Boolean))];

module.exports = { splitColors };
