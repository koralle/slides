import type { ReactNode } from "react";

import { cva, css } from "../../../styled-system/css";
import { ContentLayout } from "./content";

export interface TwoColumnLayoutProps {
  heading: ReactNode;
  left: ReactNode;
  right: ReactNode;
  /**
   * 列の幅。`left` は左が広い（`3fr 2fr`）、`right` は右が広い（`2fr 3fr`）。
   * コードと補足を並べるときは広い側にコードを置く。
   */
  ratio?: "half" | "left" | "right";
}

/**
 * 見出しは `ContentLayout` に任せ、列は内側のグリッドが持つ。`minWidth: 0` は
 * コードの折り返しのため（flex / grid 項目の既定の `min-width: auto` だと
 * 中身の幅で広がってはみ出す）。
 */
const twoColumn = cva({
  base: {
    columnGap: "slideColumn",
    display: "grid",
    height: "100%",
    minHeight: 0,
    rowGap: "slideGap",
  },
  variants: {
    ratio: {
      half: { gridTemplateColumns: "1fr 1fr" },
      left: { gridTemplateColumns: "3fr 2fr" },
      right: { gridTemplateColumns: "2fr 3fr" },
    },
  },
  defaultVariants: { ratio: "half" },
});

const twoColumnCell = css({ minHeight: 0, minWidth: 0 });

export const TwoColumnLayout = ({
  heading,
  left,
  right,
  ratio = "half",
}: TwoColumnLayoutProps) => (
  <ContentLayout heading={heading}>
    <div className={twoColumn({ ratio })}>
      <div className={twoColumnCell}>{left}</div>
      <div className={twoColumnCell}>{right}</div>
    </div>
  </ContentLayout>
);
