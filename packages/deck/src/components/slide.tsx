import type { ReactNode } from "react";

import { css, cva } from "../../styled-system/css";

export interface SlideProps {
  children?: ReactNode;
  /**
   * 内側の余白。`ImageRightLayout` のように端まで届かせたいページは `none`。
   * 数値は受けない（スタイルは静的なクラスだけで組む）。
   */
  padding?: "md" | "none";
  align?: "center" | "start";
  /**
   * 本文に重ねて置くヘッダー。`DeckHeader` のように `padding` の上余白へ
   * 収まる高さ（48px）にすること。
   */
  header?: ReactNode;
  /**
   * 本文に重ねて置くフッター。`DeckFooter` のように `padding` の下余白へ
   * 収まる高さ（48px）にすること。
   */
  footer?: ReactNode;
}

/**
 * `height: 100vh` と `break-after: page` で1枚=1ページにする。`100%` では
 * ページの高さを取れず背景が途中で切れ、`720px` のような固定値では余白の分だけ
 * はみ出して空ページが増えるので、この2つは動かさないこと。
 * `box-sizing: border-box` は `padding` を高さに含めるために要る。
 *
 * 本文と `header` / `footer` は同じ 1 セルのグリッドに重ねる。`header` は上、
 * `footer` は下に寄せるので、どちらも本文を押しのけず、そのスライドのページに
 * だけ出る。`position: fixed` にすると takumi が全ページ共通の要素として扱い、
 * 全スライドの帯を毎ページ重ねて描く（内容が違うと重なって読めなくなる。実測）。
 * `absolute` も takumi では通常フロー扱いになりページ数がずれるので使わない。
 *
 * 文字の組み方（サイズ・行高・太さ・書体）は `textStyle: "slideBody"` が持つ。
 * プレビュー側は kiso.css の 1.5 が既定で入るのに、takumi の UA は `normal`
 * （フォントの ascent+descent 任せで 1.1 前後）なので、明示しないと行の高さが違い、
 * 下の行ほど PDF だけ上にずれていく。
 * 個々の部品で `textStyle` を持つもの（`Code` / 箇条書き / 見出し）はそのままでよい。
 * スタイルは Panda のクラス（静的な値だけ）で組む。
 */
const slide = css({
  backgroundColor: "slideBg",
  breakAfter: "page",
  boxSizing: "border-box",
  color: "slideFg",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateRows: "minmax(0, 1fr)",
  height: "100vh",
  position: "relative",
  textStyle: "slideBody",
});

/**
 * 本文の領域。`Slide` の内側の余白と縦位置をここが持つ。グリッドの同じセルに
 * 収めるので、`height` は自動でページいっぱいになる。
 */
const content = cva({
  base: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: "slideGap",
    gridColumn: "1",
    gridRow: "1",
    minHeight: 0,
  },
  variants: {
    align: {
      center: { justifyContent: "center" },
      start: { justifyContent: "flex-start" },
    },
    padding: {
      md: { padding: "slidePage" },
      none: { padding: "0" },
    },
  },
  defaultVariants: { align: "center", padding: "md" },
});

const headerSlot = css({
  alignSelf: "start",
  gridColumn: "1",
  gridRow: "1",
});

const footerSlot = css({
  alignSelf: "end",
  gridColumn: "1",
  gridRow: "1",
});

export const Slide = ({
  children,
  padding = "md",
  align = "center",
  header,
  footer,
}: SlideProps) => (
  <section className={slide}>
    {header === undefined ? null : <div className={headerSlot}>{header}</div>}
    <div className={content({ align, padding })}>{children}</div>
    {footer === undefined ? null : <div className={footerSlot}>{footer}</div>}
  </section>
);
