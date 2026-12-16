import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export const oxfmtConfig = defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...(ultracite.ignorePatterns ?? []),
    // skills CLI が skills-lock.json から配置するスキル（生成物）
    "**/.agents/skills/**",
    // エージェントの実行時状態。リポジトリの整形対象ではない
    "**/.pi/**",
  ],
});
