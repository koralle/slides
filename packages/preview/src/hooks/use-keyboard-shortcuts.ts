import { useHotkeys } from "@tanstack/react-hotkeys";
import type { RefObject } from "react";

import type { Mode } from "./use-slide-navigation";

const focusedItemKey = () => {
  const active = document.activeElement;
  const key = active instanceof HTMLElement ? active.dataset["key"] : undefined;

  return key === undefined ? undefined : Number(key);
};

export interface KeyboardShortcutsOptions {
  total: number;
  /** 一覧の矢印・Home/End・Space は GridList が持つので、スライド送りはスライド表示だけで使う。 */
  inGrid: boolean;
  go: (next: number, nextMode?: Mode) => void;
  step: (delta: number) => void;
  toggleMode: () => void;
  toggleFullscreen: () => void;
  /** 一覧の Enter を GridList の中だけに限定する。 */
  gridRef: RefObject<HTMLDivElement | null>;
}

/**
 * キー割り当ては TanStack Hotkeys に任せる。入力欄・ボタン・選択肢が自分で使う
 * キー（`ignoreInputs: 'auto'`）、`GridList` などが `preventDefault()` したキー
 * （`ignoreDefaultPrevented`）、IME やキーボード配列の違いはライブラリが面倒を見る。
 * `gg` はデフォルトの 1 秒以内に 2 回押すシーケンス。
 */
export const useKeyboardShortcuts = ({
  total,
  inGrid,
  go,
  step,
  toggleMode,
  toggleFullscreen,
  gridRef,
}: KeyboardShortcutsOptions) => {
  const slideOnly = { enabled: !inGrid };

  useHotkeys(
    [
      // 大文字は `Shift+` を付ける（ライブラリは文字そのものを大文字小文字を区別せずに
      // そろえるが、修飾キーは完全一致で見る）。
      {
        hotkey: ["G", "G"],
        callback: () => {
          go(0);
        },
      },
      {
        hotkey: "Shift+G",
        callback: () => {
          go(total - 1);
        },
      },
      {
        hotkey: { default: "O", alternates: ["Shift+O"] },
        callback: toggleMode,
      },
      {
        hotkey: { default: "F", alternates: ["Shift+F"] },
        callback: toggleFullscreen,
      },
      {
        hotkey: {
          default: "Space",
          alternates: [
            "Enter",
            "ArrowRight",
            "ArrowDown",
            "PageDown",
            "L",
            "Shift+L",
            "J",
            "Shift+J",
          ],
        },
        callback: () => {
          step(1);
        },
        options: slideOnly,
      },
      {
        hotkey: {
          default: "ArrowLeft",
          alternates: [
            "ArrowUp",
            "PageUp",
            "Backspace",
            "Delete",
            "H",
            "Shift+H",
            "K",
            "Shift+K",
          ],
        },
        callback: () => {
          step(-1);
        },
        options: slideOnly,
      },
      {
        hotkey: "Home",
        callback: () => {
          go(0);
        },
        options: slideOnly,
      },
      {
        hotkey: "End",
        callback: () => {
          go(total - 1);
        },
        options: slideOnly,
      },
      {
        // `GridList` は `role="grid"` を持つので、ドキュメント全体に張ると
        // `ignoreInputs: 'auto'` が Enter を GridList のものとして手放してしまう。
        // 一覧そのものを target にすると GridList の中だけ効き、フォーカスが
        // ツールバーのボタンにあるときはボタンの Enter を邪魔しない。
        // GridList は Enter を onAction に回さないので、フォーカス中の data-key を読んで開く。
        hotkey: "Enter",
        callback: () => {
          const focused = focusedItemKey();

          if (focused !== undefined) {
            go(focused, "slide");
          }
        },
        options: { enabled: inGrid, target: gridRef },
      },
    ],
    { ignoreDefaultPrevented: true }
  );
};
