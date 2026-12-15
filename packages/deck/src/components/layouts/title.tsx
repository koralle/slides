import { css } from "../../../styled-system/css";

export interface TitleLayoutProps {
  title: string;
  subtitle?: string;
  meta?: string;
}

/**
 * ラッパーの div を挟まずフラグメントで返すことで、各要素が `Slide` の直下 flex 子に
 * なり、行間は `Slide` の `gap` が持つ。各要素は `margin: 0` にして余白の二重取りを
 * 避ける。
 */
const title = css({ margin: 0, textStyle: "slideTitle" });

const titleSubtitle = css({
  color: "slideMuted",
  margin: 0,
  textStyle: "slideSubtitle",
});

const titleMeta = css({
  color: "slideMuted",
  margin: 0,
  textStyle: "slideNote",
});

export const TitleLayout = ({
  title: heading,
  subtitle,
  meta,
}: TitleLayoutProps) => (
  <>
    <h1 className={title}>{heading}</h1>
    {subtitle === undefined ? null : (
      <p className={titleSubtitle}>{subtitle}</p>
    )}
    {meta === undefined ? null : <p className={titleMeta}>{meta}</p>}
  </>
);
