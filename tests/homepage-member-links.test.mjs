import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { getJapanDateParts } from "../lib/date.ts";

const home = readFileSync("app/page.tsx", "utf8");
const section = home.match(/<section className="section" id="member-links">[\s\S]*?<\/section>/)[0];
const compiled = ts.transpile(`return (${section});`, { jsx: ts.JsxEmit.React, jsxFactory: "createElement", jsxFragmentFactory: "Fragment" });
const renderLinks = (today) => new Function("today", "createElement", "Fragment", compiled)(today, createElement, Fragment);
const destination = "https://sites.google.com/view/gekidanhanafubuki/%E3%83%9B%E3%83%BC%E3%83%A0?authuser=0";

test("日本時間の年末は既存2リンクと移行案内を表示する", () => {
  const html = renderToStaticMarkup(renderLinks(getJapanDateParts(new Date("2026-12-31T14:59:59.999Z")), createElement));
  assert.match(html, /会員限定予約/);
  assert.match(html, /劇団花吹雪ファンクラブ/);
  assert.ok(html.includes(`href="${destination}"`));
  assert.match(html, /2027年からの予約・友の会はこちら/);
});

test("日本時間の元日0時から新リンクだけを表示する", () => {
  const html = renderToStaticMarkup(renderLinks(getJapanDateParts(new Date("2026-12-31T15:00:00.000Z")), createElement));
  assert.doesNotMatch(html, /会員限定予約|劇団花吹雪ファンクラブ|2027年からの/);
  assert.ok(html.includes(`href="${destination}"`));
  assert.match(html, /予約・友の会はこちら/);
});

test("トップページに会員限定予約リンクがある", () => {
  assert.match(
    home,
    /https:\/\/select-type\.com\/member\/login\/\?mi=kugQA_2_3CY&w_flg=0/
  );
  assert.match(home, /会員限定予約/);
});

test("トップページに劇団花吹雪ファンクラブリンクがある", () => {
  assert.match(
    home,
    /https:\/\/gekidanhanafubuki\.amebaownd\.com/
  );
  assert.match(home, /劇団花吹雪ファンクラブ/);
});
