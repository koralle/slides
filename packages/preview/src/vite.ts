import { existsSync } from "node:fs";
import path from "node:path";

import { pandacss } from "@pandacss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * 設定を各デッキに書き写さないための入口。root をデッキ側の `preview/` に固定する
 * ので、どの cwd から起動しても同じ結果になる。
 */
export const deckPreviewConfig = (deckRoot: string) => {
  const previewRoot = path.join(import.meta.dirname, "..");
  // スライドの部品（`@slides/deck`）も Panda でスタイルを持つので、その設定で CSS を
  // 生成させる（`styled-system` と `panda.config.ts` はパッケージ側にある）。
  const deckPackageRoot = path.join(previewRoot, "..", "deck");
  const pandaRoots = [previewRoot, deckPackageRoot];

  if (existsSync(path.join(deckRoot, "panda.config.ts"))) {
    pandaRoots.push(deckRoot);
  }

  return defineConfig({
    root: path.join(deckRoot, "preview"),
    // Panda は react より前に置く（styled-system の生成と CSS の注入を受け持つ）。
    // `transform: true` で静的な `css()` 呼び出しをビルド時にクラス文字列へ置き換え、
    // ランタイムを同梱しない。
    //
    // `cwd` を明示する（既定は Vite の root で、デッキ側の `preview/` になる）。
    // `panda.config.ts` と `styled-system` をそこから探すので、ここを間違えると
    // CSS が 1 行も出ないままクラス名だけが付く。viewer の分とデッキの分は
    // それぞれ別の設定を読む（デッキが `panda.config.ts` を持たなければ inline
    // style だけで書かれたデッキとみなす）。
    plugins: [
      ...pandaRoots.map((cwd) => pandacss({ cwd, transform: true })),
      react(),
    ],
    resolve: {
      // デッキとこのパッケージの両方が react を宣言しているので、解決先を
      // デッキ側の 1 つに寄せる。2 つ読むとスライド内の hooks が壊れる。
      dedupe: ["react", "react-dom"],
    },
  });
};
