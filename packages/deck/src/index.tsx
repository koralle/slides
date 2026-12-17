/**
 * このファイルはブラウザからも読める（プレビューが `slides.tsx` 経由で読む）ので、
 * takumi-pdf に依存する `renderDeck` は `@slides/deck/pdf` に分けてある。
 */

export const SLIDE_SIZE = { width: 1280, height: 720 } as const;

export interface DeckMeta {
  title?: string;
  author?: string;
  /** PDF のメタデータにだけ使う。 */
  date?: string;
  /**
   * スライド側でフッターを置くと、プレビューにも PDF にも同じものが出る。
   * {@link DeckFooter} に渡す想定。
   */
  event?: string;
}

// 見た目の値の出どころは `@slides/theme`（デッキのパッケージも同じものを使う）。
export {
  CODE_FONT_FAMILY,
  CODE_FONT_FAMILY_NAME,
  DEFAULT_FONT_FACES,
  DEFAULT_FONT_FAMILY,
  FONT_FAMILY_NAME,
  SLIDE_FONT_SIZE,
  SLIDE_LINE_HEIGHT,
  SLIDE_SPACE,
  SLIDE_THEME,
} from "@slides/theme";

export { Code } from "./components/code";

export type { CodeProps } from "./components/code";

export { List } from "./components/list";

export type { ListProps } from "./components/list";

export { Slide } from "./components/slide";

export type { SlideProps } from "./components/slide";

export { Table } from "./components/table";

export type { TableColumn, TableProps, TableRow } from "./components/table";

export { DeckFooter, SlidePageContext } from "./components/footer";

export type { DeckFooterProps } from "./components/footer";

export { DeckHeader } from "./components/header";

export type { DeckHeaderProps } from "./components/header";

// レイアウトは `components/layouts/` のバレルが持つ（1 レイアウト 1 ファイル）。
export * from "./components/layouts";
