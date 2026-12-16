# slides

JSX で書いたスライドを PDF にし、ブラウザでも見られるようにするモノレポ。

| パッケージ | 役割 |
| --- | --- |
| `packages/deck` | スライドの部品（`Slide` / レイアウト / `Code`）と PDF 生成（takumi-pdf） |
| `packages/preview` | ブラウザ用のビューア（一覧・全画面・キー操作）と Vite の設定入口 |
| `slides/sample` | サンプルのデッキ。書き方の実例 |
| `packages/template` | 新しいスライドの雛形（`pnpm new` が複製する） |
| `packages/theme` | スライドの見た目の値と Panda CSS の設定（`@slides/deck` と各デッキで共有） |
| `packages/forge` | tsconfig / Oxlint / Oxfmt の共通設定 |

## 必要なもの

Node 26（`package.json` の `devEngines.runtime`）と pnpm 12。pnpm は corepack が `packageManager` を見て用意する。

ツールチェーンは [Vite+](https://viteplus.dev/) の `vp` に寄せてある（Vite / Oxlint / Oxfmt / 型検査 / タスク実行を 1 つにまとめたもの）。`pnpm <script>` は pnpm が `node_modules/.bin` を見るので、そのまま動く。 `vp` を直接叩くなら `curl -fsSL https://vite.plus | bash` で入れる。

## コマンド

| コマンド | 説明 |
| --- | --- |
| `pnpm install` | 依存の導入（Panda の `styled-system` もここで生成される） |
| `pnpm preview` | デッキを Vite でライブプレビュー（Vite Task が全デッキを並列で起動。常駐タスク） |
| `pnpm new` | 対話プロンプトで `slides/<name>` に新しいデッキを作る（`pnpm install` まで走る） |
| `pnpm new <name> [title]` | 引数で指定して非対話で作る（日付は今日、イベント名は空） |
| `pnpm pdf` | 全デッキの PDF を `dist/` に出す |
| `pnpm build` | 全パッケージのビルド（デッキは `vp build`） |
| `pnpm check` | `vp check`（Oxfmt の整形検査 + Oxlint + 型検査。Ultracite の規則と JS プラグインは root の `vite.config.ts`） |
| `pnpm fix` | 上と同じものを自動修正（`vp check --fix`） |
| `pnpm typecheck` | ルート + 全パッケージの型検査（各パッケージの `vp check --no-fmt --no-lint`。Panda の生成は preview の `typecheck` が先に走らせる） |
| `pnpm knip` | 未使用依存・export の検出 |
| `pnpm test` | スライド生成 CLI のテスト（Node のテストランナー） |
| `pnpm test:e2e` | プレビューの E2E（Playwright）。初回は `pnpm exec playwright install chromium` |
| `pnpm skills:install` | `.agents/skills` を `skills-lock.json` から復元する |
| `pnpm skills:check` | 配置物が `skills-lock.json` と一致しているか確認する |

個別のデッキは `pnpm --filter @slides/sample preview` のように絞る。

タスクの実行は Vite+ の Vite Task（`vp run`）が持つ。設定は root の [`vite.config.ts`](vite.config.ts) にあり、 `run.cache.scripts: true` で package.json のスクリプトもキャッシュする（同じ入力なら 2 回目以降は `cache hit` で数十 ms。キャッシュは `node_modules/.vite/task-cache`）。常駐する `preview` と、
ブラウザを使う `test:e2e` は呼ぶ側で `--no-cache` を付けている。

`panda:codegen` は生成物（`styled-system/**`）を持つ。**手で `panda codegen` を呼ばない** （`pnpm check` / `pnpm fix` / preview の `typecheck` が先に走らせる）。

## スライドを書く

デッキは `slides/<deck>` に置く。新しく作るときは `pnpm new` を使う
（`packages/template/deck` を複製し、`slides/<name>` を作って `pnpm install` まで走らせる）。
引数なしならスライド名・タイトル・日付・イベント名を対話で聞き、`pnpm new <name> [title]` なら聞かない。

```text
slides/<deck>/
├── preview/
│   ├── index.html   # #root と <script type="module" src="/main.tsx">
│   └── main.tsx     # deck と slides を DeckViewer に渡すだけ
├── src/
│   ├── index.ts     # deck（タイトル・日付などのメタデータ）
│   ├── pdf.tsx      # renderDeck を呼ぶ入口（`deck-pdf src/pdf.tsx`）
│   └── slides.tsx   # Slide を並べた配列。1 要素 = 1 ページ
├── panda.config.ts  # slidePandaConfig({ include }) の 1 行（テーマは @slides/theme）
├── styled-system/   # 生成物。`css()` を使うなら要る（手で編集しない）
├── vite.config.ts   # deckPreviewConfig(import.meta.dirname) の 2 行
└── package.json     # panda:codegen の script と @pandacss/dev
```

`slides/sample` は全レイアウトの実例。

書き方の詳細は [`packages/deck/README.md`](packages/deck/README.md)、プレビューの
操作と実装は [`packages/preview/README.md`](packages/preview/README.md) にある。

## スキル（エージェント向け）

APM は使っていない。経路は 2 つに分かれる。

- **npm パッケージ同梱のスキル** — `@tanstack/intent` が読む。どのパッケージの
  スキルを対象にするかは `package.json` の `intent.skills`。`pnpm exec intent list` で一覧、`pnpm exec intent load <package>#<skill>` で読む
- **GitHub 上のスキル** — `skills` CLI が `.agents/skills` に配置する。取得元と commit は `skills-lock.json` が正で、`.agents/skills` は生成物なので手で編集しない

復元は `pnpm skills:install`（= `skills install -a pi -y`）。追加は `pnpm exec skills add <owner>/<repo>@<commit> -s <name> -a pi -y`（`-s` は
カンマ区切り不可。複数取るなら繰り返す）。更新は新しい commit を指定して `add` し直す（commit を固定した lock では `skills update` は no-op）。

CI の `skills` ジョブは `pnpm skills:check` に加えて、`skills-lock.json` に無い
ディレクトリが `.agents/skills` に増えていないかも見る（`skills check` は lock に
無いものを無視するため）。

`.agents/skills` は Pi のスキル索引に入るのに project trust を要する（`~/.pi/agent/trust.json` はリポジトリ外）。trust していない環境では索引に出ないので、[AGENTS.md](AGENTS.md) の
「リポジトリ同梱のスキル」に従って `SKILL.md` を直接読む。MCP サーバーの宣言も `~/.pi/agent/mcp.json` にあり、リポジトリには置いていない（`.pi/` は実行時状態なので ignore 済み）。

## CI

| ワークフロー | 内容 |
| --- | --- |
| `ci.yaml` | `vp check` / 型検査 / knip、デッキのビルド、`pnpm pdf` の PDF 生成、E2E、スキルの検査。最後に `ci-required` が全ジョブの成否を 1 つのチェックに集約する |
| `jactionlint.yaml` | ワークフロー・composite action・`dependabot.yml` の lint（週 1 の schedule でも回す） |
| `osv-scanner.yaml` | 依存の脆弱性（PR は base との差分だけ、main と週次 schedule は全件） |

Vite Task のキャッシュは `node_modules/.vite/task-cache` に置かれ、インストールで作り直されるので CI では持ち回らない。

`ci.yaml` の `pdf` ジョブは `pnpm pdf` を実際に走らせ、**サンプルデッキの PDF が出ること**まで見る
（takumi-pdf の配線・フォント・改ページはビルドや型検査では分からない）。生成物は `deck-pdfs` として 7 日残す。

`ci.yaml` の `ci-required` は `needs` の全ジョブが success のときだけ成功する集約ジョブで、
中身は `toJSON(needs)` に対する `jq` の判定 1 つだけ。ruleset の必須チェックには **このジョブ名 1 つだけ**を登録する（個別ジョブを登録すると、改名した瞬間に必須チェックが
静かに外れるため）。`jactionlint` / `osv-scanner` は別 workflow なのでこの集約には入らず、 ruleset 側で個別に必須化する。

依存の更新 PR は `.github/dependabot.yml` が週 1 で作る（`npm` = pnpm と `github-actions`）。 pnpm の版の正は `package.json` の `catalog:` 参照ではなく **`pnpm-workspace.yaml` の `catalogs:`** で、更新 PR はそこを書き換える。pnpm workspace なので `directory` は root の 1 つだけにする（`/packages/*` も並べるとロックファイルの更新が root と二重になり `NoChangeError` になる）。auto-merge は設定していない。

`pnpm-workspace.yaml` は `trustLockfile: true`。`pnpm install --frozen-lockfile` のポリシー検証
（`minimumReleaseAge` など）を省いて CI を速くする代わりに、`ci.yaml` の `lockfile-policy` ジョブが `pnpm-lock.yaml` / `pnpm-workspace.yaml` を触る PR でだけ `PNPM_CONFIG_TRUST_LOCKFILE=false` で
検証を戻す。manifest と lockfile の不一致（`ERR_PNPM_LOCKFILE_CONFIG_MISMATCH`）は常に落ちる。 base ref と比較できないとき（浅い clone など）は検証を飛ばさず、**検証する側に倒す**。
ワークフローは [jactionlint](https://jactionlint.jdx.dev/) が既定プロファイル（actionlint の検査 + zizmor 相当のセキュリティ規則 + 方針規則）で見るので、**アクションは SHA でピン留め**し、 **`permissions` は workflow で `{}` にして必要なジョブだけに付ける**。手元では `mise use -g jactionlint` のあと `jactionlint`（`--fix` / `--diff` で修正案）。

脆弱性は OSV Scanner が見る。PR は新規分だけで落とし、main と週 1 の schedule は `fail-on-vuln: false`（既存分で
ベースラインを赤くしない）。pnpm 12 のロックファイル（YAML 2 ドキュメント）も読める。
