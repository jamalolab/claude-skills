#!/usr/bin/env node
// Creates a new video project from the template.
//   node scripts/new-project.mjs <destination folder>
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const dest = process.argv[2];
if (!dest) {
  console.error("Usage: node new-project.mjs <destination folder>");
  process.exit(1);
}
const template = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "template");
const target = path.resolve(dest);
if (fs.existsSync(target) && fs.readdirSync(target).length > 0) {
  console.error(`Destination is not empty: ${target}`);
  process.exit(1);
}
fs.cpSync(template, target, { recursive: true, filter: (s) => !/[\\/](node_modules|out)([\\/]|$)/.test(path.relative(template, s) ? "/" + path.relative(template, s) : "") });
for (const d of ["public/audio", "public/media", "public/sfx", "timing", "out"]) fs.mkdirSync(path.join(target, d), { recursive: true });
console.log(`Project created at ${target}\nNext: cd into it and run npm install`);
