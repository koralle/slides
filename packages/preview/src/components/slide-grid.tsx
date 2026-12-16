import { SLIDE_SIZE } from "@slides/deck";
import { isValidElement, useCallback, useState } from "react";
import type { ReactElement, ReactNode, RefObject } from "react";
import { GridList, GridListItem } from "react-aria-components";

import { css } from "../../styled-system/css";
import { StageFrame } from "./slide-stage";

const styles = {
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
    // サムネイルの色に合わせたスクロールバー（thumb と track は 7:1 ある）。
    scrollbarColor: "var(--colors-muted) var(--colors-surface)",
    // フォーカスしたサムネイルを画面際に寄せない（GridList が自動でスクロールする）。
    scrollPadding: "16px",
  }),
  // 状態は React Aria が付ける data-* 属性で選ぶ（render props を持ち回さない）。
  item: css({
    backgroundColor: "surface",
    borderColor: "border",
    borderRadius: "12px",
    borderStyle: "solid",
    borderWidth: "1px",
    // 画面外のサムネイルの描画を遅らせる。高さの目安を入れないとスクロールバーが揺れる。
    containIntrinsicSize: "auto 210px",
    contentVisibility: "auto",
    cursor: "pointer",
    display: "grid",
    outline: "none",
    padding: "8px",
    placeItems: "center",
    "@media (hover: hover)": {
      "&[data-hovered]": {
        backgroundColor: "hover",
      },
    },
    "&:active": { scale: "0.98" },
    // 表示中のスライド。色だけで「表示中」を示さない（WCAG 1.4.1）。枠の太さでも区別する。
    "&[data-selected]": {
      borderColor: "accent",
      boxShadow: "inset 0 0 0 2px var(--colors-accent)",
      // forced-colors は box-shadow を消すので、代わりに内側の outline で選択を示す。
      "@media (forced-colors: active)": {
        outlineColor: "Highlight",
        outlineOffset: "-4px",
        outlineStyle: "solid",
        outlineWidth: "2px",
      },
    },
    "&[data-focus-visible]": {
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

const keyOf = (slide: ReactNode, index: number) => {
  const key = isValidElement(slide) ? slide.key : null;

  return key ?? index;
};

export interface SlideGridProps {
  slides: readonly ReactNode[];
  index: number;
  onOpen: (index: number) => void;
  emptyState: ReactElement;
  /** 選択が飛んだときにフォーカスを合わせるため、navigation からも触る。 */
  gridRef: RefObject<HTMLDivElement | null>;
}

/**
 * 矢印キーの 2 次元移動、roving tabindex、選択（`aria-selected`）、フォーカスした
 * 項目のスクロールは `GridList` に任せる。ここは並べ方と見た目だけを持つ。
 */
export const SlideGrid = ({
  slides,
  index,
  onOpen,
  emptyState,
  gridRef,
}: SlideGridProps) => {
  const [thumbScale, setThumbScale] = useState(0);

  /**
   * 列は `minmax` の等分なので全部同じ幅。1 枚目のカードだけを観測して全員で使う。
   * カードの幅は列が決める（倍率に依存しない）ので、測って倍率に入れても振動しない。
   * `contentRect` は content box なので、padding と border を引いた値がそのまま
   * サムネイルに使える幅になる。
   */
  const observeThumb = useCallback((node: HTMLDivElement | null) => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry === undefined) {
        return;
      }

      setThumbScale(entry.contentRect.width / SLIDE_SIZE.width);
    });

    if (node !== null) {
      observer.observe(node);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <GridList
      aria-label="スライド一覧"
      autoFocus
      className={styles.list}
      layout="grid"
      onSelectionChange={(keys) => {
        const [key] = keys === "all" ? [] : keys;
        onOpen(key === undefined ? index : Number(key));
      }}
      ref={gridRef}
      renderEmptyState={() => emptyState}
      selectedKeys={[index]}
      selectionMode="single"
    >
      {slides.map((slide, slideIndex) => (
        <GridListItem
          className={styles.item}
          id={slideIndex}
          key={keyOf(slide, slideIndex)}
          ref={slideIndex === 0 ? observeThumb : null}
          textValue={`${slideIndex + 1} 枚目`}
        >
          <div inert>
            <StageFrame
              page={{ index: slideIndex + 1, total: slides.length }}
              scale={thumbScale}
              thumb
            >
              {slide}
            </StageFrame>
          </div>
          <span aria-hidden="true" className={styles.number}>
            {slideIndex + 1}
          </span>
        </GridListItem>
      ))}
    </GridList>
  );
};
