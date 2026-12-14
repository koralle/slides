import { cva } from "../../../styled-system/css";

/**
 * 等幅のグリッド。カード・数値の列・表で共有する。`gaps: "none"` は表の行の下線を
 * 途切れさせないため（`rowGap` を空けると線の間に隙間ができる）。
 *
 * 列は `minmax(0, 1fr)` にする。`1fr` だけだと最小幅が中身（折り返せない長い語）に
 * 引きずられ、列の幅が揃わない。
 * `height: 100%` は付けない。行が内容の高さになり、同じ行の要素だけが揃う。
 */
export const evenGrid = cva({
  base: { display: "grid" },
  variants: {
    columns: {
      two: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
      three: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
      four: { gridTemplateColumns: "repeat(4, minmax(0, 1fr))" },
    },
    gaps: {
      even: { columnGap: "slideGap", rowGap: "slideGap" },
      none: { columnGap: 0, rowGap: 0 },
    },
  },
  defaultVariants: { columns: "three", gaps: "even" },
});
