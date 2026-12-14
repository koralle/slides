import { Box, Grid, Text } from "@yamada-ui/react";
import type { ReactNode, Ref } from "react";

import { StageFrame } from "../slide-stage";
import { styles } from "./styles";

export interface SlideRowProps {
  slide: ReactNode;
  index: number;
  isCurrent: boolean;
  scale: number;
  total: number;
  onOpen: () => void;
  /** 1 枚目のカードだけ、倍率を測るために観測する。 */
  ref?: Ref<HTMLDivElement> | undefined;
}

/**
 * 一覧の 1 枚ぶんの行。`role="row"` の中のスライドは `inert` で包む
 * （`aria-hidden` ではない）。スライドにフォーカス可能な要素（リンク・入力欄）が
 * あると、`aria-hidden` の中にフォーカスできる要素が残って WCAG 4.1.2 に触れる。
 *
 * `Enter` / `Space`（開く）は行が受ける。矢印キーは一覧（`SlideGrid`）が受ける。
 */
export const SlideRow = ({
  slide,
  index,
  isCurrent,
  scale,
  total,
  onOpen,
  ref,
}: SlideRowProps) => (
  <Grid
    aria-label={`${index + 1} 枚目`}
    aria-selected={isCurrent}
    className={styles.item}
    data-key={index}
    data-selected={isCurrent ? "" : undefined}
    onClick={onOpen}
    onKeyDown={(event) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        onOpen();
      }
    }}
    ref={ref}
    role="row"
    tabIndex={isCurrent ? 0 : -1}
  >
    <Box aria-colindex={1} role="gridcell" style={{ display: "contents" }}>
      <Box inert>
        <StageFrame page={{ index: index + 1, total }} scale={scale} thumb>
          {slide}
        </StageFrame>
      </Box>
    </Box>
    <Text aria-hidden="true" as="span" className={styles.number}>
      {index + 1}
    </Text>
  </Grid>
);
