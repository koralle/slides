import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Button,
  HStack,
  IconButton,
  Kbd,
  Text,
  VisuallyHidden,
} from "@yamada-ui/react";
import { useRef } from "react";

import { css, cx } from "../../styled-system/css";
import { stepAndKeepFocus } from "../hooks/use-slide-navigation";
import type { Mode } from "../hooks/use-slide-navigation";
import { Timer } from "./timer";

const styles = {
  bar: css({
    alignItems: "center",
    backgroundColor: "surface",
    borderBlockEndColor: "border",
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: "1px",
    display: "flex",
    flexWrap: "wrap",
    gap: "8px 16px",
    padding: "8px 16px",
  }),
  title: css({
    fontWeight: 600,
    margin: 0,
    overflowWrap: "anywhere",
  }),
  group: css({
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  }),
  groupEnd: css({
    marginInlineStart: "auto",
  }),
  counter: css({
    fontVariantNumeric: "tabular-nums",
    margin: 0,
    minWidth: "5ch",
    textAlign: "center",
  }),
};

/**
 * 押されている状態の色。Yamada UI の `active` は不透明度しか変えないので、枠と文字の
 * 色は viewer の配色（Panda のトークン）から取る。
 */
const pressed = (isPressed: boolean) =>
  isPressed
    ? { borderColor: "var(--colors-accent)", color: "var(--colors-accent)" }
    : {};

export interface ViewerToolbarProps {
  title?: string | undefined;
  index: number;
  total: number;
  mode: Mode;
  isFullscreen: boolean;
  step: (delta: number) => void;
  toggleMode: () => void;
  toggleFullscreen: () => void;
}

export const ViewerToolbar = ({
  title,
  index,
  total,
  mode,
  isFullscreen,
  step,
  toggleMode,
  toggleFullscreen,
}: ViewerToolbarProps) => {
  const label = title === undefined || title === "" ? "無題のデッキ" : title;
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  return (
    <HStack as="header" className={styles.bar}>
      <Text className={styles.title}>{label}</Text>
      {total === 0 ? null : (
        <HStack className={styles.group}>
          <IconButton
            aria-label="前のスライド"
            className="viewer-control"
            disabled={index <= 0}
            icon={<ArrowLeftIcon />}
            onClick={() => {
              stepAndKeepFocus(step, -1, index, total, prevRef, nextRef);
            }}
            ref={prevRef}
            size="sm"
            variant="outline"
          />
          <Text
            aria-atomic="true"
            aria-live="polite"
            className={styles.counter}
          >
            <VisuallyHidden>{"スライド "}</VisuallyHidden>
            {index + 1} / {total}
          </Text>
          <IconButton
            aria-label="次のスライド"
            className="viewer-control"
            disabled={index >= total - 1}
            icon={<ArrowRightIcon />}
            onClick={() => {
              stepAndKeepFocus(step, 1, index, total, prevRef, nextRef);
            }}
            ref={nextRef}
            size="sm"
            variant="outline"
          />
        </HStack>
      )}
      <HStack className={cx(styles.group, styles.groupEnd)}>
        <Timer />
        <Button
          active={mode === "grid"}
          aria-pressed={mode === "grid"}
          className="viewer-control"
          onClick={toggleMode}
          size="sm"
          variant="outline"
          {...pressed(mode === "grid")}
        >
          一覧
          <Kbd aria-hidden="true" ms="1" variant="outline">
            O
          </Kbd>
        </Button>
        <Button
          active={isFullscreen}
          aria-pressed={isFullscreen}
          className="viewer-control"
          onClick={toggleFullscreen}
          size="sm"
          variant="outline"
          {...pressed(isFullscreen)}
        >
          全画面
          <Kbd aria-hidden="true" ms="1" variant="outline">
            F
          </Kbd>
        </Button>
      </HStack>
    </HStack>
  );
};
