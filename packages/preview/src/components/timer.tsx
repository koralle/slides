import {
  HStack,
  IconButton,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  Text,
  VisuallyHidden,
} from "@yamada-ui/react";
import { useAtomValue, useSetAtom } from "jotai";
import { useEffect } from "react";

import { css } from "../../styled-system/css";
import {
  elapsedAtom,
  formatElapsed,
  resetAtom,
  runningAtom,
  tickAtom,
  toggleAtom,
} from "../atoms/timer";

const styles = {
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

  return (
    <HStack gap="8px">
      <Text className={styles.clock} role="timer">
        <VisuallyHidden>{"経過時間 "}</VisuallyHidden>
        {formatElapsed(elapsed)}
      </Text>
      <IconButton
        aria-label={running ? "タイマーを一時停止" : "タイマーを開始"}
        className="viewer-control"
        icon={running ? <PauseIcon /> : <PlayIcon />}
        onClick={toggle}
        size="sm"
        variant="outline"
      />
      <IconButton
        aria-label="タイマーをリセット"
        className="viewer-control"
        disabled={elapsed === 0 && !running}
        icon={<RotateCcwIcon />}
        onClick={reset}
        size="sm"
        variant="outline"
      />
    </HStack>
  );
};
