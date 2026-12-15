import { css, cx } from "../../styled-system/css";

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
  // 無効なボタンは hover しない（React Aria も無効時は hover を出さない）。
  "&:hover:not(:disabled)": { backgroundColor: "hover" },
  "&:disabled": { cursor: "default", opacity: 0.4 },
  "&:focus-visible": {
    outlineColor: "accent",
    outlineOffset: "2px",
    outlineStyle: "solid",
    outlineWidth: "2px",
  },
});

const pressed = css({
  borderColor: "accent",
  color: "accent",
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

export const buttonStyles = (isPressed = false) =>
  isPressed ? cx(button, pressed) : button;
