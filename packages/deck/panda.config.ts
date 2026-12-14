import { defineConfig } from "@pandacss/dev";

import {
  CODE_FONT_FAMILY,
  DEFAULT_FONT_FAMILY,
  SLIDE_THEME,
} from "./src/theme";

/**
 * スライドのスタイルは Panda のクラスで組む（inline style は使わない）。色とフォントの
 * 出どころは `src/theme.ts` に置き、プレビュー側（`@slides/preview`）の Panda もこの
 * パッケージの設定を読む（クラス名と CSS が一致しないと、ブラウザだけ見た目が抜ける）。
 */
export default defineConfig({
  presets: ["@pandacss/preset-base", "@pandacss/preset-panda"],
  // リセットは takumi 側（`BASE_CSS`）とブラウザ側（preview の kiso.css）が持つ。
  preflight: false,
  include: ["./src/**/*.tsx"],
  outdir: "styled-system",
  theme: {
    tokens: {
      colors: {
        slideBg: { value: SLIDE_THEME.background },
        slideCodeBg: { value: SLIDE_THEME.codeBackground },
        slideCodeBorder: { value: SLIDE_THEME.codeBorder },
        slideFg: { value: SLIDE_THEME.color },
        slideLink: { value: SLIDE_THEME.link },
        slideMuted: { value: SLIDE_THEME.muted },
      },
      fonts: {
        slide: { value: DEFAULT_FONT_FAMILY },
        slideCode: { value: CODE_FONT_FAMILY },
      },
    },
  },
});
