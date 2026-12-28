// Copies src/ to dist/ and writes the deployed commit into every page's flowdex-commit tag.
// Netlify sets COMMIT_REF during its build. Locally the tag keeps the value "local".
// No dependencies, so the first Netlify build stays fast.

import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = join(root, 'src');
const dist = join(root, 'dist');
const PLACEHOLDER = '<meta name="flowdex-commit" content="local" />';

/** @param {string | undefined} value */
export function commitRef(value) {
  return value && /^[0-9a-f]{7,40}$/i.test(value) ? value.toLowerCase() : 'local';
}

/** @param {string} dir @returns {AsyncGenerator<string>} */
async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

async function build() {
  const ref = commitRef(process.env.COMMIT_REF);
  await rm(dist, { recursive: true, force: true });
  await cp(src, dist, { recursive: true });

  for await (const file of htmlFiles(dist)) {
    const html = await readFile(file, 'utf8');
    if (!html.includes(PLACEHOLDER)) {
      throw new Error(`${file} is missing ${PLACEHOLDER}. Every page needs the commit tag.`);
    }
    await writeFile(file, html.replace(PLACEHOLDER, PLACEHOLDER.replace('local', ref)));
  }
  console.log(`Built dist/ for commit ${ref}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await build();
}
