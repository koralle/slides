import { createHighlighterCoreSync } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import css from "shiki/langs/css.mjs";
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

import { CODE_FONT_FAMILY, SLIDE_THEME } from "../theme";

/**
 * 全言語（346）を登録するとハイライターの初期化だけで 1.7 秒かかるので、必要なもの
 * だけにしている。
 */
const LANGS = {
  css,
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

/** 背景は `SLIDE_THEME.codeBackground` を使う（Shiki のテーマ背景は使わない）。 */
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

export interface CodeProps {
  children: string;
  title?: string;
  lang?: Lang;
  fontSize?: number;
}

/**
 * PDF では枠からはみ出した分が黙って切れるので、`pre` の既定の
 * `white-space: pre` は使わない。
 *
 * takumi はスタイルシートのクラスを解釈しないので、Shiki の `codeToHtml` では
 * なくトークン API を使う。
 */
export const Code = ({ children, title, lang, fontSize = 18 }: CodeProps) => {
  const code = dedent(children);

  const lines =
    lang === undefined
      ? null
      : highlighter.codeToTokensBase(code, { lang, theme: THEME });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        // 折り返しを効かせるため、flex 項目が中身の幅で伸びないようにする。
        minWidth: 0,
        paddingBlock: "1rem",
      }}
    >
      {title === undefined ? null : (
        <div style={{ color: SLIDE_THEME.muted, fontSize: 16 }}>{title}</div>
      )}
      <pre
        style={{
          background: SLIDE_THEME.codeBackground,
          border: `1px solid ${SLIDE_THEME.codeBorder}`,
          borderRadius: "12px",
          color: SLIDE_THEME.color,
          fontFamily: CODE_FONT_FAMILY,
          fontSize,
          lineHeight: 1.55,
          margin: 0,
          overflowWrap: "break-word",
          padding: "24px",
          whiteSpace: "pre-wrap",
        }}
      >
        <code>
          {lines === null
            ? code
            : lines.map((line, lineIndex) => (
                <span key={lineIndex}>
                  {line.map((token, tokenIndex) => (
                    <span key={tokenIndex} style={{ color: token.color }}>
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
