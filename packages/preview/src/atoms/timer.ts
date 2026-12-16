import { atom } from "jotai";

/**
 * タイマーの状態遷移はここに閉じる。`Timer` は値を読んで、`setInterval` で
 * `tickAtom` を叩くだけ（数えるのは表示の都合で、状態は時刻だけを持つ）。
 *
 * ストアは既定の 1 つを共有する。1 ページに 1 ビューアという前提なので、
 * 複数の `DeckViewer` を並べるなら `Provider` で分ける。
 */

/** 走っている間の開始時刻（epoch ms）。止まっているときは `null`。 */
const startedAtAtom = atom<number | null>(null);

/** ここまでに溜めた経過（ms）。一時停止でここへ足し込む。 */
const baseAtom = atom(0);

/** 1 秒ごとの現在時刻。経過時間を数え直すきっかけで、値そのものは出さない。 */
const nowAtom = atom(0);

/**
 * 経過時間（ms）。1 秒ごとに加算するのではなく開始時刻との差で出す
 * （タブが裏に回ってもずれない）。
 */
export const elapsedAtom = atom((get) => {
  const startedAt = get(startedAtAtom);
  const base = get(baseAtom);

  return startedAt === null ? base : base + (get(nowAtom) - startedAt);
});

export const runningAtom = atom((get) => get(startedAtAtom) !== null);

/** 時計を進める。`setInterval` から 1 秒ごとに呼ぶ。 */
export const tickAtom = atom(null, (_get, set) => {
  set(nowAtom, Date.now());
});

/** 開始 / 一時停止。再開は溜めた経過に足し戻す。 */
export const toggleAtom = atom(null, (get, set) => {
  const startedAt = get(startedAtAtom);

  if (startedAt === null) {
    const now = Date.now();

    set(startedAtAtom, now);
    // 次の tick まで「開始時刻より前の now」で負にならないように、両方そろえる。
    set(nowAtom, now);

    return;
  }

  set(baseAtom, get(baseAtom) + (Date.now() - startedAt));
  set(startedAtAtom, null);
});

export const resetAtom = atom(null, (_get, set) => {
  set(startedAtAtom, null);
  set(baseAtom, 0);
  set(nowAtom, 0);
});

/** `mm:ss`。時間は 2 桁で頭打ちにしない（1 時間を超えても分を足す）。 */
export const formatElapsed = (ms: number) => {
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};
