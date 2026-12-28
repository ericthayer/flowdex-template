// Fails when a design value appears outside src/tokens.css.
// Allowed everywhere else: var(--token), 0, percentages, fr, unitless numbers, keywords,
// and lengths inside @media or @container conditions (CSS cannot read tokens there).

import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const TOKENS_FILE = 'src/tokens.css';

const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const LENGTH = /(?<![\w-])-?\d*\.?\d+(?:px|rem|em|vh|vw|dvh|svh|ch|ex|pt|ms|s)\b/i;
const CUSTOM_PROPERTY = /(?:^|[{;\s])--[\w-]+\s*:/;
const CONDITION = /^\s*@(?:media|container|supports)\b/;

/**
 * @param {string} file path relative to the starter root
 * @param {string} text file contents
 * @returns {string[]} one message per violation
 */
export function findViolations(file, text) {
  if (file === TOKENS_FILE) return [];
  const problems = [];
  const lines = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).split('\n');

  lines.forEach((line, index) => {
    const where = `${file}:${index + 1}`;
    if (file.endsWith('.css')) {
      if (CUSTOM_PROPERTY.test(line)) problems.push(`${where} defines a token outside tokens.css`);
      if (COLOR.test(line)) problems.push(`${where} uses a color value instead of a token`);
      if (!CONDITION.test(line) && LENGTH.test(line)) {
        problems.push(`${where} uses a size or time value instead of a token`);
      }
    }
    if (file.endsWith('.html')) {
      if (/\sstyle\s*=/.test(line)) problems.push(`${where} uses an inline style attribute`);
      if (/<style[\s>]/i.test(line)) problems.push(`${where} uses a <style> block`);
    }
    if (file.endsWith('.js') && /\.style\.|setProperty\(/.test(line)) {
      problems.push(`${where} sets styles from JavaScript; use a class from /components`);
    }
  });
  return problems;
}

/** @param {string} dir @returns {AsyncGenerator<string>} */
async function* sourceFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(path);
    else if (/\.(css|html|js)$/.test(entry.name)) yield path;
  }
}

async function main() {
  const problems = [];
  for await (const path of sourceFiles(join(root, 'src'))) {
    const file = relative(root, path).split('\\').join('/');
    problems.push(...findViolations(file, await readFile(path, 'utf8')));
  }
  if (problems.length > 0) {
    console.error(`Design values must come from ${TOKENS_FILE}:\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  console.log(`Token check passed: every design value comes from ${TOKENS_FILE}.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
