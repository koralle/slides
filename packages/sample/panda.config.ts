import { slidePandaConfig } from "@slides/theme/panda";

/**
 * デッキ側の Panda 設定。`@slides/deck` と同じ関数を通すので、スライドのトークンと
 * 要素の既定は 1 つの設定から出る（クラス名も同じ）。
 *
 * `css()` を使うと、このパッケージの `styled-system/` に CSS が出る。PDF は
 * `renderDeck` が読むのが `@slides/deck` の分だけなので、`src/pdf.tsx` がこの
 * パッケージの CSS も渡している。
 */
export default slidePandaConfig({
  include: ["./src/**/*.ts", "./src/**/*.tsx"],
});
