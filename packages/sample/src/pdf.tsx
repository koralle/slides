import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { renderDeck } from "@slides/deck/pdf";

import { deck } from "./index";
import { slides } from "./slides";

const out = "dist/sample.pdf";

// takumi は画像を fetch しないので、載せる場合は `images` にバイト列を渡す。
const pdf = await renderDeck({ deck, slides });

await mkdir(path.dirname(out), { recursive: true });

await writeFile(out, pdf);

console.log(`wrote ${out} (${slides.length} slides)`);
