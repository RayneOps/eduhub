import { build } from "esbuild";
import { mkdirSync, rmSync, copyFileSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const f of ["space-grotesk", "inter"]) {
  const base = "node_modules/@fontsource-variable/" + f;
  copyFileSync(
    base + "/files/" + f + "-latin-wght-normal.woff2",
    "dist/" + f + ".woff2",
  );
  copyFileSync(base + "/LICENSE", "dist/" + f + ".txt");
}
for (const f of ["site.css", "app.js", "shop.js", "shop.svg", "brand.svg"])
  copyFileSync("release/" + f, "dist/" + f);
copyFileSync("src/design-system/tokens.css", "dist/tokens.css");
const options = {
  bundle: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
};
await build({
  ...options,
  entryPoints: ["release/arcade.jsx"],
  outfile: "dist/arcade.js",
  minify: true,
});
await build({
  ...options,
  entryPoints: ["release/pages.jsx"],
  platform: "node",
  packages: "external",
  outfile: "dist-generator.cjs",
});
try {
  await import("../dist-generator.cjs");
} finally {
  rmSync("dist-generator.cjs");
}
