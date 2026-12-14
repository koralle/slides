# @slides/deck

JSX で書いたスライドを PDF にする。中で [takumi-pdf](https://takumi.kane.tw/docs/pdf) を使う。ヘッドレスブラウザは起動しない。

ブラウザで見たいときは [`@slides/preview`](../preview/README.md) を使う。同じ `slides` を Vite でライブプレビューする。

## 入口は 2 つある

| import 元 | 中身 | 使う場面 |
| --- | --- | --- |
| `@slides/deck` | `Slide` / 色 / 寸法 / 型 | スライドを書く。ブラウザからも読める |
| `@slides/deck/pdf` | `renderDeck` | PDF を作る。takumi-pdf（ネイティブ）に依存する |

`renderDeck` を `@slides/deck` から出していないのは、`slides.tsx` が `@slides/deck` を import するため。PDF 専用の依存を同じ入口に置くと、プレビュー（ブラウザ）がネイティブモジュールを解決しようとして落ちる。

## スタイルは Panda CSS（静的な値だけ）

スライドの見た目は Panda のクラスで組む。このパッケージは `panda.config.ts` を持ち、 `css()` / `cva()` は自分で生成した `styled-system/` から import する。

- PDF は takumi-pdf が React の要素ツリーを描く。**`renderDeck` が Panda の吐いた `styled-system/styles.css` を `css` オプションで渡す**ので、クラスがそのまま効く
  （`@layer` も CSS 変数も解釈される。実測）
- ブラウザ側は preview の `deckPreviewConfig` がこのパッケージの `panda.config.ts` も
  読む。同じ設定から同じクラス名が出るので、プレビューと PDF で見た目が食い違わない
- **props でスタイルを変えない**。スタイルは静的抽出されるので、`padding={40}` の
  ような動的な値は使えない。変えたくなったら `cva()` の variant を足す（`Slide` の `padding="none"` / `align="start"`、`Code` の `size` がその例）
- `SLIDE_THEME`（`src/theme.ts`）が色の出どころ。`panda.config.ts` がそれをトークンに
  しているので、色を足すときは `theme.ts` → トークン → `css()` の順に足す

UI ライブラリ（Yamada UI など）は使わない。Emotion のクラスで塗るので PDF では
何も出ず、`UIProvider` で包むと **ページが丸ごと空になる**（実測）。

## 使い方

デッキのパッケージ（`packages/*`）で、スライドを `Slide` で並べて `renderDeck` に渡す。

```tsx
// src/slides.tsx
import { Slide, SLIDE_THEME } from "@slides/deck";

export const slides = [
  <Slide key="cover">
    <h1 style={{ fontSize: 64, margin: 0 }}>タイトル</h1>
    <p style={{ fontSize: 28, color: SLIDE_THEME.muted, margin: 0 }}>
      サブタイトル
    </p>
  </Slide>,
];
```

```ts
// src/pdf.tsx  （package.json の "pdf": "deck-pdf src/pdf.tsx" から呼ぶ）
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { renderDeck } from "@slides/deck/pdf";

import { deck } from "./index";
import { slides } from "./slides";

const out = "dist/deck.pdf";
const pdf = await renderDeck({ deck, slides });
await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, pdf);
```

`pnpm pdf`（ルート）か `pnpm --filter <deck> pdf` で `dist/` に PDF が出る。

## コードを載せる

`Code` に文字列を渡す。改行とインデントはそのまま残るので、テンプレートリテラルで書く。

```tsx
<Code lang="json" size="sm" title=".mcp.json">
  {`
    {
      "mcpServers": {}
    }
  `}
</Code>
```

バックティックの直後を改行すると、行頭の共通のインデントを落として先頭・末尾の空行も捨てる（= JSX の字下げに合わせて書ける）。直後からコードを書き始めた場合は、JSX 側の字下げとコード自身のインデントを区別できない（トップレベルの字下げを消すと階層が崩れる）ので何もしない。

`lang` を渡すと [Shiki](https://shiki.style/) で着色する。省略すれば素のテキスト。使える言語は `components/code.tsx` の `LANGS` にある 13 文法と、その別名:

| 文法 (id)                      | 別名                            |
| ------------------------------ | ------------------------------- |
| `html` / `css`                 |                                 |
| `javascript`                   | `js` / `cjs` / `mjs`            |
| `jsx`                          |                                 |
| `typescript`                   | `ts` / `cts` / `mts`            |
| `tsx`                          |                                 |
| `yaml`                         | `yml`                           |
| `json` / `toml` / `nix` / `go` |                                 |
| `rust`                         | `rs`                            |
| `shellscript`                  | `bash` / `sh` / `shell` / `zsh` |

増やすときは `shiki/langs/<id>.mjs` を import して `LANGS` に足す（`lang` の型も `Lang` に足す）。

長い行は折り返す。PDF では枠からはみ出した分が黙って切り捨てられるので、 `white-space: pre` は使わない。

着色は `codeToTokensBase()` のトークンを 1 つずつ `span` のインライン `color` にする。takumi はスタイルシートのクラスを解釈しないので `codeToHtml()` の HTML は使えない。

ハイライターは `createHighlighterCoreSync()` + JavaScript 正規表現エンジンで同期的に作る（WASM も非同期の初期化も無い。プレビューのブラウザでも同じコードが動く）。文法を `shiki/langs/*` から静的に読んでいるので、登録した文法だけがバンドルに入る。

言語を全言語（346）にすると初期化だけで 1.7 秒、プレビューのビルドが 9MB / 322 チャンクになる（PDF 生成 0.3 秒 → 2.8 秒）。必要になったら増やす方針で、いまは 13 文法。

文法が読めないときは `forgiving: true` で着色だけ諦める。

## API

| 名前 | 内容 |
| --- | --- |
| `renderDeck({ deck, slides, ... })` | `@slides/deck/pdf` から。PDF のバイト列(`Uint8Array`)を返す |
| `Slide` | 1ページ分の枠。1要素 = 1ページ。`align`（`center` / `start`）と `padding`（`md` = 48px / `none`）だけを持つ |
| `Code` | コード片。等幅 + 薄い背景の枠。`title`（見出し）/ `lang`（着色）/ `size`（`md` = 18px / `sm` = 16px）を取る |
| `TitleLayout` | 表紙用レイアウト。`title`（必須）/ `subtitle`/ `meta`（日付など）。`Slide` の中に置き、縦位置は `Slide` の `align` に任せる |
| `CenterLayout` | テキスト中央配置レイアウト。`children` を横中央に置く（既定 36px）。縦中央は `Slide` の既定 `align` |
| `ContentLayout` | 見出し+コンテンツのレイアウト。`heading`（必須、JSX 可）+ `children`。Grid（`auto 1fr`）で `Slide` の内容領域を埋める |
| `SLIDE_SIZE` | 1280x720px(16:9)。PDF では 960x540pt になる |
| `SLIDE_THEME` | 既定の色（`background` / `color` / `muted` / `codeBackground` / `codeBorder` / `link`） |
| `DEFAULT_FONT_FAMILY` | `'LINE Seed JP'` |
| `CODE_FONT_FAMILY` | `'UDEV Gothic', monospace`（`pre` / `code` / `kbd` / `samp`） |
| `DEFAULT_FONT_FACES` | 既定で登録するフェイス（`fonts/` のファイルとファミリー・太さ） |

`renderDeck` のオプションは `size` / `fonts` / `margin` / `lang`。`deck` は `title` / `author` / `date` を PDF のメタデータに使う。

## 実装上の注意

### PDF は Vite に変換させて Node で動かす

PDF を作るのは `deck-pdf`（このパッケージの `bin/pdf.mjs`）。デッキのスクリプトを Vite に変換させて Node で実行する。実行は `ModuleRunner`（`server.environments.ssr.runner.import()`）経由で、`ssrLoadModule()` は ModuleRunner に置き換わった非推奨 API なので使わない。

```json
"pdf": "deck-pdf src/pdf.tsx"
```

`tsx` を使わないのは、tsx が tsconfig を **1 つだけ**読み、その `include` に入っているファイルにしか `jsx` を当てないため。デッキ（cwd）の tsconfig を読ませると `packages/deck/src/*.tsx` が **classic 変換**になり `React is not defined` で落ちる。Vite はプレビューと同じ変換器なので、`--tsconfig` のような回避策なしで両方の `.tsx` を扱える。

`configFile: false` で起動している。デッキ側の `vite.config.ts` はプレビュー用（`root` を `preview/` に固定し Panda を挟む）で、PDF には要らない。

`components/` の各コンポーネントが共有する色とフォントは `theme.ts` にある。

### 1ページ = 1スライド

`Slide` は `height: 100vh` と `breakAfter: "page"` で改ページする。

- `height: 100%` はページの高さを取れず、背景が途中で切れる
- `height: 720px` のような固定値は余白の分だけはみ出して空ページが増える
- `boxSizing: border-box` が無いと `padding` が高さに上乗せされてはみ出す

### フォント

takumi はシステムフォントを読まない。既定ではこのパッケージの `fonts/` に置いた LINE Seed JP（本文）と UDEV Gothic（コード）を読んで登録する。`LINESeedJP-Regular.ttf` が
本文、`LINESeedJP-Bold.ttf` が見出しと `<b>`/`<strong>`。ビルドにネットワークは要らない。

takumi の UA スタイルシートは `code` / `pre` に等幅を当てないので、`renderDeck` が `CODE_FONT_FAMILY` を `pre` / `code` / `kbd` / `samp` に当てる CSS を一緒に渡している。同じ CSS でリンク（`a`）を青（`SLIDE_THEME.link`）にして下線を引き、`text-underline-offset: 3px` で文字から離す。プレビュー側は `fonts.css` の `a:any-link` が同じ役目で、リセット（kiso.css）の `text-decoration-line: unset` を上書きする（色は CSS から `theme.ts` を読めないので直書き）。

プレビュー（ブラウザ）は同じファイルを `@slides/deck/fonts.css` から `@font-face` で読む。
別のフォントにしたいときは `renderDeck` の `fonts` に渡す。

### JSX の `style` はオブジェクトで書く

```tsx
<div style={{ fontSize: 28 }}>OK</div>
<div style="font-size: 28px">NG: 文字列は無視される</div>
```

文字列で書いてもエラーにならず、単にスタイルが当たらない。`tw` 属性（Tailwind 風のユーティリティ）も使える。
