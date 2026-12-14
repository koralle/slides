/**
 * コンポーネント同士を参照させると相互参照になるので、色とフォントをここに置いて共有する。
 *
 * スライドの見た目はこのファイルが唯一の出どころ。値はここにだけ書き、
 * `panda.config.ts` がそれをトークン（`slide*`）と要素の既定（`globalCss`）に変える。
 * 部品は `css({ fontSize: "slideBody" })` のように名前で引く。数字を部品に書かない
 * のは、ブラウザと PDF で同じ既定が当たる場所が 1 つしかないため（`globalCss` は
 * `@layer base` に出るので、部品側のユーティリティが勝つ）。
 */

/** CSS の `font-family` と takumi の登録名で共通でなければならない。 */
export const FONT_FAMILY_NAME = "LINE Seed JP";

export const DEFAULT_FONT_FAMILY = `'${FONT_FAMILY_NAME}'`;

export const CODE_FONT_FAMILY_NAME = "UDEV Gothic";

/** 字体が読めない環境では等幅に落とす。 */
export const CODE_FONT_FAMILY = `'${CODE_FONT_FAMILY_NAME}', monospace`;

/**
 * パレット。**役割ではなく「どの色か」だけ**を持つ層。ここを差し替えれば
 * 意味を保ったまま配色を変えられる。
 */
export const SLIDE_PALETTE = {
  /** 本文の黒。 */
  ink: "#111111",
  /** 副次的な文字の灰。 */
  inkMuted: "#5f6470",
  /** ページの白。 */
  paper: "#ffffff",
  /** 面を一段落とす（コードブロックの下地）。 */
  paperShade: "#f6f7f9",
  /** 罫線の灰。 */
  hairline: "#e3e5ea",
  /** 青。 */
  blue: "#0969da",
} as const;

/**
 * 役割（どこに使う色か）→ パレットのキー。トークンはこの表から作るので、
 * 色を変えるときはパレットの値だけ、役割を変えるときはこの表だけを触る。
 */
export const SLIDE_COLOR_ROLES = {
  bg: "paper",
  fg: "ink",
  line: "hairline",
  link: "blue",
  muted: "inkMuted",
  surface: "paperShade",
} as const satisfies Record<string, keyof typeof SLIDE_PALETTE>;

/**
 * 役割ごとの色。**部品が引くのはこちら**（Panda では `semanticTokens.colors` になり、
 * 名前はそのままトークン名 `slideFg` などになる）。インライン style で書くときの直値も
 * ここから取る（`SLIDE_THEME.muted` など）。
 */
export const SLIDE_THEME = {
  bg: SLIDE_PALETTE[SLIDE_COLOR_ROLES.bg],
  fg: SLIDE_PALETTE[SLIDE_COLOR_ROLES.fg],
  line: SLIDE_PALETTE[SLIDE_COLOR_ROLES.line],
  link: SLIDE_PALETTE[SLIDE_COLOR_ROLES.link],
  muted: SLIDE_PALETTE[SLIDE_COLOR_ROLES.muted],
  surface: SLIDE_PALETTE[SLIDE_COLOR_ROLES.surface],
} as const;

/**
 * 文字の大きさ（px）。スライドは 1280x720 の等倍で組むので、画面幅に応じて伸縮させる
 * 値は持たない。部品はここにないサイズを使わない（使いたくなったらここに足す）。
 */
export const SLIDE_FONT_SIZE = {
  /** 表紙・数値。 */
  title: 64,
  /** 章扉。 */
  section: 56,
  /** 引用。 */
  quote: 40,
  /** 中央に 1 行置くだけのページ。 */
  center: 36,
  /** ページの見出し。 */
  heading: 32,
  /** 箇条書き。 */
  list: 28,
  /** 表紙・章扉の副題。 */
  subtitle: 28,
  /** 本文（`Slide` の既定）。 */
  body: 24,
  /** 補足・キャプション。 */
  note: 20,
  /** フッター・表の見出し。 */
  label: 18,
  /** コードブロック（`Code` の既定）。 */
  code: 18,
  /** コードブロック（`Code` の `size="sm"`）。 */
  codeSmall: 16,
} as const;

/** 行の高さ。ブラウザと takumi で既定が違うので、継承させる面も名前で固定する。 */
export const SLIDE_LINE_HEIGHT = {
  /** 数値・1 行の見出し。 */
  snug: 1.1,
  /** 折り返す見出し。 */
  heading: 1.2,
  /** 本文（`Slide` の既定）。 */
  body: 1.5,
  /** 箇条書き・カード本文。 */
  list: 1.6,
  /** コードブロック。 */
  code: 1.55,
} as const;

/** 字間（em）。 */
export const SLIDE_LETTER_SPACING = {
  /** 章番号のような、字を開けて置く小さな見出し。 */
  wide: 0.16,
} as const;

/** 余白（px）。部品の内側の余白と、部品同士の間隔。 */
export const SLIDE_SPACE = {
  /** ページの余白。フッターの帯もこの高さに合わせる。 */
  page: 48,
  /** 2 カラムの列間、ぶら下げの深さ。 */
  column: 32,
  /** 部品同士の標準の間隔。 */
  gap: 24,
  /** 見出しと中身など、近い間隔。 */
  line: 16,
  /** 箇条書きの項目どうし。 */
  item: 12,
  /** カードの内側など、ごく近い間隔。 */
  tight: 8,
} as const;

/** 角の丸み（px）。 */
export const SLIDE_RADIUS = {
  /** 枠で囲んだ面（コードブロック）。 */
  panel: 12,
} as const;

/**
 * 線の太さ（px）。1px の枠、2px の区切り、4px の強調の 3 段だけにする
 * （中途半端な太さを足すと、どれを使うかが場当たりになる）。
 */
export const SLIDE_BORDER_WIDTH = {
  /** 枠・表のセルの下線。 */
  hairline: 1,
  /** 区切り線。表の見出しの下線、カードの上辺。 */
  rule: 2,
  /** 強調。引用の縦線、章扉の飾り線。 */
  emphasis: 4,
} as const;

/**
 * takumi はシステムフォントを読まないので、登録しないと日本語が描けない。
 * プレビューは同じファイルを `@slides/deck/fonts.css` から読む（改行位置が食い違わないように）。
 */
export const DEFAULT_FONT_FACES = [
  { family: FONT_FAMILY_NAME, file: "LINESeedJP-Regular.ttf", weight: 400 },
  { family: FONT_FAMILY_NAME, file: "LINESeedJP-Bold.ttf", weight: 700 },
  {
    family: CODE_FONT_FAMILY_NAME,
    file: "UDEVGothic-Regular.ttf",
    weight: 400,
  },
  { family: CODE_FONT_FAMILY_NAME, file: "UDEVGothic-Bold.ttf", weight: 700 },
] as const;
