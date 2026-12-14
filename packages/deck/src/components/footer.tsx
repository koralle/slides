import { PageNumber, TotalPages } from "takumi-pdf/primitives";

import { SLIDE_THEME } from "../theme";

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
 * shortcut: 通常フローの `PageNumber` がページごとに振り直されるのは未文書の挙動。
 * takumi-pdf を上げて番号が 1 で固定されたら、帯（`footer` オプション）に戻す。
 */
export const DeckFooter = ({ event, date }: DeckFooterProps) => {
  const left = [event, date === undefined ? undefined : formatDate(date)]
    .filter((part) => part !== undefined && part !== "")
    .join(" ");

  if (left === "") {
    return null;
  }

  return (
    <div
      style={{
        alignItems: "center",
        backgroundColor: "transparent",
        boxSizing: "border-box",
        color: SLIDE_THEME.muted,
        display: "flex",
        fontSize: 18,
        height: 48,
        justifyContent: "space-between",
        padding: "0 48px",
      }}
    >
      <span>{left}</span>
      <span>
        <PageNumber /> / <TotalPages />
      </span>
    </div>
  );
};
