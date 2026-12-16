import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  access,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
// Node のテストランナーを直接使う（依存を足さない）。
// oxlint-disable-next-line vitest/no-import-node-test
import test from "node:test";
import { promisify } from "node:util";

import {
  createDeck,
  validateDate,
  validateName,
  writeDeck,
} from "../bin/create.mjs";

const scriptPath = path.resolve(import.meta.dirname, "../bin/create.mjs");

// execFile のオーバーロードを promisify の型が拾えず strict-void-return に当たる。
// oxlint-disable-next-line typescript/strict-void-return
const execFileAsync = promisify(execFile);

void test("CLI rejects an invalid name", async () => {
  await assert.rejects(
    execFileAsync(process.execPath, [scriptPath, "Bad Name"], {
      encoding: "utf-8",
    }),
    /英小文字/u
  );
});

void test("validateDate checks format and real dates", () => {
  assert.equal(validateDate("2026-12-16"), true);
  assert.equal(validateDate("2026/12/16"), "YYYY-MM-DD の形式で入れる");
  assert.equal(validateDate("2026-02-30"), "存在しない日付");
});

void test("validateName rejects existing workspace packages and slides", async () => {
  assert.equal(
    await validateName("deck"),
    "@slides/deck は既にパッケージ名として使われている"
  );
  assert.equal(
    await validateName("monorepo"),
    "@slides/monorepo は既にパッケージ名として使われている"
  );
  assert.equal(await validateName("sample"), "slides/sample は既にある");
  assert.equal(
    await validateName("Bad Name"),
    "英小文字・数字・ハイフンだけ（先頭は英小文字か数字）で入れる"
  );
  assert.equal(await validateName("test-new-slide"), true);
});

void test("createDeck restores the lockfile when install throws", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "slides-root-"));
  const lockfilePath = path.join(root, "pnpm-lock.yaml");
  const originalLockfile = "lockfileVersion: '9.0'\n";

  await writeFile(lockfilePath, originalLockfile);

  try {
    await assert.rejects(
      createDeck({
        date: "2026-12-16",
        event: "",
        install: async () => {
          await writeFile(lockfilePath, "changed\n");
          throw new Error("install failed");
        },
        name: "test-deck",
        root,
        title: "Title",
      }),
      /install failed/u
    );
    await assert.rejects(access(path.join(root, "slides", "test-deck")));
    assert.equal(await readFile(lockfilePath, "utf-8"), originalLockfile);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

void test("createDeck restores the lockfile on SIGINT", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "slides-root-"));
  const lockfilePath = path.join(root, "pnpm-lock.yaml");
  const originalLockfile = "lockfileVersion: '9.0'\n";

  await writeFile(lockfilePath, originalLockfile);

  try {
    const status = await createDeck({
      date: "2026-12-16",
      event: "",
      install: async () => {
        await writeFile(lockfilePath, "changed\n");
        process.emit("SIGINT");

        return 0;
      },
      name: "test-deck",
      root,
      title: "Title",
    });

    assert.equal(status, 130);
    await assert.rejects(access(path.join(root, "slides", "test-deck")));
    assert.equal(await readFile(lockfilePath, "utf-8"), originalLockfile);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

void test("createDeck removes the deck and restores the lockfile on failure", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "slides-root-"));
  const lockfilePath = path.join(root, "pnpm-lock.yaml");
  const originalLockfile = "lockfileVersion: '9.0'\n";

  await writeFile(lockfilePath, originalLockfile);

  try {
    const status = await createDeck({
      date: "2026-12-16",
      event: "",
      install: async () => {
        await writeFile(lockfilePath, "changed\n");

        return 1;
      },
      name: "test-deck",
      root,
      title: "Title",
    });

    assert.equal(status, 1);
    await assert.rejects(access(path.join(root, "slides", "test-deck")));
    assert.equal(await readFile(lockfilePath, "utf-8"), originalLockfile);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

void test("writeDeck copies the template and replaces placeholders", async () => {
  const parent = await mkdtemp(path.join(tmpdir(), "slides-template-"));
  const dest = path.join(parent, "test-deck");
  const title = "Talk \"2026\" <Q&A> & 'x'";
  const event = 'Conf "A"';

  try {
    await writeDeck(dest, {
      date: "2026-12-16",
      event,
      name: "test-deck",
      title,
    });

    const packageJson = await readFile(
      path.join(dest, "package.json"),
      "utf-8"
    );

    assert.ok(packageJson.includes('"name": "@slides/test-deck"'));
    assert.ok(packageJson.includes(`"description": ${JSON.stringify(title)}`));

    const index = await readFile(path.join(dest, "src/index.ts"), "utf-8");

    assert.ok(index.includes(`title: ${JSON.stringify(title)}`));
    assert.ok(index.includes('date: "2026-12-16"'));
    assert.ok(index.includes(`event: ${JSON.stringify(event)}`));

    const html = await readFile(path.join(dest, "preview/index.html"), "utf-8");

    assert.ok(html.includes("&#34;2026&#34;"));
    assert.ok(html.includes("&#60;Q&#38;A&#62;"));

    const entries = await readdir(dest, { recursive: true });

    const files = entries.filter((entry) =>
      /\.(?:json|ts|tsx|html)$/u.test(entry)
    );

    const contents = await Promise.all(
      files.map(
        async (entry) => await readFile(path.join(dest, entry), "utf-8")
      )
    );

    for (const content of contents) {
      assert.doesNotMatch(content, /__[A-Z_]+__/u);
    }
  } finally {
    await rm(parent, { recursive: true, force: true });
  }
});
