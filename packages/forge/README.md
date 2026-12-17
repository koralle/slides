# @slides/forge

ワークスペース全体のツールチェイン設定を置く場所。設定の意図はここに書き、設定ファイル自体はコメントを持たない（strict な JSON パーサに通すため）。

| 設定 | 入口 | 使う側 |
| --- | --- | --- |
| tsconfig | `@slides/forge/tsconfig/base.json` | 各パッケージの `tsconfig.json` が `extends` |
| tsconfig (React/JSX) | `@slides/forge/tsconfig/react.json` | JSX を書くパッケージが `extends` |
| Oxlint | `@slides/forge/oxlint` の `oxlintConfig` | ルートの `vite.config.ts` の `lint` |
| Oxfmt | `@slides/forge/oxfmt` の `oxfmtConfig` | ルートの `vite.config.ts` の `fmt` |

`@slides/forge` は使うパッケージの `devDependencies` に `workspace:*` で入れる。pnpm は依存していないパッケージを見せないので、入れ忘れると extends も import も解決できない。

## tsconfig/base.json

`@tsconfig/strictest` を土台にする。strictest が有効にするもの:

- `strict` / `noUncheckedIndexedAccess` / `exactOptionalPropertyTypes`
- `noImplicitReturns` / `noImplicitOverride` / `noFallthroughCasesInSwitch`
- `noPropertyAccessFromIndexSignature` / `noUnusedLocals` / `noUnusedParameters`
- `isolatedModules` / `skipLibCheck` / `esModuleInterop`

strictest に無いものとして、次を足している。

| オプション | 理由 |
| --- | --- |
| `target` = `es2024` / `lib` = `es2024` + `esnext.temporal` | 実行環境は Node 26。Cloudflare Workers に合わせる必要がないので最新の lib を使い、Temporal API の型も入れる |
| `module` = `preserve` / `moduleResolution` = `bundler` | ソースはバンドラが消費し、`noEmit` で型だけ見る。`NodeNext` の拡張子必須ルールを持ち込まない |
| `moduleDetection` = `force` | 拡張子の無いファイルもモジュール扱いにして、グローバル汚染を防ぐ |
| `resolveJsonModule` | 発表資料のメタデータを JSON で持つ想定（strictest には入っていない） |
| `verbatimModuleSyntax` | 型だけの import を `import type` で強制する。`isolatedModules` と併せて、バンドラが import を消す前提のコードを型で禁止する |
| `noEmit` | 型チェック専用。ビルドは各パッケージのバンドラが持つ |

TypeScript 7 は `moduleResolution: node10` 自体を廃止しており（`TS5108: Option 'moduleResolution=node10' has been removed`）、落ちる先が無い。

ただし**各 tsconfig は `module` / `moduleResolution`（JSX を書くパッケージは `jsx`）を自分でも書いている**。エディタの TS サーバーは、symlink 越しの workspace パッケージ（`node_modules/@slides/forge`）の `exports` を辿って `extends` を読む段で解決に失敗し、既定（node10 相当）に落ちる。すると次の 2 つが起きる。

- `exports` しか持たないパッケージの入口（`@slides/forge/oxfmt`）が「解決できない」と報告される
- `extends` 経由でしか `jsx` を持たない `.tsx` が「`--jsx` を指定しろ」と報告される（`deck` / `preview`）

この重複は turf-notes と同じ回避策で、型検査（`vp check`）は `extends` だけで通る（重複が無くても成功する）。消すとエディタだけが壊れる。`jsxImportSource: "react"` を書いているのは knip がこの値を見て `react` を依存として数えるため。

## tsconfig/react.json

`base.json` に JSX 用の設定を足す。

| オプション | 理由 |
| --- | --- |
| `jsx` = `react-jsx` / `jsxImportSource` = `react` | 自動ランタイム。`jsxImportSource` は省略しても変換結果は同じだが、**knip がこの値を見て `react` を依存として数える**ので明示する（無いと `react` / `@types/react` が未使用と報告される） |
| `lib` に `dom`（と `esnext.temporal`） | `@types/react` が DOM の型を参照するため。`base.json` の `esnext.temporal` は `lib` の上書きで消えないよう残す |

`tsx` は cwd の tsconfig を読むが、その `include` の外にあるファイルには `compilerOptions` を渡さない。デッキ（cwd）から別パッケージの `.tsx` を `exports` 経由で読むと classic 変換に落ちて `React is not defined` になるので、共有パッケージの JSX はファイル先頭の `// @jsxRuntime automatic` で自動ランタイムを固定する（`packages/deck` がその例）。

## `types` は自動で入らない

型検査（Vite+ 同梱の tsrs）は `node_modules/@types` を自動では読まない。Node の API を使うパッケージは `@types/node` を入れたうえで `"types": ["node"]` を明示する（`slides/*` の `src/pdf.tsx` が該当）。

## 型チェック

型チェッカは Vite+ が同梱する `tsrs`（TypeScript 7 の Rust 移植）。`pnpm typecheck` は `vp run -r typecheck` で、
各パッケージの `typecheck`（`vp check --no-fmt --no-lint`）が自分の tsconfig を見て型だけを検査する。

このパッケージ自身は `src/*.ts` を持つので `tsconfig.json` と `"typecheck": "vp check --no-fmt --no-lint"` を置いている。 TypeScript のソースを持たないパッケージに同じスクリプトを置くと、tsconfig が無いぶん**偽の成功**になる。ソースを足すときに両方足すこと。

## Oxlint

`ultracite/oxlint/core` を `extends` するだけの薄い層で、`ignorePatterns` を必ず持つ。
ルートの `vite.config.ts` がこの設定を `lint` に広げ、`vp check` / `vp lint` が使う。

Oxlint は `extends` した設定の `ignorePatterns` を継承しないので、 forge 側で持つ。
共通の ignore は `.agents/skills/`（`skills` CLI が `skills-lock.json` から配置する生成物）。このリポジトリのソースではない。

**パッケージごとの設定ファイル（`packages/*/oxlint.config.ts`）は置かない。** Vite+ はネストした設定を無効にし、 `vp check` はワークスペースルートの `lint` を使うため、置いても効かない。パッケージの差分はルートの `vite.config.ts` の `lint.overrides` に `files` 付きで書く:

```ts
// vite.config.ts
overrides: [
  { files: ["packages/deck/**"], rules: { "react-doctor/no-inline-exhaustive-style": "off" } },
],
```

`ultracite` のプリセットを増やすときは、このパッケージ（`dependencies`）に `ultracite` を入れる（pnpm は依存していないパッケージを見せない）。

`core` に含まれない `react` / `playwright` / `vitest` / `landmines` / `anti-slop` と、`js-plugins`（`github` / `react-doctor` のみ）も forge で `extends` している。`react` は JSX のファイル、`playwright` と `vitest` は `**/*.{test,spec}.*` にしか効かないので、パッケージごとに分ける必要が無い。

| プリセット | 補足 |
| --- | --- |
| `js-plugins` | `selectJsPlugins(["react-doctor"])` で 1 つだけ使う（`github` は `eslint` 9 を peer に引き込むので入れない。`sonarjs` / `jsdoc` / `tsdoc` は依存を増やす割に効かない）。`jsPlugins` は knip が root でしか読まないので forge で宣言し、knip 側は `ignoreDependencies` で除外する |
| `landmines` | **`@interfere/landmines` は 0.1.1 に固定**。Ultracite 8.3.2 のプリセットは 0.1.x の `./structure` 等の subpath を前提にしており、0.4.0 では廃止されている。Ultracite が対応したら上げる。`landmines-style/no-comments` だけは無効（このリポジトリは why をコメントに残す方針） |
| `vitest` | E2E は Playwright だが、テストファイルを `*.test.ts` に揃えると Playwright の既定の `testMatch` でも拾えるので、vitest / landmines の命名規則と衝突しない |

**`pnpm check` は `vp check` ひとつ。** 整形（Oxfmt）・lint（JS プラグイン込み）・型検査をこの 1 コマンドが回す。
設定はルートの `vite.config.ts` にしか無いので、`--config` の付け忘れで差分が効かないという事故は起きない。

Ultracite が同梱する他のプリセットは、このリポジトリでは使っていないので入れていない。

| プリセット | 入れない理由 |
| --- | --- |
| `gdp` | `@gdp-ts/core` を使うコードベースが前提 |
| `next` / `astro` / `remix` / `svelte` / `vue` / `angular` / `solid` / `qwik` / `nestjs` / `react-native` / `cypress` / `jest` / `storybook` / `tanstack` / `drizzle` / `shadcn` | そのフレームワーク・道具を使っていない（`tanstack` は TanStack Query / Router / Start 向けで、Hotkeys は対象外） |

## Oxfmt

`ultracite/oxfmt` に、このリポジトリ固有の ignore（`.agents/skills/` / `.pi/`）を足す。`.pi/` はエージェントの実行時状態で、整形対象ではない。

`skills-lock.json` はルートの `vite.config.ts`（`fmt.ignorePatterns`）で ignore している（`skills` CLI が生成するので手で整形しない）。

## knip

knip の設定はリポジトリ固有（workspaces の entry や ignoreDependencies）なので forge ではなくルートの `knip.config.ts` に置く。`typescript: true` を明示しているのは、knip の TypeScript プラグインが `typescript` 依存の有無で有効になる一方、このリポジトリは `typescript` を依存に持たない（型検査は Vite+ 同梱の `tsrs`）ため自動では有効にならないから。
