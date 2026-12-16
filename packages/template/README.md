# @slides/template

`pnpm new` が新しいスライドを作るときに複製する雛形。`deck/` の中身がそのまま `slides/<name>/` にコピーされ、 `__NAME__` / `__TITLE__` / `__TITLE_HTML__` / `__DATE__` / `__EVENT__` が置き換わる。

`pnpm new` を引数なしで呼ぶと `@inquirer/prompts` でスライド名・タイトル・日付・イベント名を対話入力する。`pnpm new <name> [title]` は同じ値を引数から取って非対話で作り、日付は今日・イベント名は空にする。

このパッケージはワークスペースに含めない（`pnpm-workspace.yaml` の `!packages/template`）。雛形を本物のデッキとしてビルド・型検査・knip の対象にしないため。書き方を変えるときは `deck/` を直接直す。

`pnpm test` が `bin/create.mjs` の検証・置換処理・失敗時の後片付けを検査する。
