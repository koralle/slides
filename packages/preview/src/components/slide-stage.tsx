import { SLIDE_SIZE, SlidePageContext } from "@slides/deck";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Box,
  Grid,
  IconButton,
  useResizeObserver,
} from "@yamada-ui/react";
import { useRef, ViewTransition } from "react";
import type { CSSProperties, ReactNode } from "react";

import { css, cx } from "../../styled-system/css";
import { stepAndKeepFocus } from "../hooks/use-slide-navigation";

/**
 * スライドの切り替え（{@link ViewTransition}）のクラス名。CSS 側は viewer.css。
 * 進む/戻るで流れる向きを変え、それ以外（一覧への切り替えなど）は動かさない。
 */
const enterClass = {
  back: "slide-from-start",
  default: "none",
  forward: "slide-from-end",
};

const exitClass = {
  back: "slide-to-end",
  default: "none",
  forward: "slide-to-start",
};

// 寸法を JS の {@link SLIDE_SIZE} と一箇所にしておき、スタイルに 1280x720 を書き写さない。
type StageStyle = CSSProperties & Record<`--${string}`, number | string>;

const stageVars = (scale: number) => ({
  "--preview-scale": scale,
  "--slide-width": `${SLIDE_SIZE.width}px`,
  "--slide-height": `${SLIDE_SIZE.height}px`,
});

/**
 * 左右に重ねるボタンを出してよい最小の倍率。スライドの内側の余白（等倍で 80px）が
 * ボタンの幅（40px）より狭くなると、ボタンが本文の上に乗ってしまう。`Slide` の
 * `padding` はデッキごとに変えられるので、既定の 80px を基準にした目安。
 *
 * 出さなくても機能は落ちない（ツールバーに同じボタンがある）。
 */
const MIN_SCALE_FOR_SIDE_BUTTONS = 0.5;

const styles = {
  viewport: css({
    display: "grid",
    minHeight: 0,
    overflow: "hidden",
    padding: "16px",
    placeItems: "center",
    // 前後ボタンを重ねる基準。
    position: "relative",
  }),
  /**
   * 左右に重ねるボタン。見た目（枠・色・大きさ）は `IconButton` の props が持ち、
   * ここは重ねる位置だけを持つ。スライドの内側に載せる（枠の余白 16px + 8px）。
   * スライドの既定の padding は 80px なので、中身には被らない。
   */
  sideStart: css({
    insetInlineStart: "24px",
    position: "absolute",
    top: "50%",
  }),
  sideEnd: css({ insetInlineEnd: "24px", position: "absolute", top: "50%" }),
  frame: css({
    height: "calc(var(--slide-height) * var(--preview-scale))",
    width: "calc(var(--slide-width) * var(--preview-scale))",
    position: "relative",
  }),
  thumb: css({
    boxShadow: "0 1px 3px rgb(0 0 0 / 45%)",
  }),
  stage: css({
    height: "var(--slide-height)",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "var(--slide-width)",
    overflow: "hidden",
    //
    // kiso.css の和文向けの折り返し設定はスライドには持ち込まない。PDF 側
    // (takumi-pdf) はこれらを見ないので、プレビューだけ改行位置が変わってしまう。
    overflowWrap: "normal",
    lineBreak: "auto",
    textSpacingTrim: "normal",
    transform: "scale(var(--preview-scale))",
    transformOrigin: "0 0",
    // 縮小時の文字をなめらかにする（等倍に戻すと PDF と同じ見え方になる）。
    fontSmoothing: "antialiased",
    // `Slide` は PDF の改ページに `height: 100vh` をインラインで持つ。ブラウザでは
    // ビューポートの高さになり 720px の枠からはみ出すので、枠いっぱいに固定する
    // （`packages/deck` 側は PDF の都合を優先して変えない）。
    "& > section": {
      height: "100% !",
      breakAfter: "auto",
    },
  }),
};

export interface StageFrameProps {
  children: ReactNode;
  scale: number;
  thumb?: boolean;
  /**
   * フッターのページ番号（1 始まり）。PDF は takumi の `PageNumber` が振るが、
   * ブラウザでは空になるので、プレビューは自分の位置を渡す。
   */
  page?: { index: number; total: number } | undefined;
  /**
   * スライドの位置（`2 / 5`）。読み上げが文脈を持てるように `group` で包む。
   * 一覧のサムネイルは外側で `inert` にしているので渡さない。
   */
  label?: string;
}

/**
 * 文字サイズを画面幅に合わせて伸縮させると PDF と行長が変わり、改行位置がずれて
 * 「プレビューでは収まっているのに PDF でははみ出す」になるため、倍率だけを掛ける。
 */
export const StageFrame = ({
  children,
  scale,
  thumb = false,
  page,
  label,
}: StageFrameProps) => {
  // CSS 変数の契約は型付き変数で固定する（landmines は関数の明示的な返り値型を禁じている）。
  const vars: StageStyle = stageVars(scale);

  return (
    <Box
      className={thumb ? cx(styles.frame, styles.thumb) : styles.frame}
      style={vars}
    >
      <Box
        aria-label={label}
        aria-roledescription={label === undefined ? undefined : "スライド"}
        className={cx(styles.stage, "slide-stage")}
        role={label === undefined ? undefined : "group"}
      >
        <SlidePageContext value={page ?? null}>{children}</SlidePageContext>
      </Box>
    </Box>
  );
};

export interface SlideStageProps {
  index: number;
  /** 読み上げに「何枚目 / 全部で何枚」を伝えるため。 */
  total: number;
  slide: ReactNode;
  step: (delta: number) => void;
}

export const SlideStage = ({ index, total, slide, step }: SlideStageProps) => {
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  /**
   * 枠が入る倍率。測るのは `viewport`（枠の大きさを決める側）で、枠のほうは倍率に
   * 依存するので測ると振動する。`useResizeObserver` は観測した値を次のフレームで
   * 書き戻すので、レイアウトの途中で倍率が変わらない。
   */
  const [viewportRef, { height, width }] = useResizeObserver<HTMLDivElement>();
  const scale = Math.min(width / SLIDE_SIZE.width, height / SLIDE_SIZE.height);

  return (
    <Grid className={styles.viewport} ref={viewportRef}>
      <ViewTransition
        default="none"
        enter={enterClass}
        exit={exitClass}
        key={index}
      >
        <StageFrame
          label={`${index + 1} / ${total}`}
          page={{ index: index + 1, total }}
          scale={scale}
        >
          {slide}
        </StageFrame>
      </ViewTransition>
      {/* カルーセル風の前後ボタン。マウス用の重ね物で、キーボードと読み上げは
          ツールバーのボタンが担う（名前を変えて 2 組が区別できるようにしてある）。
          スライドが小さいときは内側の余白に収まらず本文に被るので出さない。
          機能は落ちない（ツールバーに同じものがある）。 */}
      {scale < MIN_SCALE_FOR_SIDE_BUTTONS ? null : (
        <>
          <IconButton
            aria-label="前へ"
            className={cx(styles.sideStart, "viewer-control")}
            disabled={index <= 0}
            icon={<ArrowLeftIcon />}
            onClick={() => {
              stepAndKeepFocus(step, -1, index, total, prevRef, nextRef);
            }}
            ref={prevRef}
            rounded="full"
            size="md"
            transform="translateY(-50%)"
            variant="surface"
          />
          <IconButton
            aria-label="次へ"
            className={cx(styles.sideEnd, "viewer-control")}
            disabled={index >= total - 1}
            icon={<ArrowRightIcon />}
            onClick={() => {
              stepAndKeepFocus(step, 1, index, total, prevRef, nextRef);
            }}
            ref={nextRef}
            rounded="full"
            size="md"
            transform="translateY(-50%)"
            variant="surface"
          />
        </>
      )}
    </Grid>
  );
};
