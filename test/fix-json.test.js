import test from "node:test";
import assert from "node:assert";

import { transformKeys } from "../src/transform.js";

test("snake → camel", () => {
  const input = { user_id: 1, first_name: "Beth" };
  const out = transformKeys(input, { mode: "camel" });

  assert.deepStrictEqual(out, {
    userId: 1,
    firstName: "Beth"
  });
});