// Puts sizes in the order people expect (XS, S, M, L, XL... / 36, 38, 40...)
// instead of the order the products happened to be listed in. Values that
// aren't sizes keep their order.
const LETTERS = ["XXXS", "XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "2XL", "3XL", "4XL", "5XL"];
const RANK = { "2XL": 7, "3XL": 8, "4XL": 9, "5XL": 10 };

function rank(v) {
  const s = String(v).trim().toUpperCase();
  if (s in RANK) return [0, RANK[s]];
  const i = LETTERS.indexOf(s);
  if (i >= 0) return [0, i];
  const n = parseFloat(s.replace(",", "."));
  if (Number.isFinite(n)) return [1, n];
  return null;
}

export function sortSizes(list, get = (x) => x) {
  const ranked = list.map((x, i) => ({ x, i, r: rank(get(x)) }));
  if (ranked.some((e) => !e.r)) return list; // not a size list: leave it
  return ranked.sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.i - b.i).map((e) => e.x);
}
