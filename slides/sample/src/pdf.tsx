import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { renderDeck } from "@slides/deck/pdf";

import { deck } from "./index";
import { slides } from "./slides";

const out = "dist/sample.pdf";

// `renderDeck` が読むのは `@slides/deck` の `styled-system/styles.css` だけ。この
// パッケージも `css()` でスタイルを持つので、その CSS も渡す（両方同じ設定から
// 生成されているので、同じクラス名には同じ見た目が当たる）。
const ownStyles = await readFile("styled-system/styles.css", "utf-8");

// takumi は画像を fetch しないので、載せる場合は `images` にバイト列を渡す。
// プレビュー（`preview/public/`）と同じファイルを `/icon.png` として登録する。
const icon = await readFile("preview/public/icon.png");

const pdf = await renderDeck({
  css: [ownStyles],
  deck,
  images: [{ src: "/icon.png", data: icon }],
  slides,
});

await mkdir(path.dirname(out), { recursive: true });

await writeFile(out, pdf);

console.log(`wrote ${out} (${slides.length} slides)`);
