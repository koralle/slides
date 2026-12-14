import type { ReactNode } from "react";

import { css } from "../../../styled-system/css";

export interface QuoteLayoutProps {
  quote: ReactNode;
  /** 出典・話者。 */
  source?: ReactNode;
}

/** 幅を絞らないと 1 行が長くなりすぎる（内容領域は 1184px）。 */
const quote = css({
  borderLeftColor: "slideFg",
  borderLeftStyle: "solid",
  borderLeftWidth: "slideEmphasis",
  display: "flex",
  flexDirection: "column",
  gap: "slideLine",
  maxWidth: "1000px",
  paddingLeft: "slideColumn",
});

const quoteBody = css({ margin: 0, textStyle: "slideQuote" });

const quoteSource = css({
  color: "slideMuted",
  margin: 0,
  textStyle: "slideNote",
});

export const QuoteLayout = ({ quote: body, source }: QuoteLayoutProps) => (
  <div className={quote}>
    <p className={quoteBody}>{body}</p>
    {source === undefined ? null : <p className={quoteSource}>{source}</p>}
  </div>
);
