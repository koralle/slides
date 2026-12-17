import type { ReactNode } from "react";

import { css } from "../../styled-system/css";
import { evenGrid } from "./even-grid";

export interface TableProps {
  /** 2〜4 列（列数はこの長さで決まる）。 */
  headers: readonly string[];
  rows: readonly (readonly ReactNode[])[];
}

const tableCell = css({
  borderBottomColor: "slideLine",
  borderBottomStyle: "solid",
  borderBottomWidth: "slideHairline",
  paddingBlock: "slideLine",
  paddingRight: "slideLine",
  textStyle: "slideNote",
});

const tableHeader = css({
  borderBottomColor: "slideFg",
  borderBottomStyle: "solid",
  borderBottomWidth: "slideRule",
  color: "slideMuted",
  paddingBlock: "slideItem",
  paddingRight: "slideLine",
  textStyle: "slideLabelStrong",
});

type GridColumns = "two" | "three" | "four";

/** 2〜4 列の見出しを前提にする。それ以外は 3 列として組む。 */
const columnsOf: (count: number) => GridColumns = (count) => {
  if (count === 2) {
    return "two";
  }

  if (count === 4) {
    return "four";
  }

  return "three";
};

/**
 * `display: table` は takumi で当てにしないので、等幅グリッドのセルに下線を引いて
 * 表にする。`gaps: "none"` で下線が行の間で途切れない。
 *
 * `TableLayout` も中身をこれで組む（レイアウトを使わず、`TwoColumnLayout` の
 * `left` / `right` などに直接置ける）。
 */
export const Table = ({ headers, rows }: TableProps) => (
  <div
    className={evenGrid({ columns: columnsOf(headers.length), gaps: "none" })}
  >
    {headers.map((header, index) => (
      // 見出しの文言は重複しうるので、位置で key を振る。
      <div className={tableHeader} key={`${index}-${header}`}>
        {header}
      </div>
    ))}
    {rows.map((row, rowIndex) =>
      row.map((cell, cellIndex) => (
        // 行のセルは文字列とは限らないので、位置で key を振る。
        <div className={tableCell} key={`${rowIndex}-${cellIndex}`}>
          {cell}
        </div>
      ))
    )}
  </div>
);
