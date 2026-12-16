import type { ReactNode } from "react";

import { css } from "../../../styled-system/css";
import { ContentLayout } from "./content";
import { evenGrid } from "./even-grid";

export interface CardGridLayoutProps {
  heading?: ReactNode;
  items: readonly { title: string; body?: ReactNode }[];
  columns?: "two" | "three" | "four";
}

/** カードは上辺の線だけで作る。影は takumi で当てにならないので使わない。 */
const card = css({
  borderTopColor: "slideLine",
  borderTopStyle: "solid",
  borderTopWidth: "slideRule",
  display: "flex",
  flexDirection: "column",
  gap: "slideTight",
  paddingTop: "slideLine",
});

const cardTitle = css({ margin: 0, textStyle: "slideBodyStrong" });

const cardBody = css({ color: "slideMuted", textStyle: "slideNote" });

/**
 * 見出しが無いときは中央（`Slide` の既定）にカードだけが並ぶ。見出しを渡すと
 * `ContentLayout` の中に入り、カードの行が残りの高さを埋める。
 */
export const CardGridLayout = ({
  heading,
  items,
  columns = "three",
}: CardGridLayoutProps) => {
  const grid = (
    <div className={evenGrid({ columns })}>
      {items.map((item) => (
        <div className={card} key={item.title}>
          <h3 className={cardTitle}>{item.title}</h3>
          {item.body === undefined ? null : (
            <div className={cardBody}>{item.body}</div>
          )}
        </div>
      ))}
    </div>
  );

  return heading === undefined ? (
    grid
  ) : (
    <ContentLayout heading={heading}>{grid}</ContentLayout>
  );
};
