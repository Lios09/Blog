import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  getAllPosts,
  getAvailablePostLocales,
  getBlogPath,
  getPostBySlug,
  isPostLocale,
} from "./index.ts";
import {
  getPostSlugs,
  getPostSource,
  resetPostsDirectory,
  setPostsDirectory,
} from "./repository.ts";

function writeMdx(filepath, { title, published = true }) {
  fs.mkdirSync(path.dirname(filepath), { recursive: true });
  fs.writeFileSync(
    filepath,
    `---
title: "${title}"
description: "Description for ${title}"
date: "2026-11-01"
published: ${published}
---

## Intro

Body for ${title}.
`,
  );
}

test("getBlogPath and isPostLocale handle en and zh", () => {
  assert.equal(isPostLocale("en"), true);
  assert.equal(isPostLocale("zh"), true);
  assert.equal(isPostLocale("fr"), false);
  assert.equal(getBlogPath("en"), "/blog");
  assert.equal(getBlogPath("en", "amips"), "/blog/amips");
  assert.equal(getBlogPath("zh"), "/zh/blog");
  assert.equal(getBlogPath("zh", "amips"), "/zh/blog/amips");
});

test("locale-aware repository loads en from .mdx and zh from .zh.mdx", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "blog-locales-"));
  setPostsDirectory(directory);
  t.after(() => {
    resetPostsDirectory();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  writeMdx(path.join(directory, "alpha.mdx"), { title: "Alpha EN" });
  writeMdx(path.join(directory, "alpha.zh.mdx"), { title: "Alpha ZH" });
  writeMdx(path.join(directory, "only-zh.zh.mdx"), { title: "Only ZH" });
  writeMdx(path.join(directory, "draft-zh.zh.mdx"), {
    title: "Draft ZH",
    published: false,
  });

  assert.deepEqual(getPostSlugs("en"), ["alpha"]);
  assert.deepEqual(getPostSlugs("zh").sort(), ["alpha", "draft-zh", "only-zh"]);

  const enPost = getPostBySlug("alpha");
  const zhPost = getPostBySlug("alpha", "zh");

  assert.equal(enPost?.locale, "en");
  assert.equal(enPost?.url, "/blog/alpha");
  assert.equal(enPost?.metadata.title, "Alpha EN");

  assert.equal(zhPost?.locale, "zh");
  assert.equal(zhPost?.url, "/zh/blog/alpha");
  assert.equal(zhPost?.metadata.title, "Alpha ZH");

  assert.deepEqual(getAvailablePostLocales("alpha"), ["en", "zh"]);
  assert.deepEqual(getAvailablePostLocales("only-zh"), ["zh"]);
  assert.deepEqual(getAvailablePostLocales("draft-zh"), []);

  assert.equal(getAllPosts("en").length, 1);
  assert.equal(getAllPosts("zh").length, 2);
});

test("missing translations and traversal slugs return empty/null safely", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "blog-no-zh-"));
  setPostsDirectory(directory);
  t.after(() => {
    resetPostsDirectory();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  writeMdx(path.join(directory, "hello.mdx"), { title: "Hello EN" });

  assert.deepEqual(getPostSlugs("zh"), []);
  assert.equal(getPostSource("hello", "zh"), null);
  assert.equal(getPostSource("../hello", "zh"), null);
});
