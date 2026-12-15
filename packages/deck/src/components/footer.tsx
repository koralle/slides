import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { PageNumber, TotalPages } from "takumi-pdf/primitives";

import { css } from "../../styled-system/css";

/**
 * ページ番号。`PageNumber` / `TotalPages` は takumi が描くときしか値を出さず、
 * ブラウザでは空になる（実測）。プレビューは自分の位置を知っているので、そこから
 * 流して PDF と同じ数字を出す。値が無ければ PDF 用の要素にそのまま任せる。
 */
export const SlidePageContext = createContext<{
  index: number;
  total: number;
} | null>(null);

export interface DeckFooterProps {
  /**
   * 左端に流す内容。省略すると `event` と `date` から組み立てた文字を出す。
   * 空文字や `null` を渡せば左端を空にできる。
   */
  left?: ReactNode;
  /** 中央に流す内容。 */
  center?: ReactNode;
  /** 右端に流す内容。省略するとページ番号を出す。 */
  right?: ReactNode;
  event?: string | undefined;
  date?: string | undefined;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/**
 * `new Date("2026-12-09")` は UTC 深夜として解釈され、手元のタイムゾーン次第で
 * 日付がずれる。曜日は UTC の年月日から引く。
 */
const formatDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);

  if (year === undefined || month === undefined || day === undefined) {
    return date;
  }

  const weekday =
    WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];

  return `${date.replaceAll("-", "/")} ${weekday ?? ""}`.trim();
};

/**
 * `Slide` の下余白（48px）と高さを揃えれば本文を押しのけずに帯になる。
 * `PageNumber` は帯か `position: fixed` の中でだけページごとに振り直される、と
 * ドキュメントにあるが、通常フローでも振り直される（実測）。`Slide` が
 * ヘッダー・本文・フッターを同じグリッドセルに重ねるので、この帯も各スライドの
 * ページにだけ出る。プレビューは `SlidePageContext` から同じ番号を流す。
 *
 * 左右の余白は `Slide` の `padding`（`md`）と同じ `slidePage`。`Slide` が
 * `position: fixed` でページ幅いっぱいに置くので、ここでも同じ幅を取る。
 * 中央を本当に中央へ置くため、左右を等幅にした 3 列グリッドにする。
 *
 * 背景は塗らない。全面に画像を敷くページ（`ImageRightLayout` など）でも
 * 帯で画像を切らないため。代わりに、画像の上では文字が読みにくくなる。
 *
 * `position: fixed` にすると takumi は全ページ共通の要素として扱い、全スライドの
 * フッターを毎ページ重ねて描く（内容が違うと重なって読めなくなる。実測）。
 * `absolute` も takumi では通常フロー扱いになりページ数がずれるので、
 * `Slide` のグリッド重ね（`footerSlot`）を動かさないこと。
 */
const footer = css({
  alignItems: "center",
  boxSizing: "border-box",
  color: "slideMuted",
  columnGap: "slideLine",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
  height: "slidePage",
  // Panda は `padding: "0 slidePage"` のような混在した値を展開しない（そのまま
  // 出力されて無効になる）。左右だけなら論理ロングハンドで書く。
  paddingInline: "slidePage",
  textStyle: "slideLabel",
});

const leftSlot = css({ textAlign: "left" });
const centerSlot = css({ textAlign: "center" });
const rightSlot = css({ textAlign: "right" });

export const DeckFooter = ({
  event,
  date,
  left,
  center,
  right,
}: DeckFooterProps) => {
  // 早期 return より前に呼ぶ（フックの順序を揃える）。
  const page = useContext(SlidePageContext);

  const eventAndDate = [
    event,
    date === undefined ? undefined : formatDate(date),
  ]
    .filter((part) => part !== undefined && part !== "")
    .join(" ");

  const defaultLeft = eventAndDate === "" ? undefined : eventAndDate;
  const leftContent = left === undefined ? defaultLeft : left;

  if (
    leftContent === undefined &&
    center === undefined &&
    right === undefined
  ) {
    return null;
  }

  return (
    <div className={footer}>
      <span className={leftSlot}>{leftContent}</span>
      <span className={centerSlot}>{center}</span>
      <span className={rightSlot}>
        {right === undefined ? (
          <>
            {page === null ? <PageNumber /> : page.index} /{" "}
            {page === null ? <TotalPages /> : page.total}
          </>
        ) : (
          right
        )}
      </span>
    </div>
  );
};
