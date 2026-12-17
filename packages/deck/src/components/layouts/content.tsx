import type { ReactElement, ReactNode } from "react";

import { css } from "../../../styled-system/css";

export interface ContentLayoutProps {
  heading: ReactNode;
  children?: ReactNode;
}

/**
 * 見出しを自動高さ・コンテンツを残り高さにするため、中身全体を 1 つの
 * CSS Grid(`grid-template-rows: auto 1fr`)にする。`Slide` の `gap` は直下の
 * 要素の間にしか効かない(グリッドは `Slide` の唯一の子)ので、行間はグリッド
 * 側の `gap` で持たせ、グリッドは `height: 100%` で `Slide` の内容領域を
 * 埋める。コンテンツセルに `min-height: 0` を当てないと行の最小高さ(既定
 * `auto`)が内容量に引きずられ、見出しを押しのけてしまう。
 */
const content = css({
  display: "grid",
  gap: "slideGap",
  gridTemplateRows: "auto 1fr",
  height: "100%",
});

const contentHeading = css({ margin: 0, textStyle: "slideHeading" });

const contentBody = css({ minHeight: 0 });

export const ContentLayout = ({ heading, children }: ContentLayoutProps) => (
  <div className={content}>
    <h2 className={contentHeading}>{heading}</h2>
    <div className={contentBody}>{children}</div>
  </div>
);

/**
 * 見出しがあれば `ContentLayout` で包み、無ければ中身をそのまま返す。レイアウトは
 * どれもこの形なので、`heading` を省いたときの扱いはここだけが持つ。
 *
 * `body` を `ReactNode` ではなく `ReactElement` で受けるのは、`ReactNode` が
 * `Promise` を含み、`promise-function-async` がレイアウト側まで巻き込んで落ちるため。
 */
export const withHeading = (heading: ReactNode, body: ReactElement) =>
  heading === undefined ? (
    body
  ) : (
    <ContentLayout heading={heading}>{body}</ContentLayout>
  );
