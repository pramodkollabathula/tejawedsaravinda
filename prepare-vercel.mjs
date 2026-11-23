import { readFile, writeFile } from 'node:fs/promises';

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
if (host) {
  const origin = new URL('https://' + host).origin;
  for (const page of ['index.html', 'te.html']) {
    const file = new URL('./dist/' + page, import.meta.url);
    const html = await readFile(file, 'utf8');
    await writeFile(file, html.replace(/(<meta property="og:(?:image|url)" content=")https?:\/\/[^/"]+/g, '$1' + origin));
  }
}
