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
   * 本文の外に `position: fixed` で置くので、`padding` の下余白に収まる高さにすること。
   */
  footer?: ReactNode;
}

/**
 * `height: 100vh` と `break-after: page` で1枚=1ページにする。`100%` では
 * ページの高さを取れず背景が途中で切れ、`720px` のような固定値では余白の分だけ
 * はみ出して空ページが増えるので、この2つは動かさないこと。
 * `box-sizing: border-box` は `padding` を高さに含めるために要る。
 *
 * 文字の組み方（サイズ・行高・太さ・書体）は `textStyle: "slideBody"` が持つ。
 * プレビュー側は kiso.css の 1.5 が既定で入るのに、takumi の UA は `normal`
 * （フォントの ascent+descent 任せで 1.1 前後）なので、明示しないと行の高さが違い、
 * 下の行ほど PDF だけ上にずれていく。
 * 個々の部品で `textStyle` を持つもの（`Code` / 箇条書き / 見出し）はそのままでよい。
 *
 * `footer` は `position: fixed` で置くのでフレックスに入らず、本文を押しのけない。
 * `absolute` だと takumi が「次のページに載る要素」と数え、`PageNumber` が 1 ページ
 * ずれる（1 ページ目が `2 / 15` になる。実測）。`fixed` は takumi のドキュメントが
 * ページ番号の置き場所として挙げている形でもある。ブラウザ側は `.slide-stage` の
 * `transform` が包含ブロックになるので、スライドの枠に収まる。
 * スタイルは Panda のクラス（静的な値だけ）で組む。
 */
const slide = cva({
  base: {
    backgroundColor: "slideBg",
    breakAfter: "page",
    boxSizing: "border-box",
    color: "slideFg",
    display: "flex",
    flexDirection: "column",
    gap: "slideGap",
    height: "100vh",
    position: "relative",
    textStyle: "slideBody",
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

const footerSlot = css({
  bottom: 0,
  left: 0,
  position: "fixed",
  width: "100%",
});

export const Slide = ({
  children,
  padding = "md",
  align = "center",
  footer,
}: SlideProps) => (
  <section className={slide({ align, padding })}>
    {children}
    {footer === undefined ? null : <div className={footerSlot}>{footer}</div>}
  </section>
);
