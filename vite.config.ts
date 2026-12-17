import { oxfmtConfig } from "@slides/forge/oxfmt";
import { oxlintConfig } from "@slides/forge/oxlint";
import { defineConfig } from "vite-plus";

export default defineConfig({
  fmt: oxfmtConfig,
  lint: {
    ...oxlintConfig,
    // 型情報を使う規則と型検査を有効にする。`vp check` が整形・lint・型検査をまとめて回る。
    options: { typeAware: true, typeCheck: true },
    rules: {
      ...oxlintConfig.rules,
      // vite / vitest の import が戻ってきたら気づけるようにする（vp migrate の書き換え対象）。
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    jsPlugins: [
      ...(oxlintConfig.jsPlugins ?? []),
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
    ],
    // Vite+ はネストした設定を無効にするので、パッケージごとの差分はここに置く。
    overrides: [
      {
        files: ["packages/deck/**", "packages/template/**", "slides/**"],
        rules: {
          // index.tsx は部品と定数をまとめて出すバレルで、slides.tsx はスライドの
          // 配列を出すデータモジュール。どちらも Fast Refresh の対象ではない。
          "react-doctor/only-export-components": "off",
        },
      },
      {
        files: ["packages/deck/src/index.tsx"],
        rules: {
          // このファイルはデッキの公開 API をまとめて出す唯一の入口。`@tanstack/react-table`
          // を引いたぶん、推移的に読むモジュール数が既定の 100 を超える（バレルを増やした
          // わけではない）。入口を分割すると slides.tsx の import 元が増えるだけ。
          "oxc/no-barrel-file": ["error", { threshold: 200 }],
        },
      },
      {
        files: ["packages/preview/**"],
        rules: {
          // ResizeObserver は ref コールバックが返す cleanup で disconnect している
          // （React 19 の ref コールバックは cleanup を返せる）ので、この規則は当たらない。
          "react-doctor/effect-needs-cleanup": "off",
        },
      },
    ],
  },
  run: {
    // turbo と同じように、同じ入力なら 2 回目をスキップする。Vite Task の既定は
    // 「vite.config.ts のタスクだけキャッシュ」なので、package.json のスクリプトにも
    // 効かせる。常駐するもの（preview）とブラウザを使うもの（test:e2e）は、呼ぶ側で
    // `--no-cache` を付けて外す。
    cache: { scripts: true },
  },
});
