// Checks that the plugin manifests in this repository agree with each other, and that the
// Google Antigravity one meets https://antigravity.google/docs/build-plugins.
// No network: run with `node test/plugins.mjs`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const json = (p) => JSON.parse(readFileSync(path(p), "utf8"));
let passed = 0;
const test = (name, fn) => {
  fn();
  passed += 1;
  console.log(`ok   ${name}`);
};

const agy = json(".antigravity-plugin/plugin.json");
const portable = json("plugin.json");

test("every manifest has the same version", () => {
  for (const v of [agy.version, portable.version, json("server.json").version, json("claude-plugin/.claude-plugin/plugin.json").version]) {
    assert.equal(v, json("package.json").version);
  }
});

test("the Antigravity manifest has the fields the Marketplace needs, and no others", () => {
  const allowed = ["$schema", "name", "displayName", "description", "version", "disabled", "logo", "suggestedPrompts", "skills", "author", "homepage", "repository", "license", "keywords", "extensions"];
  assert.deepEqual(Object.keys(agy).filter((k) => !allowed.includes(k)), []);
  assert.equal(agy.$schema, "https://antigravity.google/schemas/v1/plugin.json");
  assert.match(agy.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.equal(agy.name, portable.name);
  assert.match(agy.version, /^\d+\.\d+\.\d+$/);
  for (const k of ["displayName", "description", "license"]) assert.ok(agy[k].trim(), k);
  assert.ok(agy.author.name && agy.author.url.startsWith("https://"));
  for (const k of ["homepage", "repository"]) assert.ok(agy[k].startsWith("https://"), k);
  assert.ok(agy.suggestedPrompts.length >= 1 && agy.suggestedPrompts.length <= 3);
  for (const p of agy.suggestedPrompts) assert.match(p, /\S/);
  for (const k of agy.keywords) assert.equal(k, k.toLowerCase());
});

test("the logo is a square SVG of at least 128 pixels with about 10% clear space all round", () => {
  const svg = readFileSync(path(agy.logo), "utf8");
  const num = (tag, name) => Number(svg.match(new RegExp(`<${tag}[^>]* ${name}="([\\d.]+)"`))[1]);
  const size = num("svg", "width");
  assert.equal(size, num("svg", "height"));
  assert.ok(size >= 128);
  for (const [at, length] of [["x", "width"], ["y", "height"]]) {
    const start = num("rect", at);
    const end = size - start - num("rect", length);
    for (const gap of [start, end]) assert.ok(gap / size >= 0.09 && gap / size <= 0.12, `${gap} of ${size}`);
  }
});

test("one hosted server at one address, with no key or headers in any file", () => {
  const url = "https://precleared.dev/mcp";
  assert.deepEqual(json("mcp_config.json").mcpServers, { precleared: { url } });
  assert.deepEqual(json("mcp.json").mcpServers, { precleared: { type: "streamable-http", url } });
  assert.deepEqual(json(".mcp.json").mcpServers, { precleared: { type: "http", url } });
});

test("the skill's name matches its folder and its description fits Antigravity's limit", () => {
  const front = readFileSync(path("skills/cold-email-check/SKILL.md"), "utf8").split("---")[1];
  assert.equal(front.match(/^name: (.*)$/m)[1], "cold-email-check");
  const description = front.match(/^description: (.*)$/m)[1];
  assert.ok(description.length >= 1 && description.length <= 1024);
});

console.log(`\n${passed} checks passed`);
