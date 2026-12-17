import { useAtomValue, useSetAtom } from "jotai";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Button } from "react-aria-components";

import { css } from "../../styled-system/css";
import {
  elapsedAtom,
  formatElapsed,
  resetAtom,
  runningAtom,
  tickAtom,
  toggleAtom,
} from "../atoms/timer";
import { controlStyles, titleOf } from "./control-styles";

const styles = {
  group: css({
    alignItems: "center",
    display: "flex",
    gap: "8px",
  }),
  clock: css({
    fontVariantNumeric: "tabular-nums",
    margin: 0,
    minWidth: "5ch",
    textAlign: "center",
  }),
};

/**
 * 発表用の経過時間。`role="timer"` は既定で `aria-live="off"` なので、1 秒ごとに
 * 読み上げが割り込むことはない（必要なときに値を読みに行ける）。
 *
 * 状態は `atoms/timer.ts` が持つ。ツールバーはスライドを動かしても作り直されない
 * ので、一覧に切り替えても計測は続く。
 */
export const Timer = () => {
  const elapsed = useAtomValue(elapsedAtom);
  const running = useAtomValue(runningAtom);
  const toggle = useSetAtom(toggleAtom);
  const reset = useSetAtom(resetAtom);
  const tick = useSetAtom(tickAtom);

  // 状態は時刻だけなので、進めるのは表示の側（`mm:ss` なら 1 秒刻みで足りる）。
  useEffect(() => {
    const id = running ? setInterval(tick, 1000) : undefined;

    return () => {
      clearInterval(id);
    };
  }, [running, tick]);

  const isResetDisabled = elapsed === 0 && !running;

  return (
    <div className={styles.group}>
      <p className={styles.clock} role="timer">
        <span className={controlStyles.visuallyHidden}>{"経過時間 "}</span>
        {formatElapsed(elapsed)}
      </p>
      <Button
        aria-label={running ? "タイマーを一時停止" : "タイマーを開始"}
        className={controlStyles.button}
        onPress={toggle}
        ref={titleOf(running ? "タイマーを一時停止" : "タイマーを開始")}
      >
        {running ? (
          <Pause aria-hidden="true" size={16} />
        ) : (
          <Play aria-hidden="true" size={16} />
        )}
      </Button>
      {/* disabled にすると押した瞬間にフォーカスが body へ落ちるので、aria-disabled で
          フォーカスを残す（ツールバーガイドの推奨）。押下時は何もしない。 */}
      <Button
        aria-disabled={isResetDisabled}
        aria-label="タイマーをリセット"
        className={controlStyles.button}
        onPress={() => {
          if (!isResetDisabled) {
            reset();
          }
        }}
        ref={titleOf("タイマーをリセット")}
      >
        <RotateCcw aria-hidden="true" size={16} />
      </Button>
    </div>
  );
};
