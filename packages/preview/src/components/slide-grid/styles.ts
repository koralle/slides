import { css } from "../../../styled-system/css";

export const styles = {
  /**
   * 列数はブラウザに決めさせる。狭い画面では 100% が下限になるので 1 列に縮む。
   *
   * `auto-fill` ではなく `auto-fit`。`auto-fill` は使わない列の場所も取り続ける
   * ので、枚数が少ないときに余白が右へ偏る（3 枚を広い画面で見ると分かる）。
   * `auto-fit` は空の列を畳むので `justifyContent: center` が効く。
   */
  list: css({
    alignContent: "start",
    display: "grid",
    gap: "16px",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 336px))",
    justifyContent: "center",
    margin: 0,
    outline: "none",
    overflow: "auto",
    padding: "16px",
    // フォーカスしたサムネイルを画面際に寄せない（焦点を当てると自動で
    // スクロールする）。
    scrollPadding: "16px",
  }),
  item: css({
    backgroundColor: "surface",
    borderColor: "border",
    borderRadius: "12px",
    borderStyle: "solid",
    borderWidth: "1px",
    cursor: "pointer",
    display: "grid",
    outline: "none",
    padding: "8px",
    placeItems: "center",
    "&:hover": {
      backgroundColor: "hover",
    },
    // 表示中のスライド。色だけで「表示中」を示さない（WCAG 1.4.1）。枠の太さでも区別する。
    "&[data-selected]": {
      borderColor: "accent",
      boxShadow: "inset 0 0 0 2px var(--colors-accent)",
    },
    "&:focus-visible": {
      outlineColor: "accent",
      outlineOffset: "2px",
      outlineStyle: "solid",
      outlineWidth: "2px",
    },
  }),
  // サムネイルの上に重ねない（スライドの中身を隠してしまう）。カードの地（surface）
  // の上に置くので、muted でも 7:1 ある。
  number: css({
    color: "muted",
    fontVariantNumeric: "tabular-nums",
    marginBlockStart: "6px",
  }),
};
