// Gera public/og-image.jpg (1200x630) a partir de og-image.html.
// Uso: node scripts/og-image/gerar.mjs
import puppeteer from "puppeteer";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const saida = path.resolve(dir, "../../public/og-image.jpg");

const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.goto(pathToFileURL(path.join(dir, "og-image.html")).href, { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: saida, type: "jpeg", quality: 90 });
await browser.close();
console.log("ok", saida);
