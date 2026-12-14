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

export {
  CODE_FONT_FAMILY,
  CODE_FONT_FAMILY_NAME,
  DEFAULT_FONT_FACES,
  DEFAULT_FONT_FAMILY,
  FONT_FAMILY_NAME,
  SLIDE_THEME,
} from "./theme";

export { Code } from "./components/code";

export type { CodeProps } from "./components/code";

export { Slide } from "./components/slide";

export type { SlideProps } from "./components/slide";

export { DeckFooter } from "./components/footer";

export type { DeckFooterProps } from "./components/footer";

export {
  CenterLayout,
  ContentLayout,
  ImageRightLayout,
  TitleLayout,
} from "./components/layout";

export type {
  CenterLayoutProps,
  ContentLayoutProps,
  ImageRightLayoutProps,
  TitleLayoutProps,
} from "./components/layout";
