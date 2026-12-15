import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef } from "react";
import { Button, ToggleButton } from "react-aria-components";

import { css, cx } from "../../styled-system/css";
import { stepAndKeepFocus } from "../hooks/use-slide-navigation";
import type { Mode } from "../hooks/use-slide-navigation";
import { buttonStyles, controlStyles } from "./control-styles";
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
    <header className={styles.bar}>
      <p className={styles.title}>{label}</p>
      {total === 0 ? null : (
        <div className={styles.group}>
          <Button
            aria-label="前のスライド"
            className={buttonStyles()}
            isDisabled={index <= 0}
            onPress={() => {
              stepAndKeepFocus(step, -1, index, total, prevRef, nextRef);
            }}
            ref={prevRef}
          >
            <ArrowLeft aria-hidden="true" size={16} />
          </Button>
          <p aria-atomic="true" aria-live="polite" className={styles.counter}>
            <span className={controlStyles.visuallyHidden}>{"スライド "}</span>
            {index + 1} / {total}
          </p>
          <Button
            aria-label="次のスライド"
            className={buttonStyles()}
            isDisabled={index >= total - 1}
            onPress={() => {
              stepAndKeepFocus(step, 1, index, total, prevRef, nextRef);
            }}
            ref={nextRef}
          >
            <ArrowRight aria-hidden="true" size={16} />
          </Button>
        </div>
      )}
      <div className={cx(styles.group, styles.groupEnd)}>
        <Timer />
        <ToggleButton
          className={buttonStyles(mode === "grid")}
          isSelected={mode === "grid"}
          onChange={toggleMode}
        >
          一覧
          <span aria-hidden="true" className={controlStyles.hint}>
            O
          </span>
        </ToggleButton>
        <ToggleButton
          className={buttonStyles(isFullscreen)}
          isSelected={isFullscreen}
          onChange={toggleFullscreen}
        >
          全画面
          <span aria-hidden="true" className={controlStyles.hint}>
            F
          </span>
        </ToggleButton>
      </div>
    </header>
  );
};
