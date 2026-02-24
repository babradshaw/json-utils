import fs from "fs";
import JSON5 from "json5";
import clipboard from "clipboardy";
import { diffLines } from "diff";
import { transformKeys } from "./transform.js";
import { validateSchema } from "./schema.js";
import { parseArgs, usage } from "./utils.js";

const args = parseArgs(process.argv.slice(2));

if (args.help || !args.file) {
  usage();
  process.exit(args.file ? 0 : 1);
}

const input = fs.readFileSync(args.file, "utf8");
const original = input;

let data = JSON5.parse(input);

if (args.mode) {
  data = transformKeys(data, args);
}

if (args.schema) {
  validateSchema(data, args.schema);
}

const output = JSON.stringify(data, null, args.minify ? 0 : 2);

if (args.diff) {
  const diff = diffLines(original, output);
  diff.forEach(p => {
    const color = p.added ? "\x1b[32m" : p.removed ? "\x1b[31m" : "\x1b[0m";
    process.stdout.write(color + p.value + "\x1b[0m");
  });
  process.exit(0);
}

if (args.clipboard) {
  clipboard.writeSync(output);
  console.log("📋 Copied to clipboard");
  process.exit(0);
}

if (args.write) {
  if (args.backup) fs.copyFileSync(args.file, args.file + ".bak");
  fs.writeFileSync(args.file, output);
} else {
  process.stdout.write(output);
}