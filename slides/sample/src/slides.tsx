import {
  CardGridLayout,
  CenterLayout,
  Code,
  ContentLayout,
  DeckFooter,
  DeckHeader,
  ImageRightLayout,
  List,
  ListLayout,
  QuoteLayout,
  SectionLayout,
  Slide,
  StatsLayout,
  Table,
  TableLayout,
  TitleLayout,
  TwoColumnLayout,
} from "@slides/deck";
import type { SlideProps } from "@slides/deck";

import { css } from "../styled-system/css";
import { deck } from "./index";

const Frame = (props: SlideProps) => (
  <Slide
    footer={<DeckFooter date={deck.date} event={deck.event} />}
    header={<DeckHeader title={deck.title} />}
    {...props}
  />
);

// このデッキも `panda.config.ts`（= `@slides/theme` の設定）から `css()` を生成して
// いるので、`@slides/deck` の部品と同じトークン名で書ける。
const muted = css({ color: "slideMuted", margin: 0 });

export const slides = [
  <Frame key="cover">
    {/* 日付はフッター（`DeckFooter`）が出すので、表紙には置かない。 */}
    <TitleLayout subtitle="サンプルのデッキ" title="JSX でスライドを作る" />
  </Frame>,

  <Frame key="about">
    <ContentLayout heading="このデッキについて">
      <p className={muted}>
        スライドを React の要素として書き、PDF
        に焼く。ヘッドレスブラウザは起動しない。
      </p>
      <List>
        <li>1 要素 = 1 ページ（`Slide` を並べるだけ）</li>
        <li>ブラウザでは Vite でライブプレビュー</li>
        <li>PDF は takumi-pdf でネイティブに描く</li>
      </List>
    </ContentLayout>
  </Frame>,

  <Frame key="elements">
    <ContentLayout heading="スライドは React の要素">
      <Code lang="tsx" title="src/slides.tsx">
        {`
          export const slides = [
            <Slide key="cover">
              <h1 style={{ fontSize: 64, margin: 0 }}>タイトル</h1>
            </Slide>,
          ];
        `}
      </Code>
    </ContentLayout>
  </Frame>,

  <Frame key="one-slide-per-page">
    <CenterLayout>1 要素 = 1 ページ</CenterLayout>
  </Frame>,

  <Frame key="commands">
    <ContentLayout heading="プレビューと PDF">
      <Code lang="shellscript" title="terminal">
        {`
          pnpm preview          # デッキを Vite でライブプレビュー
          pnpm pdf              # dist/ に PDF を出す
          pnpm --filter @slides/sample pdf
        `}
      </Code>
      <p className={muted}>
        プレビューは速く見るためのもの。最終確認は PDF で行う。
      </p>
    </ContentLayout>
  </Frame>,

  <Frame key="packages">
    <ContentLayout heading="パッケージ構成">
      <List>
        <li>
          <code>@slides/deck</code> — スライドの部品と PDF 生成
        </li>
        <li>
          <code>@slides/preview</code> —
          ブラウザ用のビューア（一覧・全画面・キー操作）
        </li>
        <li>
          <code>@slides/forge</code> — tsconfig / Oxlint / Oxfmt の共通設定
        </li>
        <li>
          <code>@slides/sample</code> — このデッキ
        </li>
      </List>
    </ContentLayout>
  </Frame>,

  <Frame key="render">
    <ContentLayout heading="PDF にする">
      <Code lang="typescript" title="src/pdf.tsx">
        {`
          import { renderDeck } from "@slides/deck/pdf";
          import { slides } from "./slides";
          import { deck } from "./index";

          const pdf = await renderDeck({ deck, slides });
        `}
      </Code>
    </ContentLayout>
  </Frame>,

  <Frame key="layouts">
    <SectionLayout
      number="APPENDIX"
      subtitle="ここからは部品の見本。1 ページ = 1 レイアウト。"
      title="レイアウト"
    />
  </Frame>,

  <Frame key="layout-list">
    <ListLayout
      heading="ListLayout"
      items={[
        "1 要素 = 1 ページ。Slide を並べるだけでページになる。",
        "行間は gap で持ち、li の黒丸はそのまま使う。",
        <>
          リンクや <code>code</code> もそのまま入る。
        </>,
      ]}
    />
  </Frame>,

  <Frame key="layout-two-column">
    <TwoColumnLayout
      heading="TwoColumnLayout"
      left={
        <>
          <p className={muted}>左右に分ける。幅は `ratio` で 3 通り。</p>
          <List>
            <li>左に文章・右にコード</li>
            <li>Before / After の比較</li>
            <li>図と説明</li>
          </List>
        </>
      }
      ratio="right"
      right={
        <Code lang="tsx" size="sm" title="src/slides.tsx">
          {`
            <TwoColumnLayout
              heading="入口は 2 つ"
              ratio="right"
              left={<List>...</List>}
              right={<Code ... />}
            />
          `}
        </Code>
      }
    />
  </Frame>,

  <Frame key="layout-image-right" padding="none">
    <ImageRightLayout
      alt="ピンク色の背景に白い猫"
      heading="ImageRightLayout"
      src="/icon.png"
    >
      <p className={muted}>
        右端いっぱいに画像を流し込む。縦横比を保ったまま切り抜かれずに収まる。
      </p>
    </ImageRightLayout>
  </Frame>,

  <Frame key="layout-cards">
    <CardGridLayout
      columns="three"
      heading="CardGridLayout"
      items={[
        {
          title: "1 要素 = 1 ページ",
          body: "Slide を並べるだけでページになる。",
        },
        {
          title: "スタイルは静的",
          body: "Panda のクラスだけで組む。props では見た目を変えない。",
        },
        {
          title: "プレビュー = PDF",
          body: "同じソースから両方を出す。最終確認は PDF で。",
        },
      ]}
    />
  </Frame>,

  <Frame key="layout-stats">
    <StatsLayout
      columns="three"
      heading="StatsLayout"
      items={[
        { label: "登録している Shiki の文法", value: "13" },
        { label: "ヘッドレスブラウザの起動回数", value: "0" },
        { label: "スライドの実寸", value: "1280x720" },
      ]}
    />
  </Frame>,

  <Frame key="layout-quote">
    <QuoteLayout
      quote="プレビューは速く見るためのもの。最終確認は PDF で行う。"
      source="README"
    />
  </Frame>,

  <Frame key="layout-table">
    <TableLayout
      columns={[
        { header: "import 元", width: 1.5 },
        { header: "中身", width: 2 },
        { header: "使う場面" },
      ]}
      data={[
        ["@slides/deck", "Slide / 色 / 寸法 / 型", "スライドを書く"],
        ["@slides/deck/pdf", "renderDeck", "PDF を作る"],
      ]}
      heading="TableLayout"
    />
  </Frame>,

  <Frame key="table-standalone">
    {/* `Table` はレイアウトを使わず、他のレイアウトの中に直接置ける。 */}
    <TwoColumnLayout
      heading="Table（単体）"
      left={
        <>
          <p className={muted}>
            レイアウトを使わずに置く。列数と幅は `columns` で決め、`width` の
            `auto` で中身に合わせる。
          </p>
          <Table
            columns={[
              { header: "置き場所", width: "auto" },
              { header: "列数", width: "auto" },
            ]}
            data={[
              ["TwoColumnLayout の中", "2"],
              ["1 ページ丸ごと", "5"],
            ]}
          />
        </>
      }
      ratio="left"
      right={
        <List>
          <li>見出しを省けば、そのまま内容になる</li>
          <li>表の見た目は Table が持つ</li>
        </List>
      }
    />
  </Frame>,

  <Frame key="end">
    <CenterLayout>
      <p style={{ margin: 0 }}>
        ソースは{" "}
        <a href="https://github.com/koralle/slides">
          github.com/koralle/slides
        </a>
      </p>
    </CenterLayout>
  </Frame>,
];
