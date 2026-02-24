import fs from "fs";
import Ajv from "ajv";

export function validateSchema(data, schemaFile) {
  const ajv = new Ajv({ allErrors: true });
  const schema = JSON.parse(fs.readFileSync(schemaFile, "utf8"));
  const validate = ajv.compile(schema);

  if (!validate(data)) {
    console.error("❌ Schema validation failed:");
    console.error(validate.errors);
    process.exit(1);
  }
}