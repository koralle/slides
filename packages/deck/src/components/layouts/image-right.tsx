import type { ReactNode } from "react";

import { css } from "../../../styled-system/css";
import { ContentLayout } from "./content";

export interface ImageRightLayoutProps {
  heading: ReactNode;
  children?: ReactNode;
  /** PDF では `renderDeck({ images })` への登録が要る。 */
  src: string;
  alt: string;
}

/**
 * `Slide` の `padding` は内側全体に効くので、端まで届かせるには `Slide` に
 * `padding="none"` を渡すこと。
 *
 * 画像は `object-fit: contain` で縦横比を保ったまま枠に収める。右半分
 * （640x720）と比率が違う画像は切り抜かれず、余った方向に余白ができる。
 */
const imageRight = css({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  height: "100%",
});

const imageRightBody = css({
  boxSizing: "border-box",
  height: "100%",
  minHeight: 0,
  padding: "slidePage",
});

const imageRightImage = css({
  display: "block",
  height: "100%",
  objectFit: "contain",
  width: "100%",
});

export const ImageRightLayout = ({
  heading,
  children,
  src,
  alt,
}: ImageRightLayoutProps) => (
  <div className={imageRight}>
    <div className={imageRightBody}>
      <ContentLayout heading={heading}>{children}</ContentLayout>
    </div>
    <img alt={alt} className={imageRightImage} src={src} />
  </div>
);
