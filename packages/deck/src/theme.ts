/**
 * コンポーネント同士を参照させると相互参照になるので、色とフォントをここに置いて共有する。
 */

/** CSS の `font-family` と takumi の登録名で共通でなければならない。 */
export const FONT_FAMILY_NAME = "LINE Seed JP";

export const DEFAULT_FONT_FAMILY = `'${FONT_FAMILY_NAME}'`;

export const CODE_FONT_FAMILY_NAME = "UDEV Gothic";

/** 字体が読めない環境では等幅に落とす。 */
export const CODE_FONT_FAMILY = `'${CODE_FONT_FAMILY_NAME}', monospace`;

export const SLIDE_THEME = {
  background: "#ffffff",
  color: "#111111",
  muted: "#5f6470",
  codeBackground: "#f6f7f9",
  codeBorder: "#e3e5ea",
  link: "#0969da",
} as const;

/**
 * takumi はシステムフォントを読まないので、登録しないと日本語が描けない。
 * プレビューは同じファイルを `@slides/deck/fonts.css` から読む（改行位置が食い違わないように）。
 */
export const DEFAULT_FONT_FACES = [
  { family: FONT_FAMILY_NAME, file: "LINESeedJP-Regular.ttf", weight: 400 },
  { family: FONT_FAMILY_NAME, file: "LINESeedJP-Bold.ttf", weight: 700 },
  {
    family: CODE_FONT_FAMILY_NAME,
    file: "UDEVGothic-Regular.ttf",
    weight: 400,
  },
  { family: CODE_FONT_FAMILY_NAME, file: "UDEVGothic-Bold.ttf", weight: 700 },
] as const;
