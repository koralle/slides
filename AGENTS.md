<!-- intent-skills:start -->

## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement. Before editing files for a substantial task:

- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.

<!-- intent-skills:end -->

## リポジトリ同梱のスキル

`intent list` に出るもの（npm 同梱）は上の手順で load する。それ以外は `.agents/skills/<name>/SKILL.md` を直接読む（リポジトリ管理下だが、Pi のスキル索引に入るのは project trust を得たときだけ）。
ブラウザ操作・デバッグは `chrome-devtools`、E2E の失敗調査は `troubleshooting`、アクセシビリティは `a11y-debugging`、性能は `debug-optimize-lcp`、React の作法は `vercel-react-best-practices` を先に読む。

## プロジェクト概要

JSX で書いたスライドを PDF にし、ブラウザでも見られるようにするモノレポ。使い方・コマンド・CI の
運用は [README.md](README.md)、パッケージの設計意図は各 `packages/*/README.md` が正。

## ディレクトリ

- `packages/deck` — スライドの部品と PDF 生成。**本体はブラウザからも読める**ので、ネイティブ依存
  （takumi-pdf）は `@slides/deck/pdf` に隔離する
- `packages/preview` — ブラウザ用ビューアと Vite の設定入口（`deckPreviewConfig`）。E2E もここ
- `packages/theme` — スライドの見た目の値と Panda の設定（`slidePandaConfig`）。 **色・文字サイズ・余白を足すのはここ**。値は `src/theme.ts`、Panda への変換は `src/panda.ts`
- `slides/sample` — サンプルのデッキ。全レイアウトの実例
- `packages/template` — 新しいスライドの雛形。`pnpm new <name>` で `slides/<name>` を作る
- `packages/forge` — tsconfig / Oxlint / Oxfmt の共通設定。**全パッケージに効かせたい設定はここ**に置く
  （Vite+ はネストした lint / 整形の設定を無効にする。差は root `vite.config.ts` の `lint.overrides`）

## 規範

- **スライドの改行位置を PDF とプレビューで一致させる**。プレビューは等倍（1280x720）で組んで `transform: scale()` で縮小する。文字サイズを画面幅に合わせて伸縮させない
- **`Slide` の `height: 100vh` と `breakAfter: page` を動かさない**。PDF の改ページがこれで決まる
  （ブラウザ側の上書きは `packages/preview` の `slide-stage.tsx` が持つ）
- **`styled-system/` は生成物**（`packages/deck` / `packages/preview` / `slides/*` に 1 つずつ）。手で編集しない。`panda codegen` も手で呼ばない（`pnpm check` / `pnpm fix` / 各パッケージの `typecheck` が走らせる）
- **`tw` 属性はブラウザでは効かない**（takumi 専用）。inline style か Panda の `css()` を使う
- **ツールの入口は Vite+（`vp`）**。Vite の設定は `vite.config.ts`、lint / 整形 / タスク実行も同じファイル。 `vite` / `vitest` の import を戻さない（`vite-plus/prefer-vite-plus-imports` が落とす）

## 完了前

`pnpm check && pnpm typecheck && pnpm knip && pnpm test && pnpm test:e2e` を通す（E2E はブラウザの取得が要るので、
無い環境では省略してよい）。最終確認は `pnpm pdf` で出力した PDF で行う。
