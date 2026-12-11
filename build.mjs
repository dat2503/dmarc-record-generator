import { copyFile, mkdir, rm } from 'node:fs/promises';

const files = [
  'index.html', 'styles.css', 'app.mjs', 'generator.mjs',
  'robots.txt', 'sitemap.xml', 'llms.txt'
];

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
await Promise.all(files.map(file => copyFile(file, `dist/${file}`)));
