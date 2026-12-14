// tsx が tsconfig の include 外の .tsx を classic 変換にすると `React is not defined` で落ちる。
// @jsxRuntime automatic
import { readFile } from "node:fs/promises";
import path from "node:path";

import type { FontSubset } from "@takumi-rs/helpers";
import type { ReactNode } from "react";
import { render } from "takumi-pdf";
import type { ImagesInput, PdfMetadata, RenderOptions } from "takumi-pdf";

import { css as slideStyle } from "../styled-system/css";
import {
  CODE_FONT_FAMILY,
  DEFAULT_FONT_FACES,
  SLIDE_SIZE,
  SLIDE_THEME,
} from "./index";
import type { DeckMeta } from "./index";

/**
 * `@slides/deck` 本体はブラウザからも読めるようにしてあるので、ネイティブモジュール
 * (takumi-pdf) に依存する処理はこのファイルに隔離する。
 */

const deckStyles = async () => {
  try {
    return await readFile(STYLE_PATH, "utf-8");
  } catch {
    throw new Error(
      `スライドの CSS が無い（${STYLE_PATH}）。pnpm --filter @slides/deck panda:codegen を実行すること。`
    );
  }
};

export interface RenderDeckOptions {
  deck: DeckMeta;
  slides: readonly ReactNode[];
  size?: { width: number; height: number };
  fonts?: FontSubset[];
  /** スライドは全面に塗るので既定は 0。 */
  margin?: number;
  lang?: string;
  /** takumi は fetch しないので、画像のバイト列は呼び出し側で読んで渡す。 */
  images?: ImagesInput;
  /** プレビューと同じ CSS を渡すと改行位置が一致する。 */
  css?: readonly string[];
}

const FONT_DIR = path.join(import.meta.dirname, "..", "fonts");

/**
 * スライドのクラスは Panda が吐いた `styled-system/styles.css` にしかない。takumi は
 * `css` オプションのスタイルシートを解釈するので、これをそのまま渡す。
 */
const STYLE_PATH = path.join(
  import.meta.dirname,
  "..",
  "styled-system",
  "styles.css"
);

/** スライドの外側（`Slide` の外に出た要素）の既定の書体。 */
const main = slideStyle({ display: "block", fontFamily: "slide" });

/** 1 つのフェイスで全コードポイントを賄う（`@font-face` の unicode-range 分割はしない）。 */
const FULL_RANGE: [number, number][] = [[0, 0x10_ff_ff]];

/**
 * takumi の UA スタイルシートは `code` / `pre` に等幅を当てず、リンクにも下線を引かないので
 * 明示的に当てる（プレビュー側は同じ指定が `fonts.css` にある）。
 *
 * `@layer base` に入れるのは、レイヤー無しの指定がレイヤー付きの指定に必ず勝つため。
 * Panda のユーティリティは `@layer utilities` にあり、ここを外すと `p` の 24px が
 * スライドの `css({ fontSize })` を上書きして PDF だけ大きくなる。この指定自体は
 * takumi の UA(18px)より後に来るので 24px はそのまま効く。
 */
const BASE_CSS = `
@layer base {
  pre, code, kbd, samp { font-family: ${CODE_FONT_FAMILY}; }
  p { font-size: 24px; }
  a {
    color: ${SLIDE_THEME.link};
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}
`;

/**
 * ビルドにネットワークを要さないよう同梱ファイルから読む。プレビュー（`fonts.css`）と
 * 同じバイト列なので、改行位置が両者で食い違わない。
 */
const defaultFonts = () =>
  DEFAULT_FONT_FACES.map(({ family, file, weight }) => ({
    name: family,
    key: `${file}:${weight}`,
    weight,
    style: "normal",
    unicodeRange: FULL_RANGE,
    data: async () => {
      const bytes = await readFile(path.join(FONT_DIR, file));

      return Uint8Array.from(bytes).buffer;
    },
  }));

export const renderDeck = async ({
  deck,
  slides,
  size = SLIDE_SIZE,
  fonts,
  images,
  margin = 0,
  lang = "ja",
  css,
}: RenderDeckOptions) => {
  const resolvedFonts = fonts ?? defaultFonts();
  const metadata: PdfMetadata = { creator: "takumi-pdf" };

  if (deck.title !== undefined && deck.title !== "") {
    metadata.title = deck.title;
  }

  if (deck.author !== undefined) {
    metadata.authors = [deck.author];
  }

  if (deck.date !== undefined) {
    metadata.creationDate = deck.date;
  }

  const options: RenderOptions = {
    size,
    margin,
    fonts: resolvedFonts,
    css: [BASE_CSS, await deckStyles(), ...(css ?? [])],
    lang,
    metadata,
  };

  if (images !== undefined) {
    options.images = images;
  }

  return await render(<main className={main}>{slides}</main>, options);
};
