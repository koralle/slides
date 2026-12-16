import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { renderDeck } from "@slides/deck/pdf";

import { deck } from "./index";
import { slides } from "./slides";

const out = "dist/__NAME__.pdf";

const ownStyles = await readFile("styled-system/styles.css", "utf-8");

const pdf = await renderDeck({ css: [ownStyles], deck, slides });

await mkdir(path.dirname(out), { recursive: true });

await writeFile(out, pdf);

console.log(`wrote ${out} (${slides.length} slides)`);
