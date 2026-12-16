// Copies the default open-licensed fonts (SIL OFL 1.1) from node_modules into public/fonts.
import fs from "fs";
import path from "path";

const files = [
  ["@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2", "archivo-wide.woff2"],
  ["@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2", "jetbrains-mono-latin-500-normal.woff2"],
];
fs.mkdirSync("public/fonts", { recursive: true });
for (const [from, to] of files) {
  const src = path.join("node_modules", from);
  if (!fs.existsSync(src)) {
    console.error(`Font not found: ${src}. Run npm install first.`);
    process.exit(1);
  }
  fs.copyFileSync(src, path.join("public/fonts", to));
}
console.log("Fonts ready in public/fonts");
