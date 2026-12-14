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
  /** 本文の外に絶対配置するので、`padding` の下余白に収まる高さにすること。 */
  footer?: ReactNode;
}

/**
 * `height: 100vh` と `break-after: page` で1枚=1ページにする。`100%` では
 * ページの高さを取れず背景が途中で切れ、`720px` のような固定値では余白の分だけ
 * はみ出して空ページが増えるので、この2つは動かさないこと。
 * `box-sizing: border-box` は `padding` を高さに含めるために要る。
 *
 * `footer` は絶対配置なのでフレックスに入らず、本文を押しのけない。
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
    fontFamily: "slide",
    fontSize: "24px",
    gap: "24px",
    height: "100vh",
    position: "relative",
  },
  variants: {
    align: {
      center: { justifyContent: "center" },
      start: { justifyContent: "flex-start" },
    },
    padding: {
      md: { padding: "48px" },
      none: { padding: "0" },
    },
  },
  defaultVariants: { align: "center", padding: "md" },
});

const footerSlot = css({
  bottom: 0,
  left: 0,
  position: "absolute",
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
