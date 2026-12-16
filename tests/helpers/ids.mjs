// 各 ID → その問題を見分ける文（単語は語、Part 5・Part 2 は問題文、コアは文…）
export function idText(a, id) {
  const k = id.slice(0, id.indexOf(":"));
  const j = s => JSON.stringify(s);
  const e = {
    v: `VMAP[${j(id)}][0]`,
    p5: `P5MAP[${j(id)}].q`,
    p2: `P2[+${j(id)}.slice(3)].q`,
    c: `CQMAP[${j(id)}].s`,
  }[k];
  if (e) return a.get(e);
  // あとの単位で足す種類は、アプリ側の idText() があればそれを使う
  return a.get(`typeof idText==="function"?idText(${j(id)}):null`);
}

export function idTexts(a) {
  const out = {};
  for (const id of a.get("ALL")) out[id] = idText(a, id);
  return out;
}
