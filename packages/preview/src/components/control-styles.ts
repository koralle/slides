import { css } from "../../styled-system/css";

const button = css({
  alignItems: "center",
  backgroundColor: "transparent",
  borderColor: "border",
  borderRadius: "8px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "inherit",
  cursor: "pointer",
  display: "inline-flex",
  // スライドの中身は px で組むので、外枠の文字は body から引き継ぐ。
  fontFamily: "inherit",
  fontSize: "inherit",
  fontWeight: "inherit",
  justifyContent: "center",
  lineHeight: "inherit",
  // 24px を下回らない（WCAG 2.5.8）。タッチでは 44px にする（2.5.5）。
  minHeight: { base: "32px", _pointerCoarse: "44px" },
  minWidth: { base: "32px", _pointerCoarse: "44px" },
  paddingInline: "10px",
  // 押下状態は React Aria が付ける aria-pressed から引く（クラスを分岐させない）。
  // 背景をアクセント色で塗り、隣接面と 3:1 以上の差を付ける。
  "&[aria-pressed=true]": {
    backgroundColor: "accent",
    borderColor: "accent",
    color: "canvas",
  },
  // forced-colors では背景色が強制されるので、システム色で押下状態を残す。
  "@media (forced-colors: active)": {
    "&[aria-pressed=true]": {
      backgroundColor: "Highlight",
      borderColor: "Highlight",
      color: "HighlightText",
    },
  },
  // 無効なボタンは hover / press しない。aria-disabled は押せるままなので見た目だけ変える。
  "@media (hover: hover)": {
    "&:hover:not(:disabled):not([aria-disabled=true]):not([aria-pressed=true])":
      {
        backgroundColor: "hover",
      },
  },
  "&:active:not(:disabled):not([aria-disabled=true])": { scale: "0.97" },
  "&:disabled, &[aria-disabled=true]": { cursor: "default", opacity: 0.4 },
  "&:focus-visible": {
    outlineColor: "accent",
    outlineOffset: "2px",
    outlineStyle: "solid",
    outlineWidth: "2px",
  },
});

export const controlStyles = {
  button,
  hint: css({
    color: "muted",
    fontSize: "0.875em",
    marginInlineStart: "6px",
  }),
  /**
   * 読み上げだけに使う文字。live region（カウンタ）に前置きする語など。
   * ここに入れるものはフォーカスを受けないので、`:focus-within` の例外は要らない。
   */
  visuallyHidden: css({
    height: "1px",
    width: "1px",
    borderWidth: 0,
    clipPath: "inset(50%)",
    margin: "-1px",
    overflow: "hidden",
    padding: 0,
    position: "absolute",
    whiteSpace: "nowrap",
  }),
};

/**
 * React Aria の Button は DOM props フィルタで `title` を落とすので、ref から当てる。
 * ツールバーガイドの baseline tooltip で、名前は引き続き `aria-label` が持つ。
 */
export const titleOf = (text: string) => (node: HTMLButtonElement | null) => {
  if (node !== null) {
    node.title = text;
  }
};
