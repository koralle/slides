import {
  ContentLayout,
  DeckFooter,
  DeckHeader,
  Slide,
  TitleLayout,
} from "@slides/deck";
import type { SlideProps } from "@slides/deck";

import { deck } from "./index";

const Frame = (props: SlideProps) => (
  <Slide
    footer={<DeckFooter date={deck.date} event={deck.event} />}
    header={<DeckHeader title={deck.title} />}
    {...props}
  />
);

export const slides = [
  <Frame key="cover">
    <TitleLayout subtitle="サブタイトル" title={deck.title} />
  </Frame>,
  <Frame key="content">
    <ContentLayout heading="見出し">
      <p>ここに内容を書く。</p>
    </ContentLayout>
  </Frame>,
];
