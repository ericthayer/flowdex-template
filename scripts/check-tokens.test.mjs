import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findViolations } from './check-tokens.mjs';
import { commitRef } from './build.mjs';

test('tokens.css may define any value', () => {
  assert.deepEqual(
    findViolations('src/tokens.css', ':root { --color-x: #fff; --space: 4px; }'),
    [],
  );
});

test('components that only read tokens pass', () => {
  const css = '.a { padding: var(--space-2) 0; width: 100%; line-height: 1.5; flex: 1 1 0; }';
  assert.deepEqual(findViolations('src/components/a.css', css), []);
});

test('lengths are allowed in container and media conditions', () => {
  const css = '@container page (min-width: 40rem) {\n  .a { gap: var(--space-4); }\n}';
  assert.deepEqual(findViolations('src/components/a.css', css), []);
});

test('comments are ignored', () => {
  assert.deepEqual(findViolations('src/components/a.css', '/* was #fff and 12px */ .a {}'), []);
});

test('colors, sizes and new tokens outside tokens.css fail', () => {
  const css =
    '.a { color: #333; }\n.b { padding: 12px; }\n.c { --brand: red; }\n.d { background: rgb(0 0 0); }';
  const problems = findViolations('src/components/a.css', css);
  assert.equal(problems.length, 4);
  assert.match(problems[0], /a\.css:1 uses a color/);
  assert.match(problems[1], /a\.css:2 uses a size/);
  assert.match(problems[2], /a\.css:3 defines a token/);
  assert.match(problems[3], /a\.css:4 uses a color/);
});

test('inline styles in HTML and JavaScript fail', () => {
  assert.equal(findViolations('src/index.html', '<p style="color: red">x</p>').length, 1);
  assert.equal(findViolations('src/index.html', '<style>p{}</style>').length, 1);
  assert.equal(findViolations('src/intake/main.js', "el.style.color = 'red';").length, 1);
});

test('the commit tag accepts only a commit hash', () => {
  assert.equal(commitRef('A1B2C3D4E5F6'), 'a1b2c3d4e5f6');
  assert.equal(commitRef(undefined), 'local');
  assert.equal(commitRef('"><script>'), 'local');
});
