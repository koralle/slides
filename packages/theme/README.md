# @slides/theme

スライドの見た目の値と、それを Panda CSS のトークンに変える設定。**色・フォント・文字サイズ・
行高・余白の出どころはここだけ**で、`@slides/deck` の部品も各デッキの `slides.tsx` も、
同じ設定から同じクラス名・同じ CSS を受け取る。

| ファイル | 中身 |
| --- | --- |
| `src/theme.ts` | 値だけ（パレット・役割・文字サイズ・行高・字間・余白・角丸・線の太さ・フォント） |
| `src/panda.ts` | 値をトークン・`textStyles`・要素の既定（`globalCss`）に変える `slidePandaConfig()` |

値を足すときは `theme.ts` に書き、部品では名前で引く（`css({ textStyle: "slideBody" })`）。 `"24px"` のような数字を部品に書かないのは、ブラウザと PDF で同じ既定が当たる場所を 1 つに保つため。

## 色は 3 層

| 層 | 置き場所 | 何を持つか | 例 |
| --- | --- | --- | --- |
| パレット | `SLIDE_PALETTE` | 「どの色か」だけ。役割を持たない | `ink: "#111111"` |
| 役割 | `SLIDE_COLOR_ROLES` | パレットのどれを使うか | `fg: "ink"` |
| 直値 | `SLIDE_THEME` | 役割 → hex。インライン style 用 | `SLIDE_THEME.fg` |

Panda では パレット → `tokens.colors`（`slideInk`）、役割 → `semanticTokens.colors`（`slideFg`）になり、 **部品が引くのは役割だけ**（`color: "slideFg"` → `var(--colors-slide-fg)` → `var(--colors-slide-ink)`）。

| 役割      | トークン       | 使う場所                         |
| --------- | -------------- | -------------------------------- |
| `bg`      | `slideBg`      | ページの地                       |
| `fg`      | `slideFg`      | 本文・見出し                     |
| `muted`   | `slideMuted`   | 補足・キャプション               |
| `surface` | `slideSurface` | 一段落とした面（コードブロック） |
| `line`    | `slideLine`    | 罫線・枠                         |
| `link`    | `slideLink`    | リンク                           |

配色を変えるときはパレットの値だけ、役割の割り当てを変えるときは `SLIDE_COLOR_ROLES` だけを触る
（`SLIDE_THEME` は `SLIDE_COLOR_ROLES` から作るので、直値とトークンがずれない）。

## 文字は `textStyle` で引く

サイズ・行高・太さ・書体の**組**は `src/panda.ts` の `textStyles` が持つ。部品は `css({ textStyle: "slideBody" })` のように役割で引き、`fontSize` と `lineHeight` を
別々に書かない（片方だけ直すと行送りが崩れる）。

| `textStyle` | 大きさ / 行高 | 使う場所 |
| --- | --- | --- |
| `slideTitle` | 64 / 1.1 / 太字 | 表紙・数値 |
| `slideSection` | 56 / 1.2 / 太字 | 章扉 |
| `slideQuote` | 40 / 1.5 | 引用 |
| `slideCenter` | 36 / 1.5 | 中央に 1 行 |
| `slideHeading` | 32 / 1.2 / 太字 | ページの見出し |
| `slideList` | 28 / 1.6 | 箇条書き |
| `slideSubtitle` | 28 / 1.5 | 表紙・章扉の副題 |
| `slideBody` / `slideBodyStrong` | 24 / 1.5（+ 太字） | 本文・カードの見出し |
| `slideNote` | 20 / 1.5 | 補足・キャプション |
| `slideLabel` / `slideLabelStrong` | 18 / 1.5（+ 太字） | フッター・表の見出し |
| `slideOverline` | 20 / 1.5 + 字間 `slideWide` | 章番号（`APPENDIX` など） |
| `slideCode` / `slideCodeSmall` | 18・16 / 1.55 / 等幅 | コードブロック |

`textStyles` は `@layer utilities` の**最後**（`compositions`）に出るので、`textStyle` が持つ
プロパティは同じ `css()` の中のユーティリティで上書きできない（`textStyle` + `fontWeight: "bold"` は太字にならない）。太さや字間を変えたくなったら役割を足す（`slideBodyStrong` がその例）。
色は `textStyle` に入れない（`color: "slideMuted"` を並べる）。

## 使い方

パッケージに `panda.config.ts` を置いて、これを export する。

```ts
// slides/<deck>/panda.config.ts
import { slidePandaConfig } from "@slides/theme";

export default slidePandaConfig({
  include: ["./src/**/*.ts", "./src/**/*.tsx"],
});
```

`include` は**そのパッケージのルートからの相対パス**。`.ts` も入れること（`.ts` に置いた `cva()` が拾われず、クラス名だけが出て CSS が無い状態になる）。

`css()` / `cva()` は自分で生成した `styled-system/` から import する（Panda はパッケージ
ごとにクラスを抽出するので、生成物もパッケージごとに要る）。

```json
{
  "scripts": {
    "panda:codegen": "panda codegen && panda cssgen",
    "prepare": "panda codegen && panda cssgen",
    "typecheck": "panda codegen && panda cssgen && vp check --no-fmt --no-lint"
  },
  "devDependencies": {
    "@pandacss/dev": "catalog:css",
    "@slides/theme": "workspace:*"
  }
}
```

デッキが `css()` を使うなら、PDF にもそのパッケージの CSS を渡す。`renderDeck` が読むのは `@slides/deck` の `styled-system/styles.css` だけなので、デッキ側の分は `css` で足す。

```ts
const ownCss = await readFile("styled-system/styles.css", "utf-8");

const pdf = await renderDeck({ deck, slides, css: [ownCss] });
```

## 中身の決まりごと

- プリセットは**オブジェクトで**渡す。文字列だと Panda が設定ファイル側の `node_modules` から解決するので、使うパッケージにも `@pandacss/*` が要る
- `globalCss` は `@layer base` に出る。ブラウザ（プレビュー）も PDF（takumi）も
  同じ `styles.css` を読むので、要素の既定（`code` の等幅、素の `<p>` の組み方、
  リンクの色と下線、`ul` のマーカー、画像の幅）はここ 1 箇所だけが持つ
- **Panda は値がトークン名だけのときしか展開しない**。`padding: "slidePage"` は `var(--spacing-slide-page)` になるが、`padding: "0 slidePage"` はそのまま出力されて
  無効になる。混在させたいときは `paddingInline: "slidePage"` のようなロングハンドにする
- **テーマの中（`textStyles` など）ではトークン名が展開されない**。`fontSize: "slideBody"` は `font-size: slideBody` という無効な CSS になるので、`token(fontSizes.slideBody)` と書く
  （`src/panda.ts` の `textStyle()` ヘルパがそうしている）。`defineConfig` は `token` を
  輸出していないので、文字列の `token(...)` を使う
