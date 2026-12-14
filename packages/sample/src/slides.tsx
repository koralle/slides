import {
  CenterLayout,
  Code,
  ContentLayout,
  DeckFooter,
  Slide,
  SLIDE_THEME,
  TitleLayout,
} from "@slides/deck";
import type { SlideProps } from "@slides/deck";
import type { ReactNode } from "react";

import { deck } from "./index";

const Frame = (props: SlideProps) => (
  <Slide
    footer={<DeckFooter date={deck.date} event={deck.event} />}
    {...props}
  />
);

const List = ({ children }: { children: ReactNode }) => (
  <ul style={{ lineHeight: 1.6, margin: 0, paddingInlineStart: 32 }}>
    {children}
  </ul>
);

const muted = { color: SLIDE_THEME.muted, margin: 0 } as const;

export const slides = [
  <Frame key="cover">
    {/* 日付はフッター（`DeckFooter`）が出すので、表紙には置かない。 */}
    <TitleLayout subtitle="サンプルのデッキ" title="JSX でスライドを作る" />
  </Frame>,

  <Frame key="about">
    <ContentLayout heading="このデッキについて">
      <p style={muted}>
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
      <p style={muted}>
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
