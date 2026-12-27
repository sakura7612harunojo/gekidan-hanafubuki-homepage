import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const home = readFileSync("app/page.tsx", "utf8");

test("トップページで公開中のお知らせを最新3件取得する", () => {
  assert.match(home, /\.from\(["']news["']\)/);
  assert.match(home, /\.eq\(["']status["'],\s*["']published["']\)/);
  assert.match(home, /\.order\(["']published_at["'],\s*\{\s*ascending:\s*false\s*\}\)/);
  assert.match(home, /\.limit\(3\)/);
});

test("トップページにお知らせ一覧へのリンクを表示する", () => {
  assert.match(home, /href=["']\/news["']/);
  assert.match(home, /お知らせ一覧を見る/);
});

import { formatNewsDate } from "../lib/date.ts";

test("お知らせの掲載日時を日本時間の日付として表示する", () => {
  assert.equal(formatNewsDate("2026-12-25T15:09:10.049306+00:00"), "2026.12.26");
  assert.equal(formatNewsDate("2026-12-25T14:59:59Z"), "2026.12.25");
  assert.match(home, /formatNewsDate\(item.published_at\)/);
  assert.match(readFileSync("app/news/page.tsx", "utf8"), /formatNewsDate\(item.published_at\)/);
});
