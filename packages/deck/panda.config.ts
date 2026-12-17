import { slidePandaConfig } from "@slides/theme/panda";

/**
 * スライドの Panda 設定は `@slides/theme` が持つ（デッキのパッケージも同じ関数を通す）。
 * ここはこのパッケージで拾う範囲と出力先だけを決める。
 *
 * `.ts` も対象にする。`components/even-grid.ts` のように JSX を持たないファイルにも
 * `cva()` を置くので、`.tsx` だけだとクラス名だけが出て CSS が生成されない。
 */
export default slidePandaConfig({
  include: ["./src/**/*.ts", "./src/**/*.tsx"],
});
