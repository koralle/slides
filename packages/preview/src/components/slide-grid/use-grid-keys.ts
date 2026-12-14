import { useCallback, useRef } from "react";
import type { KeyboardEvent, RefObject } from "react";

const TYPEAHEAD_TIMEOUT_MS = 500;

/** 1 行に並ぶ枚数。矢印キーの上下移動に使う（列は CSS が決める）。 */
const columnCount = (grid: HTMLElement) => {
  const [first] = [...grid.children];

  if (!(first instanceof HTMLElement)) {
    return 1;
  }

  const top = first.offsetTop;
  let count = 0;

  for (const row of grid.children) {
    if (!(row instanceof HTMLElement) || row.offsetTop !== top) {
      break;
    }

    count += 1;
  }

  return Math.max(count, 1);
};

interface GridKeysOptions {
  total: number;
  /** 表示中のスライド。フォーカスが一覧の外にあるときの起点でもある。 */
  index: number;
  listRef: RefObject<HTMLDivElement | null>;
}

/**
 * 一覧のキーボード。矢印の 2 次元移動、`Home` / `End`、数字キーの先頭一致を持つ。
 *
 * 動かす先は `document.activeElement` の `data-key` から読む。フォーカスと状態を
 * 別に持たないので、ずれない（`tabIndex` が 0 なのは表示中の行だけ）。
 * `Enter` / `Space`（開く）は行が受ける。
 */
export const useGridKeys = ({ total, index, listRef }: GridKeysOptions) => {
  /** 数字キーの桁。時刻を持つので、後片付けの effect が要らない。 */
  const typedRef = useRef({ at: 0, text: "" });

  const rowAt = useCallback(
    (target: number) => {
      const row = listRef.current?.children[target];

      return row instanceof HTMLElement ? row : undefined;
    },
    [listRef]
  );

  const focusRow = useCallback(
    (target: number) => {
      rowAt(target)?.focus();
    },
    [rowAt]
  );

  const currentRow = () => {
    const active = document.activeElement;

    const key =
      active instanceof HTMLElement ? active.dataset["key"] : undefined;

    return key === undefined ? index : Number(key);
  };

  /** 数字キーで先頭一致の枚数へ。`gg` と同じく、続けて押すと桁を足す。 */
  const typeahead = (key: string) => {
    let target: number | undefined;

    if (/^[0-9]$/u.test(key)) {
      const now = Date.now();
      const previous = typedRef.current;

      const text =
        now - previous.at < TYPEAHEAD_TIMEOUT_MS ? previous.text + key : key;

      typedRef.current = { at: now, text };

      for (let slideIndex = 0; slideIndex < total; slideIndex += 1) {
        if (String(slideIndex + 1).startsWith(text)) {
          target = slideIndex;

          break;
        }
      }
    }

    return target;
  };

  /**
   * 一覧のキーを扱う。`preventDefault` は window のハンドラ（`useKeyboardShortcuts`）
   * に「もう扱った」と伝えるために付ける（スライドまで動かさない）。
   */
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const grid = listRef.current;

    if (grid === null) {
      return;
    }

    const focused = currentRow();
    const columns = columnCount(grid);
    let target: number | undefined;

    switch (event.key) {
      case "ArrowLeft": {
        target = focused - 1;
        break;
      }

      case "ArrowRight": {
        target = focused + 1;
        break;
      }

      case "ArrowUp": {
        target = focused - columns;
        break;
      }

      case "ArrowDown": {
        target = focused + columns;
        break;
      }

      case "Home": {
        target = 0;
        break;
      }

      case "End": {
        target = total - 1;
        break;
      }

      default: {
        target = typeahead(event.key);
      }
    }

    if (target === undefined) {
      return;
    }

    event.preventDefault();
    focusRow(Math.min(Math.max(target, 0), total - 1));
  };

  return { focusRow, onKeyDown };
};
