#!/usr/bin/env node
// Copies code regions from this repo into the fenced blocks of markdown posts.
//
//   node scripts/sync-snippets.mjs [--check] [file-or-glob ...]
//
// In code:      // #region c1:name   …   // #endregion c1:name   (JSX: {/* #region c1:name */})
// In markdown:  <!-- snippet: src/path/file.ts#c1:name -->   followed by a ``` block.
// With no file arguments it syncs blog/**/*.md, plus the series posts in
// ../../blog-series/blogs whose front matter names this repo. --check writes nothing
// and exits 1 on drift.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_GLOB = 'blog/**/*.md';
const SERIES_DIR = resolve(ROOT, '../../blog-series/blogs');
// The folder name, as the posts' front matter spells it (package.json says "freshcart").
const REPO_NAME = 'rn-dataflow-showcase';
const MARKER = /^<!--\s*snippet:\s*(\S+?)#(\S+?)\s*-->\s*$/;
const FENCE = /^(\s*)(`{3,}|~{3,})(.*)$/;

// #region Finding files
// A tiny glob matcher (**, *, ?) so the script needs no dependencies.
const globToRegExp = (glob) => {
  let source = '';
  for (let i = 0; i < glob.length; i += 1) {
    const char = glob[i];
    if (glob.startsWith('**/', i)) {
      source += '(?:.*/)?';
      i += 2;
    } else if (glob.startsWith('**', i)) {
      source += '.*';
      i += 1;
    } else if (char === '*') source += '[^/]*';
    else if (char === '?') source += '[^/]';
    else source += char.replace(/[.+^${}()|[\]\\]/, '\\$&');
  }
  return new RegExp(`^${source}$`);
};

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

const expand = (pattern) => {
  const absolute = resolve(process.cwd(), pattern);
  if (!/[*?]/.test(pattern)) return existsSync(absolute) ? [absolute] : [];
  const parts = absolute.split(sep);
  const firstGlob = parts.findIndex((part) => /[*?]/.test(part));
  const base = parts.slice(0, firstGlob).join(sep) || sep;
  if (!existsSync(base) || !statSync(base).isDirectory()) return [];
  const matcher = globToRegExp(parts.slice(firstGlob).join('/'));
  return walk(base).filter((file) => matcher.test(relative(base, file).split(sep).join('/')));
};

// #endregion

// #region Reading a region
const dedent = (lines) => {
  const indents = lines.filter((line) => line.trim()).map((line) => line.match(/^\s*/)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((line) => line.slice(cut).trimEnd());
};

const regionCache = new Map();

const readRegion = (file, id) => {
  const path = resolve(ROOT, file);
  if (!existsSync(path)) throw new Error(`file not found: ${file}`);
  if (!regionCache.has(path)) regionCache.set(path, readFileSync(path, 'utf8').split('\n'));
  const lines = regionCache.get(path);
  const tag = (kind) =>
    new RegExp(`#${kind}\\s+${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s|\\*|$)`);
  const start = lines.findIndex((line) => tag('region').test(line));
  if (start === -1) throw new Error(`region ${id} not found in ${file}`);
  const end = lines.findIndex((line, index) => index > start && tag('endregion').test(line));
  if (end === -1) throw new Error(`region ${id} in ${file} has no #endregion`);
  const body = lines.slice(start + 1, end).filter((line) => !/#(end)?region\b/.test(line));
  return dedent(body)
    .join('\n')
    .replace(/^\n+|\n+$/g, '');
};

// #endregion

// #region Syncing a post
// Replaces the code block after each snippet marker with the region it names.
const syncFile = (path) => {
  const lines = readFileSync(path, 'utf8').split('\n');
  const out = [];
  const problems = [];
  let changed = false;

  for (let i = 0; i < lines.length; i += 1) {
    out.push(lines[i]);
    const marker = lines[i].match(MARKER);
    if (!marker) continue;
    const [, file, id] = marker;
    const where = `${relative(process.cwd(), path)}:${i + 1}`;

    let open = i + 1;
    while (open < lines.length && !lines[open].trim()) open += 1;
    const fence = lines[open]?.match(FENCE);
    if (!fence) {
      problems.push(`${where}: snippet ${file}#${id} is not followed by a code block`);
      continue;
    }
    const close = lines.findIndex(
      (line, index) =>
        index > open &&
        line.trim().startsWith(fence[2]) &&
        !line.trim().slice(fence[2].length).trim(),
    );
    if (close === -1) {
      problems.push(`${where}: code block after snippet ${file}#${id} is never closed`);
      continue;
    }

    let code;
    try {
      code = readRegion(file, id);
    } catch (error) {
      problems.push(`${where}: ${error.message}`);
      continue;
    }

    const current = lines.slice(open + 1, close).join('\n');
    if (current !== code) changed = true;
    out.push(...lines.slice(i + 1, open + 1), ...code.split('\n'), lines[close]);
    i = close;
  }

  return { changed, problems, text: out.join('\n') };
};

// #endregion

// Posts in the series folder that use this repo as their companion (absent in a fresh clone).
const seriesPosts = () =>
  existsSync(SERIES_DIR)
    ? readdirSync(SERIES_DIR)
        .filter((name) => name.endsWith('.md'))
        .map((name) => join(SERIES_DIR, name))
        .filter((file) => readFileSync(file, 'utf8').includes(`repo: "${REPO_NAME}"`))
    : [];

const main = () => {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const patterns = args.filter((arg) => arg !== '--check');
  const files = [
    ...new Set(
      (patterns.length ? patterns : [join(ROOT, DEFAULT_GLOB), ...seriesPosts()]).flatMap(
        (pattern) => {
          const found = expand(pattern);
          if (!found.length && patterns.length) console.warn(`No files match ${pattern}`);
          return found;
        },
      ),
    ),
  ];

  let drift = 0;
  let errors = 0;
  for (const file of files) {
    const { changed, problems, text } = syncFile(file);
    problems.forEach((problem) => console.error(`error  ${problem}`));
    errors += problems.length;
    if (!changed) continue;
    drift += 1;
    if (check) console.error(`drift  ${relative(process.cwd(), file)}`);
    else {
      writeFileSync(file, text);
      console.log(`synced ${relative(process.cwd(), file)}`);
    }
  }

  console.log(
    `${files.length} file(s) checked, ${drift} ${check ? 'out of date' : 'updated'}, ${errors} error(s)`,
  );
  if (errors || (check && drift)) process.exit(1);
};

main();
