import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
const dir = "public/campus-kiosk";
mkdirSync(dir, { recursive: true });
for (const f of ["shop.svg", "shop.js", "site.css"])
  copyFileSync("release/" + f, dir + "/" + f);
copyFileSync("src/design-system/tokens.css", dir + "/tokens.css");
for (const f of ["space-grotesk", "inter"])
  copyFileSync(
    "node_modules/@fontsource-variable/" +
      f +
      "/files/" +
      f +
      "-latin-wght-normal.woff2",
    dir + "/" + f + ".woff2",
  );
writeFileSync(
  dir + "/index.html",
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Campus Kiosk | RayneOps EduHub</title><link rel="canonical" href="https://eduhub.rayneops.dev/play/campus-kiosk"><link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="site.css"></head><body><main class="wrap" style="padding-block:24px"><a href="/play">← Arcade</a><h1>Campus Kiosk</h1><div id="shop"></div></main><script src="shop.js"></script></body></html>',
);
