import type { IdentifiedColumnDef } from "@tanstack/react-table";
import { tableFeatures, useTable } from "@tanstack/react-table";
import type { ReactNode } from "react";

import { css } from "../../styled-system/css";

/**
 * 表の仕事は列の定義・見出し・行の組み立てだけなので、TanStack Table の機能
 * （並べ替え・絞り込み・仮想化）は有効にしない。PDF では誰も操作できない。
 */
const features = tableFeatures({});

/** 1 行分。セルは JSX でよい。 */
export type TableRow = readonly ReactNode[];

/**
 * 列の定義。`@tanstack/react-table` の型をそのまま受けるので、`header` は文字列でも
 * 描画関数でもよく、`cell` で中身を差し替えられる。
 */
export type TableColumn = IdentifiedColumnDef<typeof features, TableRow> & {
  /**
   * 列の幅。
   *
   * - 数値: 比（`fr`）。省略すると 1（全列が等幅）
   * - `"auto"`: セルの中身に合わせる。余りの幅は `fr` の列が吸うので、中身に
   *   合わせたい列だけ `"auto"` にして、1 列は省略（`1fr`）しておくのが効く。
   *   全部 `"auto"` にすると、余りは列に等分されるので中身の差が薄まる
   */
  width?: number | "auto";
};

export interface TableProps {
  /** 列の定義。**列数と幅はここで決まる**（見出しの数に縛られない）。 */
  columns: readonly TableColumn[];
  /** 行のデータ。`cell` を書かない列は、行の同じ位置の値がそのまま出る。 */
  data: readonly TableRow[];
}

/** 行間を空けないと、行の下線が行の間で途切れる。 */
const grid = css({ columnGap: 0, display: "grid", rowGap: 0 });

/**
 * 列の幅は `fr` か `auto`。`auto` は中身の幅（`max-content`）を下限にした上で、
 * 余りを等分に受け取る（`fr` の列があればそちらが全部吸う）。この配り方は
 * takumi と Chromium で同じ結果になった（実測）。
 */
const trackOf = (width: number | "auto" | undefined) =>
  width === "auto" ? "auto" : `minmax(0, ${width ?? 1}fr)`;

const tableCell = css({
  borderBottomColor: "slideLine",
  borderBottomStyle: "solid",
  borderBottomWidth: "slideHairline",
  // 列に収まらない語（長い識別子・URL）を折り返す。`minWidth: 0` が無いと、
  // グリッドの項目は既定の `min-width: auto` で中身の幅まで広がり、隣の列に
  // 文字が重なる（5〜6 列で実測）。
  minWidth: 0,
  overflowWrap: "anywhere",
  paddingBlock: "slideLine",
  paddingRight: "slideLine",
  textStyle: "slideNote",
});

const tableHeader = css({
  borderBottomColor: "slideFg",
  borderBottomStyle: "solid",
  borderBottomWidth: "slideRule",
  color: "slideMuted",
  minWidth: 0,
  overflowWrap: "anywhere",
  paddingBlock: "slideItem",
  paddingRight: "slideLine",
  textStyle: "slideLabelStrong",
});

/** 中身の指定が無い列は、行を配列として同じ位置を読む。 */
const positionalCell =
  (index: number) =>
  // React 19 の `ReactNode` は `Promise` を含むので、この規則が誤って当たる
  // （返しているのは同期の値）。`Promise` を外す型を作ると `row.original` を
  // 嘘をついて cast することになるので、規則を黙らせる。
  // oxlint-disable-next-line typescript/promise-function-async
  ({ row }: { row: { original: TableRow } }) =>
    row.original[index];

/**
 * 列の定義に、TanStack Table が要求する id と中身の既定を足す。
 * `header` が関数だと TanStack は列の id を導けないので、位置で必ず埋める。
 */
const columnOf = (column: TableColumn, index: number) => ({
  ...column,
  cell: column.cell ?? positionalCell(index),
  id: column.id ?? String(index),
});

/**
 * `display: table` は takumi で当てにしないので、等幅グリッドのセルに下線を引いて
 * 表にする。列の幅は行ごとに変わらないので、`grid-template-columns` だけインラインで
 * 渡す（Panda は静的な値しか展開しない）。
 *
 * 見出しは 1 行だけ組む。
 *
 * `TableLayout` も中身をこれで組む（レイアウトを使わず、`TwoColumnLayout` の
 * `left` / `right` などに直接置ける）。
 */
export const Table = ({ columns, data }: TableProps) => {
  // セルは列から作るので、列より多い値は描かれない。黙って落とすと、抜けた列に
  // 気づくのは刷ったあとになる。
  const tooLong = data.findIndex((row) => row.length > columns.length);

  if (tooLong !== -1) {
    throw new Error(
      `Table の data[${tooLong}] は columns（${columns.length} 列）より値が多い`
    );
  }

  const table = useTable({ columns: columns.map(columnOf), data, features });

  return (
    <div
      className={grid}
      style={{
        gridTemplateColumns: columns
          .map((column) => trackOf(column.width))
          .join(" "),
      }}
    >
      {table.getLeafHeaders().map((header) => (
        <div className={tableHeader} key={header.id}>
          <table.FlexRender header={header} />
        </div>
      ))}
      {table.getRowModel().rows.map((row) =>
        row.getAllCells().map((cell) => (
          <div className={tableCell} key={cell.id}>
            <table.FlexRender cell={cell} />
          </div>
        ))
      )}
    </div>
  );
};
