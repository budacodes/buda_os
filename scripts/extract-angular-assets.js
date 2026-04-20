import fs from "fs";
import path from "path";

const htmlPath = path.resolve(
  "./angular-paint/dist/angular-paint/browser/index.html"
);

const distDir = path.resolve(
  "./angular-paint/dist/angular-paint/browser"
);

const outputDir = path.resolve("./public/angular");

// ✅ garante que a pasta existe
fs.mkdirSync(outputDir, { recursive: true });

// ✅ copia os arquivos do Angular
fs.cpSync(distDir, outputDir, { recursive: true });

// ✅ lê o index.html
const html = fs.readFileSync(htmlPath, "utf-8");

// ✅ extrai os arquivos
const jsMatch = html.match(/src="(main-.*?\.js)"/);
const cssMatch = html.match(/href="(styles-.*?\.css)"/);

const manifest = {
  js: jsMatch?.[1] || null,
  css: cssMatch?.[1] || null,
};

// ✅ escreve o manifest
fs.writeFileSync(
  path.join(outputDir, "manifest.json"),
  JSON.stringify(manifest, null, 2)
);

console.log("✅ Manifest gerado:", manifest);