import { createHighlighterCoreSync } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import cssLang from "shiki/langs/css.mjs";
import go from "shiki/langs/go.mjs";
import html from "shiki/langs/html.mjs";
import javascript from "shiki/langs/javascript.mjs";
import json from "shiki/langs/json.mjs";
import jsx from "shiki/langs/jsx.mjs";
import nix from "shiki/langs/nix.mjs";
import rust from "shiki/langs/rust.mjs";
import shellscript from "shiki/langs/shellscript.mjs";
import toml from "shiki/langs/toml.mjs";
import tsx from "shiki/langs/tsx.mjs";
import typescript from "shiki/langs/typescript.mjs";
import yaml from "shiki/langs/yaml.mjs";
import githubLight from "shiki/themes/github-light.mjs";

import { css, cva } from "../../styled-system/css";

/**
 * 全言語（346）を登録するとハイライターの初期化だけで 1.7 秒かかるので、必要なもの
 * だけにしている。
 */
const LANGS = {
  css: cssLang,
  go,
  html,
  javascript,
  jsx,
  json,
  nix,
  rust,
  shellscript,
  toml,
  tsx,
  typescript,
  yaml,
} as const;

type Lang =
  | keyof typeof LANGS
  | "bash"
  | "cjs"
  | "cts"
  | "js"
  | "mjs"
  | "mts"
  | "rs"
  | "sh"
  | "shell"
  | "yml"
  | "zsh";

/** 背景は `SLIDE_THEME.surface` を使う（Shiki のテーマ背景は使わない）。 */
const THEME = "github-light";

const highlighter = createHighlighterCoreSync({
  themes: [githubLight],
  langs: Object.values(LANGS),
  // 文法によっては JS の正規表現エンジンで変換できない正規表現を含むので、
  // その場合は着色だけ諦めて素のテキストに落とす。
  engine: createJavaScriptRegexEngine({ forgiving: true }),
});

const indentOf = (line: string) => line.length - line.trimStart().length;

/**
 * 直後からコードが始まる書き方では、JSX 側の字下げとコード自身のインデントを
 * 区別できない（トップレベルの字下げを消すと階層が崩れる）ので何もしない。
 */
const dedent = (code: string) => {
  if (!code.startsWith("\n")) {
    return code;
  }

  const lines = code.replace(/^\n+/u, "").trimEnd().split("\n");
  const widths: number[] = [];

  for (const line of lines) {
    if (line.trim() !== "") {
      widths.push(indentOf(line));
    }
  }

  const min = widths.length === 0 ? 0 : Math.min(...widths);

  return lines.map((line) => line.slice(min)).join("\n");
};

/**
 * `github-light` の前景色（`shiki/themes/github-light.mjs` の全色）。色はトークンごとに
 * 変わるので、使う色ぶんだけ静的なクラスを用意する（動的なスタイルは作らない）。
 * Shiki は大文字の hex（`#D73A49`）を返すので、引くときは小文字に揃える。
 */
const TOKEN_COLORS = new Map<string, string>([
  ["#005cc5", css({ color: "#005cc5" })],
  ["#032f62", css({ color: "#032f62" })],
  ["#22863a", css({ color: "#22863a" })],
  ["#24292e", css({ color: "#24292e" })],
  ["#586069", css({ color: "#586069" })],
  ["#6a737d", css({ color: "#6a737d" })],
  ["#6f42c1", css({ color: "#6f42c1" })],
  ["#b31d28", css({ color: "#b31d28" })],
  ["#d73a49", css({ color: "#d73a49" })],
  ["#e36209", css({ color: "#e36209" })],
  ["#f6f8fa", css({ color: "#f6f8fa" })],
  ["#fafbfc", css({ color: "#fafbfc" })],
]);

const block = css({
  display: "flex",
  flexDirection: "column",
  gap: "slideTight",
  // 折り返しを効かせるため、flex 項目が中身の幅で伸びないようにする。
  minWidth: 0,
  // 字下げを消したあとの上下の余白。
  paddingBlock: "slideLine",
});

const blockTitle = css({ color: "slideMuted", textStyle: "slideCodeSmall" });

const codeBlock = cva({
  base: {
    background: "slideSurface",
    borderColor: "slideLine",
    borderRadius: "slidePanel",
    borderStyle: "solid",
    borderWidth: "slideHairline",
    color: "slideFg",
    margin: 0,
    overflowWrap: "break-word",
    padding: "slideGap",
    whiteSpace: "pre-wrap",
  },
  variants: {
    size: {
      md: { textStyle: "slideCode" },
      sm: { textStyle: "slideCodeSmall" },
    },
  },
  defaultVariants: { size: "md" },
});

export interface CodeProps {
  children: string;
  title?: string;
  lang?: Lang;
  size?: "md" | "sm";
}

/**
 * PDF では枠からはみ出した分が黙って切れるので、`pre` の既定の
 * `white-space: pre` は使わない。
 *
 * 着色はクラスで当てる（`style` は使わない）。色はトークンごとに変わるので、
 * テーマ（`github-light`）の色ぶんだけ静的なクラスを持つ。
 */
export const Code = ({ children, title, lang, size = "md" }: CodeProps) => {
  const code = dedent(children);

  const lines =
    lang === undefined
      ? null
      : highlighter.codeToTokensBase(code, { lang, theme: THEME });

  return (
    <div className={block}>
      {title === undefined ? null : <div className={blockTitle}>{title}</div>}
      <pre className={codeBlock({ size })}>
        <code>
          {lines === null
            ? code
            : lines.map((line, lineIndex) => (
                <span key={lineIndex}>
                  {line.map((token, tokenIndex) => (
                    <span
                      className={
                        token.color === undefined
                          ? undefined
                          : TOKEN_COLORS.get(token.color.toLowerCase())
                      }
                      key={tokenIndex}
                    >
                      {token.content}
                    </span>
                  ))}
                  {lineIndex === lines.length - 1 ? null : "\n"}
                </span>
              ))}
        </code>
      </pre>
    </div>
  );
};
