import { SLIDE_SIZE, SlidePageContext } from "@slides/deck";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useState, ViewTransition } from "react";
import type { CSSProperties, ReactNode, Ref } from "react";
import { Button } from "react-aria-components";

import { css, cx } from "../../styled-system/css";
import { titleOf } from "./control-styles";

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
   * 左右に重ねるボタンはスライド（白）の上に載るので、ツールバーのボタンとは
   * 色を別に持つ。
   */
  side: css({
    alignItems: "center",
    backgroundColor: "surface",
    borderColor: "border",
    borderRadius: "999px",
    borderStyle: "solid",
    borderWidth: "1px",
    color: "fg",
    cursor: "pointer",
    // 中央揃えは flex で取る（テキストのまま `placeItems` を使うと、匿名の
    // グリッド項目が伸びて左寄せになる）。
    display: "flex",
    justifyContent: "center",
    minHeight: { base: "40px", _pointerCoarse: "44px" },
    minWidth: { base: "40px", _pointerCoarse: "44px" },
    padding: 0,
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    // 無効なボタンは hover / press しない（ツールバーのボタンと同じ）。
    "@media (hover: hover)": {
      "&:hover:not(:disabled):not([aria-disabled=true])": {
        backgroundColor: "hover",
      },
    },
    "&:active:not(:disabled):not([aria-disabled=true])": { scale: "0.97" },
    "&:disabled, &[aria-disabled=true]": { cursor: "default", opacity: 0.35 },
    "&:focus-visible": {
      // スライド（白）の上に載るので、アクセント色（白に対して 2.38:1）ではなく
      // 暗い canvas（19.2:1）をリングにする。
      outlineColor: "canvas",
      outlineOffset: "2px",
      outlineStyle: "solid",
      outlineWidth: "2px",
    },
  }),
  // スライドの内側に載せる（枠の余白 16px + 8px）。スライドの既定の padding は
  // 80px なので、中身には被らない。
  sideStart: css({ insetInlineStart: "24px" }),
  sideEnd: css({ insetInlineEnd: "24px" }),
  frame: css({
    height: "calc(var(--slide-height) * var(--preview-scale))",
    width: "calc(var(--slide-width) * var(--preview-scale))",
    position: "relative",
  }),
  thumb: css({
    boxShadow: "0 1px 3px rgb(0 0 0 / 45%)",
  }),
  stage: css({
    // 外枠は color-scheme: dark。スライドは白い紙面なので、フォーム部品や
    // スクロールバーがダークの UA 描画にならないようここで戻す。
    colorScheme: "light",
    height: "var(--slide-height)",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "var(--slide-width)",
    overflow: "hidden",
    // 一覧から戻ったときにプログラム的にフォーカスする領域。操作部品ではないので
    // フォーカスリングは出さない。
    outline: "none",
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
  /** 一覧から戻ったときにフォーカスを移すための ref（サムネイルでは使わない）。 */
  stageRef?: Ref<HTMLDivElement> | undefined;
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
  stageRef,
}: StageFrameProps) => {
  // CSS 変数の契約は型付き変数で固定する（landmines は関数の明示的な返り値型を禁じている）。
  const vars: StageStyle = stageVars(scale);

  return (
    <div
      className={thumb ? cx(styles.frame, styles.thumb) : styles.frame}
      style={vars}
    >
      <div
        aria-label={label}
        aria-roledescription={label === undefined ? undefined : "スライド"}
        className={cx(styles.stage, "slide-stage")}
        ref={stageRef}
        role={label === undefined ? undefined : "group"}
        tabIndex={label === undefined ? undefined : -1}
      >
        <SlidePageContext value={page ?? null}>{children}</SlidePageContext>
      </div>
    </div>
  );
};

export interface SlideStageProps {
  index: number;
  /** 読み上げに「何枚目 / 全部で何枚」を伝えるため。 */
  total: number;
  slide: ReactNode;
  step: (delta: number) => void;
  /** 一覧から戻ったときにフォーカスを移すための ref（DeckViewer が持つ）。 */
  stageRef?: Ref<HTMLDivElement> | undefined;
}

export const SlideStage = ({
  index,
  total,
  slide,
  step,
  stageRef,
}: SlideStageProps) => {
  const [scale, setScale] = useState(0);

  /**
   * 枠が入る倍率を測る。ref コールバックにしているのは、一覧に切り替えると
   * `viewport` が作り直されるため。effect で 1 度だけ observe すると、外れた
   * 古い要素を測り続けて倍率が 0 のままになる。
   */
  const observeViewport = useCallback((node: HTMLElement | null) => {
    const observer = new ResizeObserver((entries) => {
      const [entry] = entries;

      if (entry === undefined) {
        return;
      }

      const { width, height } = entry.contentRect;
      setScale(Math.min(width / SLIDE_SIZE.width, height / SLIDE_SIZE.height));
    });

    if (node !== null) {
      observer.observe(node);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className={styles.viewport} ref={observeViewport}>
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
          stageRef={stageRef}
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
          <Button
            aria-disabled={index <= 0}
            aria-label="前へ"
            className={cx(styles.side, styles.sideStart)}
            onPress={() => {
              if (index > 0) {
                step(-1);
              }
            }}
            ref={titleOf("前へ")}
          >
            <ArrowLeft aria-hidden="true" size={20} />
          </Button>
          <Button
            aria-disabled={index >= total - 1}
            aria-label="次へ"
            className={cx(styles.side, styles.sideEnd)}
            onPress={() => {
              if (index < total - 1) {
                step(1);
              }
            }}
            ref={titleOf("次へ")}
          >
            <ArrowRight aria-hidden="true" size={20} />
          </Button>
        </>
      )}
    </div>
  );
};
