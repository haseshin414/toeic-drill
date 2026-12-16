// 既存の ID と問題文の基準（tests/fixtures/ids.json）を作る・足す。
// 既にある ID の文が変わっていたら、何も書かずに終了コード1（既存の問題を書き換えた印）。
// 使い方：node tools/make-id-baseline.mjs
import { existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { loadApp, read, ROOT } from "../tests/helpers/load.mjs";
import { idTexts } from "../tests/helpers/ids.mjs";

const file = join(ROOT, "tests/fixtures/ids.json");
const base = existsSync(file) ? JSON.parse(read("tests/fixtures/ids.json")) : {};
const now = idTexts(loadApp());
const changed = Object.keys(base).filter(id => id in now && now[id] !== base[id]);
const missing = Object.keys(base).filter(id => !(id in now));
if (changed.length || missing.length) {
  console.error(`変更 ${changed.length} 件・消えた ${missing.length} 件。基準は書き換えません。`);
  [...changed, ...missing].slice(0, 20).forEach(id => console.error("  " + id));
  process.exit(1);
}
let added = 0;
for (const [id, s] of Object.entries(now)) if (!(id in base)) { base[id] = s; added++; }
mkdirSync(join(ROOT, "tests/fixtures"), { recursive: true });
writeFileSync(file, JSON.stringify(base, null, 0).replace(/","/g, '",\n"') + "\n");
console.log(`追加 ${added} 件・変更 0 件（合計 ${Object.keys(base).length} 件）`);
