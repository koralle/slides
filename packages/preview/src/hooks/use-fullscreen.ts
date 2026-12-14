import { useEventListener } from "@yamada-ui/react";
import { useState } from "react";

const toggleFullscreen = () => {
  const request =
    document.fullscreenElement === null
      ? document.documentElement.requestFullscreen()
      : document.exitFullscreen();

  request.catch(() => {
    // 断られた場合は fullscreenchange が来ないだけで、表示は今のまま。
  });
};

/**
 * 全画面の状態と切り替え。Esc や OS の操作でも終わるので、`fullscreenchange` を
 * 購読して状態は API 側から取る（自前で持たない）。
 */
export const useFullscreen = () => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  // `target` は getter で渡す（`document` を render 中に読まない）。
  useEventListener(
    () => document,
    "fullscreenchange",
    () => {
      setIsFullscreen(document.fullscreenElement !== null);
    }
  );

  return { isFullscreen, toggleFullscreen };
};
