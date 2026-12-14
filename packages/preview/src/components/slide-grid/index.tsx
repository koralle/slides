import { SLIDE_SIZE } from "@slides/deck";
import { Grid, useResizeObserver } from "@yamada-ui/react";
import { isValidElement, useEffect, useRef } from "react";
import type { ReactElement, ReactNode, RefObject } from "react";

import { SlideRow } from "./slide-row";
import { styles } from "./styles";
import { useGridKeys } from "./use-grid-keys";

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
 * 一覧は `role="grid"` の行（`role="row"`）を並べたもの。矢印キーの 2 次元移動、
 * roving tabindex、選択（`aria-selected`）は `useGridKeys` が、1 枚ぶんの見た目は
 * `SlideRow` が持つ。ここは並べ方と、フォーカス・倍率の配線だけを受け持つ。
 *
 * 矢印キーはこの要素が、Enter / Space（開く）は行が受ける。`useKeyboardShortcuts`
 * はスライド表示のキーだけを持つ（重ねて動かさないよう、一覧は `preventDefault`
 * してから window のハンドラへ渡す）。
 */
export const SlideGrid = ({
  slides,
  index,
  onOpen,
  emptyState,
  gridRef,
}: SlideGridProps) => {
  const listRef = useRef<HTMLDivElement | null>(null);

  // 列は `minmax` の等分なので、1 枚目のカードの幅を測れば全員の倍率になる
  // （カードの幅は列が決めるので、倍率に依存せず振動しない）。
  const [thumbRef, { width }] = useResizeObserver<HTMLDivElement>();
  const scale = width / SLIDE_SIZE.width;

  const { focusRow, onKeyDown } = useGridKeys({
    index,
    listRef,
    total: slides.length,
  });

  // 一覧を開いたときと、`index` が飛んだとき（`G` など）は、その行にフォーカスを置く。
  useEffect(() => {
    focusRow(index);
  }, [focusRow, index]);

  // 行が 1 つも無い `role="grid"` は ARIA の構造として成立しないので、空のときは
  // 一覧そのものを出さない。
  if (slides.length === 0) {
    return emptyState;
  }

  return (
    <Grid
      aria-label="スライド一覧"
      className={styles.list}
      onKeyDown={onKeyDown}
      ref={(node) => {
        listRef.current = node;
        gridRef.current = node;
      }}
      role="grid"
      tabIndex={-1}
    >
      {slides.map((slide, slideIndex) => (
        <SlideRow
          index={slideIndex}
          isCurrent={slideIndex === index}
          key={keyOf(slide, slideIndex)}
          onOpen={() => {
            onOpen(slideIndex);
          }}
          ref={slideIndex === 0 ? thumbRef : undefined}
          scale={scale}
          slide={slide}
          total={slides.length}
        />
      ))}
    </Grid>
  );
};
