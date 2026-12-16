import type { OxlintConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import { selectJsPlugins } from "ultracite/oxlint/js-plugins";
import landmines from "ultracite/oxlint/landmines";
import playwright from "ultracite/oxlint/playwright";
import react from "ultracite/oxlint/react";
import vitest from "ultracite/oxlint/vitest";

/**
 * Oxlint は `extends` した設定の `ignorePatterns` を継承しないので、必ずここに含める。
 *
 * パターンは設定ファイルの位置に依存しない glob で定義する。
 */
const ignorePatterns = [
  ...(core.ignorePatterns ?? []),
  // skills CLI が skills-lock.json から配置するスキル（生成物）
  "**/.agents/skills/**",
  // 雛形は複製前で依存を解決できない。中身の検査は `pnpm new` で作った
  // `slides/<name>` 側で行う。
  "**/packages/template/deck/**",
];

/** `github` は eslint 9 を peer に引き込むので使わない。sonarjs / jsdoc / tsdoc も依存を増やす割に効かない。 */
const jsPlugins = selectJsPlugins(["react-doctor"]);

/**
 * リポジトリ共通の lint 設定。root の `vite.config.ts` の `lint` にそのまま広げる。
 *
 * Vite+ はネストした設定（パッケージごとの `oxlint.config.ts`）を無効にするので、
 * パッケージごとの差分は root の `lint.overrides` に置くこと。
 */
export const oxlintConfig: OxlintConfig = {
  extends: [core, react, playwright, vitest, landmines, antiSlop, jsPlugins],
  rules: {
    // このリポジトリは「why をコメントに残す」方針なので、コメント自体を禁じる規則は使わない
    // （landmines 側の `allow` は WARNING:/SAFETY: 接頭辞と公開 API の TSDoc しか許さない）。
    "landmines-style/no-comments": "off",
  },
  // knip は root の `jsPlugins` しか読まないので、ここで宣言しておく。
  jsPlugins: [...(landmines.jsPlugins ?? []), ...(jsPlugins.jsPlugins ?? [])],
  ignorePatterns,
};
