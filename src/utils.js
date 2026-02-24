export function parseArgs(args) {
  const res = {
    file: args.find(a => !a.startsWith("-")),
    write: args.includes("-w"),
    backup: args.includes("-b"),
    minify: args.includes("-m"),
    diff: args.includes("--diff"),
    clipboard: args.includes("--clipboard"),
    help: args.includes("-h")
  };

  if (args.includes("-c") || args.includes("--camel")) res.mode = "camel";
  if (args.includes("-k") || args.includes("--kebab")) res.mode = "kebab";
  if (args.includes("-p") || args.includes("--pascal")) res.mode = "pascal";

  const onlyIndex = args.indexOf("--only");
  if (onlyIndex !== -1) res.only = args[onlyIndex + 1];

  const schemaIndex = args.indexOf("--schema");
  if (schemaIndex !== -1) res.schema = args[schemaIndex + 1];

  return res;
}

export function usage() {
  console.log(`
fix-json <file> [options]

Core:
  -w              overwrite file
  -b              backup before overwrite
  -m              minify output

Key Transform:
  -c, --camel     camelCase
  -k, --kebab     kebab-case
  -p, --pascal    PascalCase
  --only <path>   only convert at path (e.g. data.users)

Validation:
  --schema file   validate JSON schema

Output:
  --diff          show diff only
  --clipboard     copy to clipboard

Examples:
  fix-json file.json -c --diff
  fix-json file.json -w -b --schema schema.json
`);
}