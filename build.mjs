import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
async function read(path, encoding) {
  const content = await readFile(resolve(root, path), encoding);
  return encoding ? content.replace(/\r\n/g, '\n') : content;
}
const inline = async (path, type) => `data:${type};base64,${(await read(path)).toString('base64')}`;
const fill = (template, values) => template.replace(/\{\{([A-Z]+)\}\}/g, (_, key) => {
  if (!(key in values)) throw new Error(`Unknown build token ${key}`);
  return values[key];
});
const fontFiles = {
  INTER: '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  DISPLAY: '@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  MONO: '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
};
const fonts = Object.fromEntries(await Promise.all(Object.entries(fontFiles).map(async ([name, file]) => [
  name, await inline(`node_modules/${file}`, 'font/woff2'),
])));
const assets = Object.fromEntries(await Promise.all(['portrait', 'stms', 'tender', 'triplus'].map(async (name) => [
  name, await inline(`src/assets/${name}.webp`, 'image/webp'),
])));
assets.resume = await inline('CV/CV.pdf', 'application/pdf');

const { outputFiles } = await build({
  entryPoints: [resolve(root, 'src/App.jsx')],
  bundle: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  minify: true,
  target: 'es2022',
  legalComments: 'inline',
  define: { 'process.env.NODE_ENV': '"production"' },
});
const page = fill(await read('src/index.template.html', 'utf8'), {
  STYLE: [fill(await read('src/style.css', 'utf8'), fonts), await read('src/gallery.css', 'utf8'), await read('src/credential.css', 'utf8')].join('\n'),
  ASSETS: JSON.stringify(assets),
  SCRIPT: outputFiles[0].text.replace(/<\/script/gi, '<\\/script'),
});

await writeFile(resolve(root, 'index.html'), page);
console.log(`Built GitHub Pages entry (${Math.round(Buffer.byteLength(page) / 1024)} KB).`);
