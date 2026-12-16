#!/usr/bin/env node
import { spawn } from "node:child_process";
import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { input } from "@inquirer/prompts";

const templateDir = path.resolve(import.meta.dirname, "../deck");
const repoRoot = path.resolve(import.meta.dirname, "../../..");
const slidesDir = path.join(repoRoot, "slides");

const slugPattern = /^[a-z0-9][a-z0-9-]*$/u;
const datePattern = /^\d{4}-\d{2}-\d{2}$/u;

const today = () => Temporal.Now.plainDateISO().toString();

/**
 * @param {string} value 入力された日付
 * @returns {boolean | string} 検証結果
 */
const validateDate = (value) => {
  if (!datePattern.test(value)) {
    return "YYYY-MM-DD の形式で入れる";
  }

  try {
    Temporal.PlainDate.from(value);
  } catch {
    return "存在しない日付";
  }

  return true;
};

/**
 * @param {string} target 存在を確かめるパス
 * @returns {Promise<boolean>} 存在するか
 */
const exists = async (target) => {
  try {
    await access(target);

    return true;
  } catch {
    return false;
  }
};

/**
 * @param {string} source 複製元のファイル
 * @param {string} target 複製先のファイル
 * @param {Map<string, string>} values 置換するトークンと値
 * @returns {Promise<void>}
 */
const copyFile = async (source, target, values) => {
  const content = await readFile(source, "utf-8");

  const replaced = content.replaceAll(
    /__[A-Z_]+__/gu,
    (token) => values.get(token) ?? token
  );

  await writeFile(target, replaced);
};

/**
 * @param {string} from 複製元のディレクトリ
 * @param {string} to 複製先のディレクトリ
 * @param {Map<string, string>} values 置換するトークンと値
 * @returns {Promise<void>}
 */
const copy = async (from, to, values) => {
  const [, entries] = await Promise.all([
    mkdir(to, { recursive: true }),
    readdir(from, { withFileTypes: true }),
  ]);

  await Promise.all(
    // 非 async の map コールバックが Promise を返す。
    // oxlint-disable-next-line typescript/promise-function-async
    entries.map((entry) => {
      const source = path.join(from, entry.name);
      const target = path.join(to, entry.name);

      return entry.isDirectory()
        ? copy(source, target, values)
        : copyFile(source, target, values);
    })
  );
};

/**
 * @param {string} value 入力されたスライド名
 * @returns {Promise<boolean | string>} 検証結果
 */
const validateName = async (value) => {
  if (!slugPattern.test(value)) {
    return "英小文字・数字・ハイフンだけ（先頭は英小文字か数字）で入れる";
  }

  if (await exists(path.join(slidesDir, value))) {
    return `slides/${value} は既にある`;
  }

  return true;
};

const ask = async () => {
  const name = await input({
    message: "スライド名（ディレクトリ・パッケージ名）",
    required: true,
    validate: validateName,
  });

  const title = await input({
    message: "タイトル",
    default: name,
    required: true,
  });

  // 対話プロンプトなので順番に聞く。
  // oxlint-disable-next-line react-doctor/server-sequential-independent-await
  const date = await input({
    message: "日付 (YYYY-MM-DD)",
    default: today(),
    validate: validateDate,
  });

  const event = await input({
    message: "イベント名（空でOK）",
    default: "",
  });

  return { date, event, name, title };
};

const scaffold = async () => {
  const [name, ...titleParts] = process.argv.slice(2);

  if (name !== undefined) {
    const error = await validateName(name);

    if (error !== true) {
      console.error(`${error}: ${name}`);
      process.exit(1);
    }

    return {
      date: today(),
      event: "",
      name,
      title: titleParts.join(" ") || name,
    };
  }

  return await ask();
};

/**
 * @returns {Promise<number>} 終了コード
 */
const installDependencies = async () => {
  const child = spawn("pnpm", ["install"], {
    cwd: repoRoot,
    stdio: "inherit",
  });

  // spawn はイベントベースなので Promise に包む。
  /** @type {Promise<number>} */
  // oxlint-disable-next-line promise/avoid-new
  const finished = new Promise((resolve, reject) => {
    child.on("error", (error) => {
      reject(error);
    });
    child.on("close", (exitCode) => {
      resolve(exitCode ?? 1);
    });
  });

  const exitCode = await finished;

  return exitCode;
};

const main = async () => {
  const { date, event, name, title } = await scaffold();
  const dest = path.join(slidesDir, name);

  if (await exists(dest)) {
    console.error(`既に存在する: slides/${name}`);
    process.exit(1);
  }

  const values = new Map([
    ["__DATE__", date],
    ["__EVENT__", JSON.stringify(event).slice(1, -1)],
    ["__NAME__", name],
    // JSON / TS の文字列リテラルと HTML の両方で壊れないようにエスケープする。
    ["__TITLE__", JSON.stringify(title).slice(1, -1)],
    [
      "__TITLE_HTML__",
      title.replaceAll(/[&<>"']/gu, (char) => `&#${char.codePointAt(0)};`),
    ],
  ]);

  await copy(templateDir, dest, values);

  const status = await installDependencies();

  if (status !== 0) {
    console.error("pnpm install に失敗した。直してから手で実行する");
    process.exit(status);
  }

  console.log(`
slides/${name} を作った。

  pnpm --filter @slides/${name} preview
  pnpm --filter @slides/${name} pdf
`);
};

try {
  await main();
} catch (error) {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.error("中止した");
    process.exit(1);
  }

  throw error;
}
