import type { ComponentProps } from "react";

import { css, cx } from "../../styled-system/css";

/**
 * 箇条書き。`ul` の見た目はここだけが持ち、`li` は素のまま中に書く（`ListLayout` も
 * 中身をこれで組む）。行間は `gap` で持つ。`li` 側の `margin` は kiso.css と takumi の
 * UA で既定が違うので使わない。
 *
 * 入れ子は `& ul` が同じ組を当てるので、`List` を重ねても `li` の中に素の `<ul>` を
 * 置いても同じ見た目になる（深さで字や記号は変えない）。
 *
 * `listStyleType` は明示する。プレビューは kiso.css が `list-style-type: ""` で
 * マーカーを消すのに、PDF の takumi は UA 既定で描くので、書かないとプレビューだけ
 * 丸が消える。`paddingInlineStart` が無いと丸が内容領域の左端で切れる。
 */
const listStyle = css.raw({
  display: "flex",
  flexDirection: "column",
  gap: "slideItem",
  listStyleType: "disc",
  margin: 0,
  paddingInlineStart: "slideColumn",
  textStyle: "slideList",
});

const list = css({ ...listStyle, "& ul": listStyle });

export type ListProps = ComponentProps<"ul">;

export const List = ({ className, ...rest }: ListProps) => (
  <ul className={cx(list, className)} {...rest} />
);
