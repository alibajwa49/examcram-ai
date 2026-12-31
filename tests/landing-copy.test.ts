import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("the landing page does not promise zero hallucinations", () => {
  expect(readFileSync("app/page.tsx", "utf8")).not.toMatch(/no hallucinations/i);
});
