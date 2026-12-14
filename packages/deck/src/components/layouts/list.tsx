import type { ReactNode } from "react";

import { css } from "../../../styled-system/css";
import { ContentLayout } from "./content";

export interface ListLayoutProps {
  heading?: ReactNode;
  items: readonly ReactNode[];
}

/**
 * 素の `<ul>` を組むだけ。行間は `gap` で持ち、丸は既定の `disc` を使う。
 *
 * `listStyleType` は明示する。プロビューは kiso.css が `list-style-type: ""` で
 * マーカーを消すのに、PDF の takumi は UA 既定で描くので、書かないとプレビューだけ
 * 丸が消える。`paddingInlineStart` が無いと丸が内容領域の左端で切れる。
 */
const list = css({
  display: "flex",
  flexDirection: "column",
  gap: "slideItem",
  listStyleType: "disc",
  margin: 0,
  paddingInlineStart: "slideColumn",
  textStyle: "slideList",
});

export const ListLayout = ({ heading, items }: ListLayoutProps) => {
  const bullets = (
    <ul className={list}>
      {items.map((item, index) => (
        // スライドは並べ替えないので、位置で key を振る（一覧のように動かない）。
        // oxlint-disable-next-line react-doctor/no-array-index-as-key
        <li key={index}>{item}</li>
      ))}
    </ul>
  );

  return heading === undefined ? (
    bullets
  ) : (
    <ContentLayout heading={heading}>{bullets}</ContentLayout>
  );
};
