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
- **見た目の値は `@slides/theme` だけが持つ**（色・フォント・文字サイズ・行高・字間・余白・角丸・線の太さ）。`slidePandaConfig()` がそれをトークン・`textStyles`・要素の既定（`globalCss`）に変える。部品は **役割の名前で引く**（`css({ textStyle: "slideBody", color: "slideMuted", gap: "slideGap" })`）。`"24px"` のような数字を部品に書かない。足すときは `@slides/theme` の `src/theme.ts` → 部品の順。デッキのパッケージも同じ設定を使う（[theme/README](../theme/README.md)）
- **文字は `textStyle` で引く**。サイズ・行高・太さ・書体の組は `@slides/theme` の `textStyles` が持つので、部品で `fontSize` と `lineHeight` を別々に書かない。`textStyle` は `@layer utilities` の最後に出るので、同じ `css()` の中でそのプロパティを上書きできない（太くしたいときは `slideBodyStrong` のように役割を足す）
- **色は役割で引く**（`slideFg` / `slideMuted` / `surface` など）。パレット（`slideInk` など）は `@slides/theme` の内側だけで、部品からは引かない
- `globalCss`（要素の既定）は `@layer base` に出る。**ブラウザも PDF も同じ `styles.css` を
  読む**ので、`code` の等幅・素の `<p>` の組み方・リンクの色と下線・`ul` のマーカー・画像の幅の
  ような「要素に効く既定」はここ 1 箇所だけが持つ（プレビュー側の `fonts.css` は `@font-face` だけ）
- **Panda は値がトークン名だけのときしか展開しない**。`padding: "slidePage"` は `var(--spacing-slide-page)` になるが、`padding: "0 slidePage"` は `padding: 0 slidePage` のまま出力されて無効になる（実測）。混在させたいときは `paddingInline: "slidePage"` のようなロングハンドにする
- `include` は `./src/**/*.{ts,tsx}`。**`.ts` も入れておかないと、`.ts` に置いた `cva()` のクラスは生成されない**（HTML にクラス名は付くのに CSS が無く、 `display: grid` が効かず 1 列に潰れる。実測）

## レイアウトは 1 ファイル 1 つ

`src/components/layouts/` に 1 レイアウト 1 ファイルで置き、`index.ts` が束ねる。 `src/index.tsx` はそれを丸ごと再輸出する。足すときは:

1. `layouts/<name>.tsx` にコンポーネントと `*LayoutProps` を書く（見出しが必須なら `ContentLayout` に中身を渡す。`heading` を省略可にするなら `layouts/content.tsx` の `withHeading`。同じ高さの列を作るなら `components/even-grid.ts` の `evenGrid`）
2. `layouts/index.ts` に 1 行足す
3. `slides/sample/src/slides.tsx` に 1 ページの見本を足す（`pnpm preview` と `pnpm pdf` で同じものが確認できる）

`repeat(3, 1fr)` や `minmax(0, 1fr)` は takumi でも効く（実測）。

Emotion などの実行時のクラスで塗る UI ライブラリは使わない。PDF では何も出ず、
プロバイダで包むと **ページが丸ごと空になる**（実測）。

## 使い方

デッキのパッケージ（`slides/*`）で、スライドを `Slide` で並べて `renderDeck` に渡す。

```tsx
// src/slides.tsx
import { Slide, TitleLayout } from "@slides/deck";

import { css } from "../styled-system/css";

const body = css({ color: "slideMuted", textStyle: "slideSubtitle" });

export const slides = [
  <Slide key="cover">
    <h1 className={css({ textStyle: "slideTitle" })}>タイトル</h1>
    <p className={body}>サブタイトル</p>
  </Slide>,
  // 表紙は組み上げ済みの `TitleLayout` を使うのが早い
  <Slide key="cover2">
    <TitleLayout subtitle="サブタイトル" title="タイトル" />
  </Slide>,
];
```

文字の大きさ・行高・太さは `textStyle` が持つので、`fontSize` を自分で書かない
（`textStyle` の一覧は [theme/README](../theme/README.md)）。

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

## 表を組む

列を `columns`、行を `data` で渡す。**列数も幅も `columns` で決まる**ので、見出しの数に縛られない。

```tsx
<Table
  columns={[
    { header: "項目" },
    { header: "値", width: 0.5 },
    { header: "備考", width: "auto" },
  ]}
  data={[
    ["ビルド", "0.3 秒", "takumi"],
    ["プレビュー", "0.9 秒", "Vite"],
  ]}
/>
```

| `width` | 決まり方 |
| --- | --- |
| 数値 | 比（`fr`）。省略すると 1 で、全列が等幅 |
| `"auto"` | セルの中身に合わせる（中身の幅を下限に、余りを列で等分に受け取る） |

`"auto"` は 5〜6 列のように列ごとの長さが偏るときに効く。全列 `"auto"` にすると余りが等分されるので中身の差は薄まる（余りを 1 列に集めたいときは、その列だけ `width` を省いて `1fr` に）。

セルの中身は既定で `data` の同じ位置が出る。列ごとに差し替えるときは `cell`（引数は `@tanstack/react-table` のセル文脈）を使う。

```tsx
columns={[
  { header: "所要時間", cell: ({ row }) => <strong>{row.original[1]}</strong> },
]}
```

見出しを JSX にしたいときは `header` に関数を渡す（列の `id` は位置で埋まるので書かなくてよい）。ページ全体を表にするなら `TableLayout` に `heading` を渡す。

列に収まらない語（長い識別子・URL）は折り返すので、5〜6 列でも隣の列に文字が重ならない。画像も列の幅で頭打ちになる。

決まっている制限が 2 つある。列より多い値を 1 行に入れると例外で止まる（黙って落とすと、抜けた値に気づくのが刷ったあとになる）。オブジェクトの配列を表にしたいときは `data` に詰め替えるか `cell` で読む。列の入れ子（グループ見出し）は組めず、見出しは常に 1 行。

## API

| 名前 | 内容 |
| --- | --- |
| `renderDeck({ deck, slides, ... })` | `@slides/deck/pdf` から。PDF のバイト列(`Uint8Array`)を返す |
| `Slide` | 1ページ分の枠。1要素 = 1ページ。`align`（`center` / `start`）と `padding`（`md` = 48px / `none`）だけを持つ。`header` / `footer` はページの余白へ重ねる |
| `DeckFooter` | フッターの帯。`left` / `center` / `right` に内容を流せる（`event` / `date` は左端の既定、`right` の既定はページ番号）。左右の余白は `Slide` の `md` と同じ 48px |
| `DeckHeader` | ヘッダーの帯。`title` を左端に出す。左右の余白は `Slide` の `md` と同じ 48px |
| `List` | 箇条書きの `ul`。中に素の `<li>` を書く（行間は `gap`、マーカーは `disc`）。`ListLayout` もこれを使う |
| `Code` | コード片。等幅 + 薄い背景の枠。`title`（見出し）/ `lang`（着色）/ `size`（`md` = 18px / `sm` = 16px）を取る |
| `Table` | 表。`columns`（`@tanstack/react-table` の列定義 + `width`）/ `data`（行。セルは JSX 可）。**列数も幅も `columns` で決まる**。`width` は比（`fr`。省略すると等幅）か `"auto"`（セルの中身に合わせる）。列に収まらない語（長い識別子・URL）は折り返す。`cell` を省くと行の同じ位置を出す。`TableLayout` もこれを使う |
| `TitleLayout` | 表紙用レイアウト。`title`（必須）/ `subtitle`/ `meta`（日付など）。`Slide` の中に置き、縦位置は `Slide` の `align` に任せる |
| `CenterLayout` | テキスト中央配置レイアウト。`children` を横中央に置く（既定 36px）。縦中央は `Slide` の既定 `align` |
| `ContentLayout` | 見出し+コンテンツのレイアウト。`heading`（必須、JSX 可）+ `children`。Grid（`auto 1fr`）で `Slide` の内容領域を埋める |
| `ImageRightLayout` | 左に見出し+本文、右に画像。`heading` / `children` / `src` / `alt`。画像は `contain` で縦横比を保ったまま切り抜かず収める。端まで届かせるので `Slide` に `padding="none"` を渡す |
| `SectionLayout` | 章扉。`title`（必須）/ `number`（章番号）/ `subtitle`。装飾は上辺の細い帯だけ |
| `ListLayout` | 箇条書き。`items`（JSX 可）+ `heading`（省略可）。行間は `gap`、`li` の黒丸はそのまま |
| `TwoColumnLayout` | 左右 2 列。`heading` / `left` / `right` + `ratio`（`half` / `left` / `right`）。幅は左が広い・右が広いの 3 通り |
| `CardGridLayout` | 等幅のカード。`items`（`title` + `body`）/ `columns`（`two` / `three` / `four`）/ `heading`（省略可） |
| `StatsLayout` | 数字の列。`items`（`value` + `label`）/ `columns` / `heading`（省略可） |
| `QuoteLayout` | 引用。`quote` + `source`。左に縦線、幅は 1000px で頭打ち |
| `TableLayout` | 表だけのページ。`Table` + `heading`（省略可） |
| `SLIDE_SIZE` | 1280x720px(16:9)。PDF では 960x540pt になる |
| `SLIDE_THEME` | 既定の色の直値（`fg` / `muted` / `bg` / `surface` / `line` / `link`）。インライン style 用 |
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

色・フォント・サイズ・余白の値はすべて `theme.ts` にあり、`panda.config.ts` がトークンにする。

### 1ページ = 1スライド

`Slide` は `height: 100vh` と `breakAfter: "page"` で改ページする。

- `height: 100%` はページの高さを取れず、背景が途中で切れる
- `height: 720px` のような固定値は余白の分だけはみ出して空ページが増える
- `boxSizing: border-box` が無いと `padding` が高さに上乗せされてはみ出す

### プレビューと PDF を一致させる

同じソースを 2 つのレンダラ（ブラウザと takumi）に通すので、**片方にしか効かない書き方**が
入りやすい。実際に踏んだものと、その回避策:

| ずれ | 原因 | 回避 |
| --- | --- | --- |
| 下の行ほど PDF だけ上にずれる | 既定の `line-height` が kiso.css の 1.5 と takumi の `normal` で違う | `Slide` が `lineHeight: 1.5` を明示する |
| カードの上罫線が PDF だけ黒い / プレビューだけ消える | Panda は `border-top: 3px solid` と `border-color` を別クラスに吐く。shorthand が後ろに来ると色が `currentColor` に戻る | 罫線は**物理ロングハンド**（`borderTopWidth` / `borderTopStyle` / `borderTopColor`）で書く |
| 箇条書きの丸がプレビューだけ消える | kiso.css が `list-style-type: ""` でマーカーを消す | 部品側で明示する（`List` は `disc`） |
| 素の `<p>` / `<ul>` の余白が PDF だけ広い | kiso.css は `margin-block` を潰すが takumi の UA は残す | `panda.config.ts` の `globalCss` が kiso と同じだけ潰す（両レンダラ共通） |
| フッターのページ番号がプレビューだけ空 | `PageNumber` / `TotalPages` は takumi でしか値を出さない | `SlidePageContext`（`DeckFooter`）にプレビューが位置を流す |
| スライドごとのヘッダー / フッターが全ページに出る | takumi では `position: fixed` が全ページ共通で描かれ、全スライドの帯が各ページに重なる。`absolute` も通常フロー扱いになりページ数がずれる | `Slide` が本文・ヘッダー・フッターを同じグリッドセルに重ね、上下へ寄せる（`Slide` の `headerSlot` / `footerSlot` を動かさない） |

だから部品を書くときは、余白・行高・字の太さ・リストの記号を**UA 既定に任せない**。
色や余白を `Slide` から継承させたい場合も、両方のレンダラで同じ既定が入る `Slide` の `base` に置く。

確かめ方は、プレビューの `.slide-stage` を `transform: none` / `position: fixed` で 1280x720 の整数座標に固定してスクリーンショットし、PDF のページを 96dpi で描いた
画像と重ねる（`pymupdf` でページを PNG にできる）。行・列ごとのインク量を 1 軸で
走査すると、サブピクセルの差と「本当のずれ」を分けられる。

### フォント

takumi はシステムフォントを読まない。既定ではこのパッケージの `fonts/` に置いた LINE Seed JP（本文）と UDEV Gothic（コード）を読んで登録する。`LINESeedJP-Regular.ttf` が
本文、`LINESeedJP-Bold.ttf` が見出しと `<b>`/`<strong>`。ビルドにネットワークは要らない。

takumi の UA スタイルシートは `code` / `pre` に等幅を当てず、リンクの色も継承する。同じことがプレビュー側のリセット（kiso.css）でも起きるので、この差は `panda.config.ts` の `globalCss` が吸収している（`pre, code, kbd, samp` に等幅、`a` に色と下線）。`globalCss` は `styles.css` の `@layer base` に入り、PDF もブラウザも同じものを受け取る。

プレビュー（ブラウザ）は同じファイルを `@slides/deck/fonts.css` から `@font-face` で読む。
別のフォントにしたいときは `renderDeck` の `fonts` に渡す。

### JSX の `style` はオブジェクトで書く

```tsx
<div style={{ fontSize: 28 }}>OK</div>
<div style="font-size: 28px">NG: 文字列は無視される</div>
```

文字列で書いてもエラーにならず、単にスタイルが当たらない。`tw` 属性（Tailwind 風のユーティリティ）も使える。
