import { createContext, useContext } from "react";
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
 * ドキュメントにあるが、通常フローでも振り直される（実測）。
 * そのためプレビューと PDF で同じものが同じページ番号で出る。
 *
 * 背景は塗らない。全面に画像を敷くページ（`ImageRightLayout` など）でも
 * 帯で画像を切らないため。代わりに、画像の上では文字が読みにくくなる。
 *
 * `PageNumber` がページごとに振り直されるのは、`Slide` が `footer` を
 * `position: fixed` で置いているから（takumi のドキュメントが挙げる置き場所）。
 * `absolute` に戻すと 1 ページずれるので、`Slide` の `footerSlot` を動かさないこと。
 */
const footer = css({
  alignItems: "center",
  boxSizing: "border-box",
  color: "slideMuted",
  display: "flex",
  height: "slidePage",
  justifyContent: "space-between",
  // Panda は `padding: "0 slidePage"` のような混在した値を展開しない（そのまま
  // 出力されて無効になる）。左右だけなら論理ロングハンドで書く。
  paddingInline: "slidePage",
  textStyle: "slideLabel",
});

export const DeckFooter = ({ event, date }: DeckFooterProps) => {
  // 早期 return より前に呼ぶ（フックの順序を揃える）。
  const page = useContext(SlidePageContext);

  const left = [event, date === undefined ? undefined : formatDate(date)]
    .filter((part) => part !== undefined && part !== "")
    .join(" ");

  if (left === "") {
    return null;
  }

  return (
    <div className={footer}>
      <span>{left}</span>
      <span>
        {page === null ? <PageNumber /> : page.index} /{" "}
        {page === null ? <TotalPages /> : page.total}
      </span>
    </div>
  );
};
