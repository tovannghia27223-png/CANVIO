#!/usr/bin/env node
'use strict';

/**
 * Build a same-origin, user-installable CANVIO icon catalog from a pinned
 * Tabler package. No runtime CDN/API; SPDX and complete MIT notice ship
 * in the asset pack. Category Brand is excluded because MIT does not grant
 * trademark rights in third-party brand marks.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PACKAGE_DIR = path.resolve(process.argv[2] || '/tmp/canvio-tabler/package');
const OUT_DIR = path.resolve('packs/canvio-tabler-icons');
const PACKAGE_VERSION = '3.54.0';
const SOURCE_COMMIT = '219e486d52361e449e4c975256e16bb767e332a8';
const SOURCE = 'https://github.com/tabler/tabler-icons/tree/' + SOURCE_COMMIT;
const MAX_CATALOG_BYTES = 20 * 1024 * 1024;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}
function ensureSafeSvg(svg, name, style) {
  if (typeof svg !== 'string' || !/^\s*<svg[\s>]/i.test(svg)) {
    throw new Error('Invalid SVG source: ' + name + '/' + style);
  }
  if (/<\s*(script|foreignObject|iframe|object|embed)\b|<!DOCTYPE|<!ENTITY|\son[a-z][a-z0-9_-]*\s*=|(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/|javascript:|data:)|url\s*\(|@import/i.test(svg)) {
    throw new Error('Unsafe SVG payload: ' + name + '/' + style);
  }
}
function cleanText(value, max) {
  return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

if (!fs.existsSync(path.join(PACKAGE_DIR, 'icons.json')) || !fs.existsSync(path.join(PACKAGE_DIR, 'LICENSE'))) {
  throw new Error('Pinned @tabler/icons package or MIT LICENSE not found at ' + PACKAGE_DIR);
}
const pkg = readJson(path.join(PACKAGE_DIR, 'package.json'));
if (pkg.name !== '@tabler/icons' || pkg.version !== PACKAGE_VERSION || pkg.license !== 'MIT') {
  throw new Error('Unexpected Tabler package identity/version/license.');
}
const merged = readJson(path.join(PACKAGE_DIR, 'icons.json'));
const icons = [];
let variants = 0;
let excludedBrand = 0;

for (const [key, value] of Object.entries(merged)) {
  const name = cleanText(value && value.name || key, 96);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) throw new Error('Unsafe icon identifier: ' + name);
  const category = cleanText(value && value.category || 'Other', 64);
  if (category.toLowerCase() === 'brand') {
    excludedBrand++;
    continue;
  }
  const tags = Array.isArray(value && value.tags)
    ? Array.from(new Set(value.tags.map(x => cleanText(x, 64)).filter(Boolean))).slice(0, 32)
    : [];
  const styles = {};
  for (const style of ['outline', 'filled']) {
    const record = value && value.styles && value.styles[style];
    if (!record || typeof record.content !== 'string') continue;
    ensureSafeSvg(record.content, name, style);
    styles[style] = record.content;
    variants++;
  }
  if (Object.keys(styles).length) {
    icons.push({ id: name, name, category, tags, styles });
  }
}
if (icons.length < 5000 || variants < icons.length) {
  throw new Error('Icon catalog is below the 5,000-icon acceptance floor: ' + icons.length + '/' + variants);
}

const licenseText = fs.readFileSync(path.join(PACKAGE_DIR, 'LICENSE'), 'utf8');
if (!/MIT License/i.test(licenseText) || !/Permission is hereby granted/i.test(licenseText)) {
  throw new Error('MIT license notice is missing or malformed.');
}
fs.mkdirSync(OUT_DIR, { recursive: true });
const catalog = {
  format: 'CANVIO_TABLER_ICON_CATALOG',
  schemaVersion: 1,
  package: '@tabler/icons',
  version: PACKAGE_VERSION,
  source: SOURCE,
  sourceCommit: SOURCE_COMMIT,
  license: 'MIT',
  count: icons.length,
  variants,
  excludedBrandCategory: excludedBrand,
  icons
};
const catalogBuffer = Buffer.from(JSON.stringify(catalog), 'utf8');
const licensePayload = {
  spdx: 'MIT',
  package: '@tabler/icons',
  version: PACKAGE_VERSION,
  source: SOURCE,
  text: licenseText
};
const licenseBuffer = Buffer.from(JSON.stringify(licensePayload), 'utf8');
if (catalogBuffer.length > MAX_CATALOG_BYTES) {
  throw new Error('Catalog exceeds 20 MiB; split/shard before release.');
}
fs.writeFileSync(path.join(OUT_DIR, 'catalog.json'), catalogBuffer);
fs.writeFileSync(path.join(OUT_DIR, 'license.json'), licenseBuffer);
fs.writeFileSync(path.join(OUT_DIR, 'NOTICE.md'),
  '# Tabler Icons - bundled third-party notice\n\n' +
  '- Package: @tabler/icons ' + PACKAGE_VERSION + '\n' +
  '- Source commit: ' + SOURCE_COMMIT + '\n' +
  '- SPDX: MIT\n' +
  '- Generic icon catalogue excludes category Brand; trademark rights are not granted by the MIT copyright license.\n' +
  '- Full license text is preserved in license.json and copied into the installed Asset Library pack.\n');

const files = [
  {
    path: 'catalog.json', name: 'Tabler icon catalog', mime: 'application/json',
    bytes: catalogBuffer.length, sha256: sha256(catalogBuffer), spdx: 'MIT',
    source: SOURCE + '/packages/icons/icons.json', author: 'Tabler Contributors',
    notice: 'license.json', kind: 'json', tags: ['tabler', 'icon-catalog', '6500-plus-icons']
  },
  {
    path: 'license.json', name: 'Tabler MIT License', mime: 'application/json',
    bytes: licenseBuffer.length, sha256: sha256(licenseBuffer), spdx: 'MIT',
    source: SOURCE + '/LICENSE', author: 'Tabler Contributors',
    notice: 'license.json', kind: 'json', tags: ['tabler', 'license', 'mit']
  }
];
const manifest = {
  format: 'CANVIO_ASSET_PACK',
  schemaVersion: 1,
  id: 'canvio-tabler-icons',
  name: 'Tabler Icons - generic SVG library',
  version: PACKAGE_VERSION,
  source: SOURCE,
  sourceRevision: SOURCE_COMMIT,
  notice: 'MIT license is included as packs/canvio-tabler-icons/license.json and persisted in the installed Asset Library pack.',
  files
};
fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({
  package: pkg.name,
  version: pkg.version,
  sourceCommit: SOURCE_COMMIT,
  iconCount: icons.length,
  variants,
  excludedBrand,
  catalogBytes: catalogBuffer.length,
  licenseBytes: licenseBuffer.length,
  catalogSha256: sha256(catalogBuffer),
  manifestSha256: sha256(Buffer.from(JSON.stringify(manifest, null, 2) + '\n'))
}, null, 2));
