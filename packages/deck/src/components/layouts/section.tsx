import { css } from "../../../styled-system/css";

export interface SectionLayoutProps {
  title: string;
  /** 章番号や「APPENDIX」など。`SLIDE_THEME.muted` の小さな字で出る。 */
  number?: string;
  subtitle?: string;
}

/**
 * 章の切れ目用。`Slide` の既定（縦中央）に置くと見出しが中ほどに来る。
 * 装飾は上辺の細い帯だけで、影やグラデーションは使わない（PDF で崩れない）。
 */
const section = css({
  display: "flex",
  flexDirection: "column",
  gap: "slideLine",
  width: "100%",
});

const sectionRule = css({
  borderTopColor: "slideFg",
  borderTopStyle: "solid",
  borderTopWidth: "slideEmphasis",
  width: "64px",
});

const sectionNumber = css({
  color: "slideMuted",
  margin: 0,
  textStyle: "slideOverline",
});

const sectionTitle = css({ margin: 0, textStyle: "slideSection" });

const sectionSubtitle = css({
  color: "slideMuted",
  margin: 0,
  textStyle: "slideSubtitle",
});

export const SectionLayout = ({
  title: heading,
  number,
  subtitle,
}: SectionLayoutProps) => (
  <div className={section}>
    <div className={sectionRule} />
    {number === undefined ? null : <p className={sectionNumber}>{number}</p>}
    <h1 className={sectionTitle}>{heading}</h1>
    {subtitle === undefined ? null : (
      <p className={sectionSubtitle}>{subtitle}</p>
    )}
  </div>
);
