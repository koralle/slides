import type { ReactNode } from "react";

import { css } from "../../styled-system/css";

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
const title = css({ fontSize: "64px", margin: 0 });
const titleSubtitle = css({ color: "slideMuted", fontSize: "28px", margin: 0 });

const titleMeta = css({ color: "slideMuted", fontSize: "20px", margin: 0 });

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

export interface CenterLayoutProps {
  children?: ReactNode;
}

/**
 * 子が自分で `fontSize` を持てばそのインラインスタイルが継承値に勝つので、
 * 小さくしたければ子側で指定する。`width: 100%` は flex の交差軸 stretch に
 * 頼らず中央揃えの基準幅を確定させるため(takumi が stretch を実装しているとは限らない)。
 */
const center = css({ fontSize: "36px", textAlign: "center", width: "100%" });

export const CenterLayout = ({ children }: CenterLayoutProps) => (
  <div className={center}>{children}</div>
);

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
  gap: "24px",
  gridTemplateRows: "auto 1fr",
  height: "100%",
});

const contentHeading = css({ fontSize: "32px", margin: 0 });

const contentBody = css({ minHeight: 0 });

export const ContentLayout = ({ heading, children }: ContentLayoutProps) => (
  <div className={content}>
    <h2 className={contentHeading}>{heading}</h2>
    <div className={contentBody}>{children}</div>
  </div>
);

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
 * 画像は `object-fit: cover` で枠を埋めるため、枠の比率(右半分 = 640x720)と
 * 画像の比率が違うと上下か左右が切り落とされる。切り落としたくない画像は
 * `object-fit: contain` 相当が要るので、このレイアウトは使わないこと。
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
  padding: "48px",
});

const imageRightImage = css({
  display: "block",
  height: "100%",
  objectFit: "cover",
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
