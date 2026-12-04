// Checks that every customer has both images, and that every customer image
// belongs to a customer. Run with: npm run check:data
// Needs Node 22.18+ (it imports the TypeScript data file directly).
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { customers } from "../lib/data/customers.ts";

const publicDir = fileURLToPath(new URL("../public/", import.meta.url));
const files = new Set(readdirSync(publicDir));
const names = Object.keys(customers);

// Images in public/ that aren't customer pictures.
const otherImages = new Set(["Customer_Cravings_Returns_Logo.png"]);

const problems = [];

for (const name of names) {
  for (const file of [`${name}.png`, `${name}_Order.png`]) {
    if (!files.has(file)) problems.push(`Missing image: public/${file}`);
  }
}

const expected = new Set(names.flatMap((n) => [`${n}.png`, `${n}_Order.png`]));
for (const file of files) {
  if (!expected.has(file) && !otherImages.has(file)) {
    problems.push(`Image with no matching customer: public/${file}`);
  }
}

if (problems.length > 0) {
  console.error(`Customer data check failed (${problems.length}):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`Customer data OK: ${names.length} customers, all images present.`);
