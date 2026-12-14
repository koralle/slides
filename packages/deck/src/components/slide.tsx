import type { ReactNode } from "react";

import { DEFAULT_FONT_FAMILY, SLIDE_THEME } from "../theme";

export interface SlideProps {
  children?: ReactNode;
  background?: string;
  color?: string;
  padding?: number;
  align?: "start" | "center";
  /** 本文の外に絶対配置するので、`padding` の下余白に収まる高さにすること。 */
  footer?: ReactNode;
}

/**
 * `height: 100vh` と `breakAfter: "page"` で1枚=1ページにする。`100%` では
 * ページの高さを取れず背景が途中で切れ、`720px` のような固定値では余白の分だけ
 * はみ出して空ページが増えるので、この2つは動かさないこと。
 * `boxSizing: border-box` は `padding` を高さに含めるために要る。
 *
 * `footer` は絶対配置なのでフレックスに入らず、本文を押しのけない。
 */
export const Slide = ({
  children,
  background = SLIDE_THEME.background,
  color = SLIDE_THEME.color,
  padding = 48,
  align = "center",
  footer,
}: SlideProps) => (
  <section
    style={{
      height: "100vh",
      breakAfter: "page",
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      justifyContent: align === "center" ? "center" : "flex-start",
      gap: "24px",
      padding: `${padding}px`,
      backgroundColor: background,
      color,
      fontFamily: DEFAULT_FONT_FAMILY,
      fontSize: 24,
      position: "relative",
    }}
  >
    {children}
    {footer === undefined ? null : (
      <div style={{ bottom: 0, left: 0, position: "absolute", width: "100%" }}>
        {footer}
      </div>
    )}
  </section>
);
