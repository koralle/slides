import type { KnipConfig } from "knip";

const config: KnipConfig = {
  tags: ["-lintignore"],
  // knip の TypeScript プラグインは `typescript` 依存を見つけると有効になるが、
  // このリポジトリは `typescript` を依存に持たない（型検査は Vite+ 同梱の tsrs）。
  // tsconfig の extends / include を未使用依存として誤検出しないよう、明示的に有効化する。
  typescript: true,
  workspaces: {
    ".": {
      // エージェントが `pnpm exec intent` で使う CLI。コードからは import しない。
      // `skills` は package.json のスクリプト（bin）から使うので knip が追える。
      // chrome-devtools-mcp もエージェントが MCP サーバーとして起動するだけで、コードからは import しない。
      // @pandacss/mcp（Panda のトークンを引く MCP）も同じ理由。
      ignoreDependencies: [
        // packages/template（workspace 外）の pnpm new スクリプトが使う。
        "@inquirer/prompts",
        "@pandacss/mcp",
        "@tanstack/intent",
        "chrome-devtools-mcp",
        // エディタ（Zed）が LSP として起動するだけで、コードからは import しない。
        "tsrs",
      ],
    },
    "packages/forge": {
      // Oxlint の jsPlugins は specifier 文字列で読み、knip はこの 1 段を追えない。
      ignoreDependencies: [
        "@interfere/landmines",
        "oxlint-plugin-react-doctor",
      ],
    },
    // kiso.css は viewer.css の @import からしか参照しない。CSS の import は
    // knip の依存解決に乗らないので、未使用依存として挙がるのを避ける。
    // E2E のフィクスチャは playwright.config.ts の webServer からしか参照されない
    // 文字列パスなので、入口として明示する（`vp dev` は knip の vite プラグインが追わない）。
    "packages/preview": {
      ignoreDependencies: ["kiso.css"],
      entry: ["e2e/fixture/vite.config.ts", "e2e/fixture/preview/main.tsx"],
    },
    // `"pdf": "deck-pdf src/pdf.tsx"` のエントリは knip が追えない（deck-pdf は
    // 未知の bin）。PDF の入口として明示する。
    //
    // Panda のプリセットは `@slides/theme` が `require.resolve` で実パスにして `presets`
    // に渡す。knip はこの 1 段を追えず、`panda.config.ts` を持つパッケージの
    // 「未リストの依存」として挙げるので、設定を持つパッケージで無視する。
    "slides/*": {
      entry: ["src/pdf.tsx"],
      ignoreDependencies: ["@pandacss/preset-base", "@pandacss/preset-panda"],
    },
    "packages/deck": {
      ignoreDependencies: ["@pandacss/preset-base", "@pandacss/preset-panda"],
    },
  },
  rules: {
    exports: "warn",
    types: "warn",
    nsExports: "warn",
    nsTypes: "warn",
    enumMembers: "warn",
    namespaceMembers: "warn",
    duplicates: "warn",
    catalog: "warn",
  },
};

export default config;
