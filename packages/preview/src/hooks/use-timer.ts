import { useEffect, useRef, useState } from "react";

const TICK_MS = 1000;

/**
 * 経過時間のタイマー。発表の間ずっと動かすものなので、スライドを動かしても止まらない
 * 場所（ツールバー）が持つ。
 *
 * 1 秒ごとに加算するのではなく、開始時刻からの差で出す（タブが裏に回ってもずれない）。
 */
export const useTimer = () => {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  /** 再開したときに足し戻す、ここまでの経過（ms）。 */
  const base = useRef(0);
  const startedAt = useRef(0);

  useEffect(() => {
    const id = setInterval(() => {
      if (running) {
        setElapsed(base.current + (Date.now() - startedAt.current));
      }
    }, TICK_MS);

    return () => {
      clearInterval(id);
    };
  }, [running]);

  const toggle = () => {
    if (running) {
      base.current += Date.now() - startedAt.current;
      setElapsed(base.current);
      setRunning(false);

      return;
    }

    startedAt.current = Date.now();
    setRunning(true);
  };

  const reset = () => {
    base.current = 0;
    setElapsed(0);
    setRunning(false);
  };

  return { elapsed, reset, running, toggle };
};

/** `mm:ss`。時間は 2 桁で頭打ちにしない（1 時間を超えても分を足す）。 */
export const formatElapsed = (ms: number) => {
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};
