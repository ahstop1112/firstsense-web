/**
 * Content-layer tests (no browser). Each case copies /content + /public/images
 * into a temp dir, breaks one thing, and asserts the loader rejects it with a
 * message that points at the right file and field.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { z } from "zod";
import { ContentError, loadContent } from "../../src/content/load";
import { exportableSchemas } from "../../src/content/schema";

const ROOT = path.resolve(__dirname, "../..");

function sandbox(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "content-"));
  fs.cpSync(path.join(ROOT, "content"), path.join(dir, "content"), { recursive: true });
  fs.cpSync(path.join(ROOT, "public/images"), path.join(dir, "public/images"), { recursive: true });
  return dir;
}

function edit(dir: string, rel: string, fn: (json: any) => void) {
  const file = path.join(dir, "content", rel);
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  fn(json);
  fs.writeFileSync(file, JSON.stringify(json));
}

function expectIssue(dir: string, pattern: RegExp) {
  try {
    loadContent({ rootDir: dir });
  } catch (e) {
    expect(e).toBeInstanceOf(ContentError);
    expect((e as ContentError).issues.join("\n")).toMatch(pattern);
    return;
  }
  throw new Error(`expected content to be rejected with ${pattern}`);
}

const firstProject = () => fs.readdirSync(path.join(ROOT, "content/projects")).find((f) => f.endsWith(".json"))!;

test("repository content is valid", () => {
  const c = loadContent({ rootDir: ROOT });
  expect(c.categories.length).toBeGreaterThan(0);
  expect(c.projects.length).toBeGreaterThan(0);
});

test("generated /schemas are up to date (run `npm run content:schema`)", () => {
  for (const [name, schema] of Object.entries(exportableSchemas)) {
    const expected = { title: name, ...z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) };
    const actual = JSON.parse(fs.readFileSync(path.join(ROOT, "schemas", `${name}.schema.json`), "utf8"));
    expect(actual, name).toEqual(expected);
  }
});

test("rejects a missing translation", () => {
  const dir = sandbox();
  const f = firstProject();
  edit(dir, `projects/${f}`, (j) => delete j.title.en);
  expectIssue(dir, new RegExp(`projects/${f} → title\\.en`));
});

test("rejects an empty translation", () => {
  const dir = sandbox();
  edit(dir, "categories.json", (j) => (j.categories[0].title.zh = "   "));
  expectIssue(dir, /categories\.json → categories\.0\.title\.zh/);
});

test("rejects unknown fields (typos)", () => {
  const dir = sandbox();
  edit(dir, `projects/${firstProject()}`, (j) => (j.summery = j.summary));
  expectIssue(dir, /summery/);
});

test("rejects a project whose template doesn't match its category", () => {
  const dir = sandbox();
  const f = firstProject();
  edit(dir, `projects/${f}`, (j) => {
    j.details = { template: j.details.template === "online" ? "print" : "online", deliverables: [{ zh: "x", en: "x" }], specs: [{ label: { zh: "a", en: "a" }, value: { zh: "b", en: "b" } }] };
    if (j.details.template === "online") delete j.details.specs;
    else delete j.details.deliverables;
  });
  expectIssue(dir, /details\.template: category ".+" uses/);
});

test("rejects template-specific fields on the wrong template", () => {
  const dir = sandbox();
  const f = fs
    .readdirSync(path.join(dir, "content/projects"))
    .find((x) => JSON.parse(fs.readFileSync(path.join(dir, "content/projects", x), "utf8")).details.template === "print")!;
  edit(dir, `projects/${f}`, (j) => (j.details.venue = { zh: "x", en: "x" }));
  expectIssue(dir, /details.*venue/);
});

test("rejects an unknown subcategory", () => {
  const dir = sandbox();
  edit(dir, `projects/${firstProject()}`, (j) => (j.subcategory = "not-a-sub"));
  expectIssue(dir, /subcategory: "not-a-sub" not in/);
});

test("rejects an unknown category", () => {
  const dir = sandbox();
  edit(dir, `projects/${firstProject()}`, (j) => (j.category = "nope"));
  expectIssue(dir, /unknown category "nope"/);
});

test("rejects filename ≠ slug", () => {
  const dir = sandbox();
  const f = firstProject();
  fs.renameSync(path.join(dir, "content/projects", f), path.join(dir, "content/projects", `renamed.json`));
  expectIssue(dir, /renamed\.json: filename must match slug/);
});

test("rejects duplicate subcategory slugs", () => {
  const dir = sandbox();
  edit(dir, "categories.json", (j) => j.categories[0].subcategories.push({ ...j.categories[0].subcategories[0] }));
  expectIssue(dir, /duplicate subcategory slug/);
});

test("rejects non-kebab-case slugs", () => {
  const dir = sandbox();
  edit(dir, "categories.json", (j) => (j.categories[0].slug = "Printing Stuff"));
  expectIssue(dir, /kebab-case/);
});

test("rejects missing image files", () => {
  const dir = sandbox();
  const f = firstProject();
  edit(dir, `projects/${f}`, (j) => (j.cover.src = "/images/missing.jpg"));
  expectIssue(dir, /image not found in \/public: \/images\/missing\.jpg/);
});

test("rejects invalid dates", () => {
  const dir = sandbox();
  edit(dir, `projects/${firstProject()}`, (j) => (j.publishedAt = "15/11/2026"));
  expectIssue(dir, /→ publishedAt:/);
});

test("rejects invalid site URL", () => {
  const dir = sandbox();
  edit(dir, "site.json", (j) => (j.url = "not a url"));
  expectIssue(dir, /site\.json → url:/);
});

test("rejects malformed JSON with the file name", () => {
  const dir = sandbox();
  fs.writeFileSync(path.join(dir, "content/pages/about.json"), "{ nope");
  expectIssue(dir, /pages\/about\.json:/);
});
