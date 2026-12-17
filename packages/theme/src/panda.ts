import { createRequire } from "node:module";

import { defineConfig } from "@pandacss/dev";

import {
  CODE_FONT_FAMILY,
  DEFAULT_FONT_FAMILY,
  SLIDE_BORDER_WIDTH,
  SLIDE_COLOR_ROLES,
  SLIDE_FONT_SIZE,
  SLIDE_LETTER_SPACING,
  SLIDE_LINE_HEIGHT,
  SLIDE_PALETTE,
  SLIDE_RADIUS,
  SLIDE_SPACE,
} from "./theme";

const require = createRequire(import.meta.url);

/** このパッケージの `node_modules` から解決したプリセットの絶対パス。 */
const presets = {
  base: require.resolve("@pandacss/preset-base"),
  panda: require.resolve("@pandacss/preset-panda"),
};

/** `title` → `slideTitle`。Panda の既定トークンと名前がぶつからないようにする。 */
const tokenName = (name: string) =>
  `slide${name[0]?.toUpperCase() ?? ""}${name.slice(1)}`;

const pxTokens = (values: Record<string, number>) =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      tokenName(name),
      { value: `${value}px` },
    ])
  );

/**
 * 文字の組み方（`textStyles`）。`size` と `lineHeight` と `tracking` は `theme.ts` の
 * キーで書き、`weight` と `family` は Panda のプリセットのトークン名で書く。
 *
 * 値（px など）をここに直接書かないのは、`textStyle` を引く部品がサイズの数字を知らない
 * ようにするため。**Panda はテーマの中の値をトークン名では展開しない**（`fontSize:
 * "slideBody"` は `font-size: slideBody` という無効な CSS になる）ので、`token()` で参照する。
 *
 * 字間は字を開ける役割（`slideOverline`）だけが持つ。それ以外で書かないのは、
 * 字間を持たない役割が親の字間を（意図どおり）そのまま引き継ぐようにするため。
 */
const textStyle = ({
  size,
  lineHeight,
  tracking,
  weight = "normal",
  family = "slideSans",
}: {
  size: keyof typeof SLIDE_FONT_SIZE;
  lineHeight: keyof typeof SLIDE_LINE_HEIGHT;
  tracking?: keyof typeof SLIDE_LETTER_SPACING;
  weight?: "normal" | "bold";
  family?: "slideSans" | "slideMono";
}) => {
  const value = {
    fontFamily: `token(fonts.${family})`,
    fontSize: `token(fontSizes.${tokenName(size)})`,
    fontWeight: `token(fontWeights.${weight})`,
    lineHeight: `token(lineHeights.${tokenName(lineHeight)})`,
  };

  if (tracking === undefined) {
    return { value };
  }

  return {
    value: {
      ...value,
      letterSpacing: `token(letterSpacings.${tokenName(tracking)})`,
    },
  };
};

/**
 * 見出し・本文・コードの組み方。**サイズと行高と太さの組はここだけが持つ**ので、
 * 部品は `css({ textStyle: "slideBody" })` のように役割で引く。
 *
 * 色は入れない（役割ごとに `slideMuted` などを足す）。`textStyle` は
 * `@layer utilities.compositions` に出るので、同じクラスの中の `color` より後ろになり、
 * `fontWeight` のような上書きが効かない。太さを変えたいときは役割を足す（`slideBodyStrong`）。
 */
const textStyles = {
  // 見出し。
  slideTitle: textStyle({ lineHeight: "snug", size: "title", weight: "bold" }),
  slideSection: textStyle({
    lineHeight: "heading",
    size: "section",
    weight: "bold",
  }),
  slideHeading: textStyle({
    lineHeight: "heading",
    size: "heading",
    weight: "bold",
  }),
  slideSubtitle: textStyle({ lineHeight: "body", size: "subtitle" }),
  // 本文。
  slideBody: textStyle({ lineHeight: "body", size: "body" }),
  slideBodyStrong: textStyle({
    lineHeight: "body",
    size: "body",
    weight: "bold",
  }),
  slideList: textStyle({ lineHeight: "list", size: "list" }),
  slideQuote: textStyle({ lineHeight: "body", size: "quote" }),
  slideCenter: textStyle({ lineHeight: "body", size: "center" }),
  slideNote: textStyle({ lineHeight: "body", size: "note" }),
  slideLabel: textStyle({ lineHeight: "body", size: "label" }),
  slideLabelStrong: textStyle({
    lineHeight: "body",
    size: "label",
    weight: "bold",
  }),
  /** 章番号のような、字を開けて置く小さな見出し。 */
  slideOverline: textStyle({
    lineHeight: "body",
    size: "note",
    tracking: "wide",
  }),
  // コード。
  slideCode: textStyle({
    family: "slideMono",
    lineHeight: "code",
    size: "code",
  }),
  slideCodeSmall: textStyle({
    family: "slideMono",
    lineHeight: "code",
    size: "codeSmall",
  }),
};

export interface SlidePandaConfigOptions {
  /**
   * クラスを拾う範囲（Panda の `include`）。**パッケージのルートからの相対パス**で、
   * `.ts` も入れること。`.ts` に置いた `cva()` は `.tsx` だけを拾う設定だと
   * クラス名だけが出て CSS が生成されない。
   */
  include: string[];
  /** 生成先（Panda の `outdir`）。パッケージのルートから。 */
  outdir?: string;
}

/**
 * スライドの Panda 設定。各パッケージの `panda.config.ts` はこれを export するだけでよい
 * （書き方は `packages/deck/panda.config.ts` と README を参照）。
 *
 * プリセットは**オブジェクトで**渡す（文字列だと Panda が設定ファイル側の
 * `node_modules` から解決するので、使うパッケージにも `@pandacss/*` が要る）。
 *
 * `globalCss` は `@layer base` に出る。ブラウザ（プレビュー）も PDF（takumi）も
 * 同じ `styles.css` を読むので、要素の既定はここ 1 箇所だけが持つ。
 */
export const slidePandaConfig = ({
  include,
  outdir = "styled-system",
}: SlidePandaConfigOptions) =>
  defineConfig({
    // プリセットは名前ではなく実パスで渡す。名前だけだと Panda が「設定ファイルの
    // あるパッケージ」から解決するので、デッキごとに `@pandacss/*` を入れる羽目になる。
    presets: [presets.base, presets.panda],
    // リセットは takumi の UA とブラウザ側（preview の kiso.css）が持つ。その差分は
    // 下の `globalCss` で吸収する。
    preflight: false,
    include,
    outdir,
    theme: {
      tokens: {
        // パレット（何色か）。役割は semanticTokens が持つ。
        colors: Object.fromEntries(
          Object.entries(SLIDE_PALETTE).map(([name, value]) => [
            tokenName(name),
            { value },
          ])
        ),
        fonts: {
          slideSans: { value: DEFAULT_FONT_FAMILY },
          slideMono: { value: CODE_FONT_FAMILY },
        },
        fontSizes: pxTokens(SLIDE_FONT_SIZE),
        // `slideSnug` は「1 行に収める」用。spacing の `slideTight` と名前を分けてある。
        lineHeights: Object.fromEntries(
          Object.entries(SLIDE_LINE_HEIGHT).map(([name, value]) => [
            tokenName(name),
            { value },
          ])
        ),
        letterSpacings: Object.fromEntries(
          Object.entries(SLIDE_LETTER_SPACING).map(([name, value]) => [
            tokenName(name),
            { value: `${value}em` },
          ])
        ),
        spacing: pxTokens(SLIDE_SPACE),
        // `height` / `width` は `sizes` のトークンから引く（`spacing` は展開されない）。
        sizes: pxTokens(SLIDE_SPACE),
        radii: pxTokens(SLIDE_RADIUS),
        borderWidths: pxTokens(SLIDE_BORDER_WIDTH),
      },
      // 役割（どこに使う色か）。部品はこちらだけを引く。
      semanticTokens: {
        colors: Object.fromEntries(
          Object.entries(SLIDE_COLOR_ROLES).map(([role, palette]) => [
            tokenName(role),
            { value: `{colors.${tokenName(palette)}}` },
          ])
        ),
      },
      textStyles,
    },
    globalCss: {
      // takumi の UA は `pre` / `code` に等幅を当てない。kiso.css も同じなので共通で指定する。
      "pre, code, kbd, samp": { fontFamily: "slideMono" },
      // 素の `<p>` は UA の既定（ブラウザ 16px / takumi 18px、行高も 1.5 と normal で違う）
      // に任せると食い違う。`textStyle` でサイズと行高をまとめて揃える。
      p: { textStyle: "slideBody" },
      // 余白とリストの記号は kiso.css が潰すが、takumi の UA は残す。素の `<p>` / `<ul>` を
      // 使っても両者で同じ見た目になるよう、ここで揃える。`h1` だけは kiso も UA のまま
      // （`0.67em` / `2em`）なので触らない。
      "p, blockquote, figure, pre, address, ul, ol, dl, menu, h2, h3, h4, h5, h6":
        {
          marginBlock: "0",
        },
      "ul, ol, menu": { listStyleType: "none", paddingInlineStart: "0" },
      // kiso.css はリンクの下線を消し、takumi は色を継承させる。両方をここで揃える。
      a: {
        color: "slideLink",
        textDecoration: "underline",
        textUnderlineOffset: "3px",
      },
      // 画像は自分のピクセル幅を保つので、表のセルや狭い列に置くと隣にはみ出す。
      // ブラウザも takumi も同じ規則で縮むよう、要素の既定で頭打ちにする。
      img: { maxWidth: "100%" },
    },
  });
