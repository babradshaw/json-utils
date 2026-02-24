#!/usr/bin/env node

import fs from "fs";
import JSON5 from "json5";

/* -------------------- Usage -------------------- */

function usage() {
  console.log(`
Usage:
  fix-json <input-file> [options]

Options:
  -w, --write           Overwrite input file
  -b, --backup          Create .bak backup before overwrite
  -m, --minify          Output minified JSON

Key conversion:
  -c, --camel           Convert keys to camelCase
  -k, --kebab           Convert keys to kebab-case
  --pascal              Convert keys to PascalCase
  --only <path>         Convert keys only under given path
  --keys-only           Convert object keys only (default)

Other:
  -h, --help            Show help

Examples:
  fix-json input.json > output.json
  fix-json input.json -w -c
  fix-json input.json -w --kebab
  fix-json input.json -c --only data.users
`);
}

/* -------------------- Case Helpers -------------------- */

function snakeToCamel(str) {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function toKebab(str) {
  return snakeToCamel(str)
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();
}

function toPascal(str) {
  const camel = snakeToCamel(str);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

function transformKey(key, mode) {
  switch (mode) {
    case "camel":
      return snakeToCamel(key);
    case "kebab":
      return toKebab(key);
    case "pascal":
      return toPascal(key);
    default:
      return key;
  }
}

/* -------------------- Recursive Transformer -------------------- */

function convertKeys(obj, mode) {
  if (Array.isArray(obj)) {
    return obj.map(v => convertKeys(v, mode));
  }

  if (obj !== null && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [
        transformKey(key, mode),
        convertKeys(value, mode)
      ])
    );
  }

  return obj;
}

/* -------------------- Path Filtering -------------------- */

function convertAtPath(obj, path, mode) {
  const parts = path.split(".");

  function walk(current, idx) {
    if (!current || typeof current !== "object") return;

    if (idx === parts.length) {
      const converted = convertKeys(current, mode);
      Object.keys(current).forEach(k => delete current[k]);
      Object.assign(current, converted);
      return;
    }

    walk(current[parts[idx]], idx + 1);
  }

  walk(obj, 0);
  return obj;
}

/* -------------------- CLI Logic -------------------- */

const args = process.argv.slice(2);

if (!args.length || args.includes("-h") || args.includes("--help")) {
  usage();
  process.exit(0);
}

const inputFile = args.find(a => !a.startsWith("-"));

if (!inputFile) {
  console.error("❌ No input file provided");
  usage();
  process.exit(1);
}

const write = args.includes("-w") || args.includes("--write");
const backup = args.includes("-b") || args.includes("--backup");
const minify = args.includes("-m") || args.includes("--minify");
const camel = args.includes("-c") || args.includes("--camel");
const kebab = args.includes("-k") || args.includes("--kebab");
const pascal = args.includes("--pascal");

const onlyIndex = args.findIndex(a => a === "--only");
const onlyPath = onlyIndex !== -1 ? args[onlyIndex + 1] : null;

const mode = camel ? "camel" : kebab ? "kebab" : pascal ? "pascal" : null;

try {
  const input = fs.readFileSync(inputFile, "utf8");
  let parsed = JSON5.parse(input);

  if (mode) {
    if (onlyPath) {
      parsed = convertAtPath(parsed, onlyPath, mode);
    } else {
      parsed = convertKeys(parsed, mode);
    }
  }

  const output = JSON.stringify(parsed, null, minify ? 0 : 2);

  if (write) {
    if (backup) fs.copyFileSync(inputFile, inputFile + ".bak");
    fs.writeFileSync(inputFile, output);
  } else {
    process.stdout.write(output);
  }

} catch (err) {
  console.error("❌ Failed:");
  console.error(err.message);
  process.exit(1);
}