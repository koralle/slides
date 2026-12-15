import type { ReactNode } from "react";

import { css } from "../../styled-system/css";

export interface DeckHeaderProps {
  /** 左端に流すテキスト。空なら何も出さない。 */
  title?: ReactNode;
}

/**
 * `Slide` の上余白（48px）と高さを揃えれば本文を押しのけずに帯になる。
 * 左右の余白は `Slide` の `padding`（`md`）と同じ `slidePage`。
 *
 * 背景は塗らない（`ImageRightLayout` など端まで画像を敷くページでも帯で
 * 画像を切らないため）。
 */
const header = css({
  alignItems: "center",
  boxSizing: "border-box",
  color: "slideMuted",
  display: "flex",
  height: "slidePage",
  paddingInline: "slidePage",
  textStyle: "slideLabelStrong",
});

export const DeckHeader = ({ title }: DeckHeaderProps) => {
  if (title === undefined || title === null || title === "") {
    return null;
  }

  return <div className={header}>{title}</div>;
};
