import type { ReactNode } from "react";

import { css } from "../../../styled-system/css";

export interface CenterLayoutProps {
  children?: ReactNode;
}

/**
 * 子が自分で `fontSize` を持てばそのインラインスタイルが継承値に勝つので、
 * 小さくしたければ子側で指定する。`width: 100%` は flex の交差軸 stretch に
 * 頼らず中央揃えの基準幅を確定させるため(takumi が stretch を実装しているとは限らない)。
 */
const center = css({
  textAlign: "center",
  textStyle: "slideCenter",
  width: "100%",
});

export const CenterLayout = ({ children }: CenterLayoutProps) => (
  <div className={center}>{children}</div>
);
