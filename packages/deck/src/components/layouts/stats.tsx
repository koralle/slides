import type { ReactNode } from "react";

import { css } from "../../../styled-system/css";
import { ContentLayout } from "./content";
import { evenGrid } from "./even-grid";

export interface StatsLayoutProps {
  heading?: ReactNode;
  items: readonly { value: string; label: string }[];
  columns?: "two" | "three" | "four";
}

const stat = css({
  borderTopColor: "slideLine",
  borderTopStyle: "solid",
  borderTopWidth: "slideRule",
  display: "flex",
  flexDirection: "column",
  gap: "slideTight",
  paddingTop: "slideLine",
});

const statValue = css({ margin: 0, textStyle: "slideTitle" });

const statLabel = css({ color: "slideMuted", textStyle: "slideNote" });

export const StatsLayout = ({
  heading,
  items,
  columns = "three",
}: StatsLayoutProps) => {
  const grid = (
    <div className={evenGrid({ columns })}>
      {items.map((item) => (
        <div className={stat} key={item.value}>
          <p className={statValue}>{item.value}</p>
          <div className={statLabel}>{item.label}</div>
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
