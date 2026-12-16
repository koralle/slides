import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button, ToggleButton } from "react-aria-components";

import { css, cx } from "../../styled-system/css";
import type { Mode } from "../hooks/use-slide-navigation";
import { controlStyles, titleOf } from "./control-styles";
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

  return (
    <header className={styles.bar}>
      <p className={styles.title}>{label}</p>
      {total === 0 ? null : (
        <div className={styles.group}>
          <Button
            aria-disabled={index <= 0}
            aria-label="前のスライド"
            className={controlStyles.button}
            onPress={() => {
              if (index > 0) {
                step(-1);
              }
            }}
            ref={titleOf("前のスライド")}
          >
            <ArrowLeft aria-hidden="true" size={16} />
          </Button>
          <p aria-atomic="true" aria-live="polite" className={styles.counter}>
            <span className={controlStyles.visuallyHidden}>{"スライド "}</span>
            {index + 1} / {total}
          </p>
          <Button
            aria-disabled={index >= total - 1}
            aria-label="次のスライド"
            className={controlStyles.button}
            onPress={() => {
              if (index < total - 1) {
                step(1);
              }
            }}
            ref={titleOf("次のスライド")}
          >
            <ArrowRight aria-hidden="true" size={16} />
          </Button>
        </div>
      )}
      <div className={cx(styles.group, styles.groupEnd)}>
        <Timer />
        <ToggleButton
          className={controlStyles.button}
          isSelected={mode === "grid"}
          onChange={toggleMode}
        >
          一覧
          <span aria-hidden="true" className={controlStyles.hint}>
            O
          </span>
        </ToggleButton>
        <ToggleButton
          className={controlStyles.button}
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
