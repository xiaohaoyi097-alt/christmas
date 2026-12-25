import { build } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const { output } = await build({
  publicDir: false,
  build: {
    write: false,
    rollupOptions: { input: resolve('src/main.js'), output: { inlineDynamicImports: true } },
  },
});
const script = output.find(asset => asset.type === 'chunk').code;
const css = output.find(asset => asset.fileName.endsWith('.css')).source;
const html = (await readFile('editor.html', 'utf8'))
  .replace('<head>', '<head>\n  <base href="https://xiaohaoyi097-alt.github.io/christmas/" />')
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace('<script type="module" src="/src/main.js"></script>', () =>
    '<script type="module">' + script.replace(/<\/script/gi, '<\\/script') + '</script>');
await writeFile(process.argv[2] || 'XHY-Editor.html', html);
