/**
 * スライドの見た目の値と、それを Panda のトークンに変える設定。`@slides/deck` の部品も
 * 各デッキの `slides.tsx` も、この 1 つの設定から同じクラス名・同じ CSS を受け取る。
 *
 * ここは値だけ。Panda の設定（Node でしか動かない）は `@slides/theme/panda` にある
 * （ブラウザから読むバンドルに `node:module` を持ち込まないため）。
 */

export {
  CODE_FONT_FAMILY,
  CODE_FONT_FAMILY_NAME,
  DEFAULT_FONT_FACES,
  DEFAULT_FONT_FAMILY,
  FONT_FAMILY_NAME,
  SLIDE_BORDER_WIDTH,
  SLIDE_COLOR_ROLES,
  SLIDE_FONT_SIZE,
  SLIDE_LETTER_SPACING,
  SLIDE_LINE_HEIGHT,
  SLIDE_PALETTE,
  SLIDE_RADIUS,
  SLIDE_SPACE,
  SLIDE_THEME,
} from "./theme";
