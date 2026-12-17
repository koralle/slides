import type { ReactNode } from "react";

import { List } from "../list";
import { ContentLayout } from "./content";

export interface ListLayoutProps {
  heading?: ReactNode;
  items: readonly ReactNode[];
}

/**
 * 箇条書きだけのページ。`ul` / `li` の見た目は `List` が持つ。
 */
export const ListLayout = ({ heading, items }: ListLayoutProps) => {
  const bullets = (
    <List>
      {items.map((item, index) => (
        // スライドは並べ替えないので、位置で key を振る（一覧のように動かない）。
        // oxlint-disable-next-line react-doctor/no-array-index-as-key
        <li key={index}>{item}</li>
      ))}
    </List>
  );

  return heading === undefined ? (
    bullets
  ) : (
    <ContentLayout heading={heading}>{bullets}</ContentLayout>
  );
};
