/** `npm run content:schema` — exports zod schemas to /schemas/*.schema.json for editor autocomplete. */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { exportableSchemas } from "../src/content/schema";

const outDir = path.join(process.cwd(), "schemas");
fs.mkdirSync(outDir, { recursive: true });

for (const [name, schema] of Object.entries(exportableSchemas)) {
  const json = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" });
  const file = path.join(outDir, `${name}.schema.json`);
  fs.writeFileSync(file, JSON.stringify({ title: name, ...json }, null, 2) + "\n");
  console.log(`wrote schemas/${name}.schema.json`);
}
