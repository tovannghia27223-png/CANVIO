'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('canvio-p262-premium-design-system.js', 'utf8');
new vm.Script(source, { filename: 'canvio-p262-premium-design-system.js' });
function makeDocument() {
  const nodes = new Map();
  const head = { appendChild(node) { nodes.set(node.id, node); return node; } };
  const doc = {
    readyState: 'complete', head,
    documentElement: { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } },
    getElementById(id) { return nodes.get(id) || null; },
    createElement(tag) { return { tagName: tag.toUpperCase(), id: '', textContent: '' }; },
    addEventListener() { throw new Error('Unexpected DOMContentLoaded registration'); }
  };
  return { doc, nodes };
}
const { doc, nodes } = makeDocument();
const win = {};
vm.runInNewContext(source, { window: win, document: doc });
assert.equal(win.CVDesignSystemP262.version, '262.1.0');
assert.equal(doc.documentElement.attrs['data-cv-design-system'], 'p262');
assert.ok(nodes.has('canvio-p262-premium-design-system'));
const style = nodes.get('canvio-p262-premium-design-system');
assert.match(style.textContent, /--cv-ds-radius/);
assert.match(style.textContent, /var\(--cv-accent/);
assert.match(style.textContent, /:focus-visible/);
assert.match(style.textContent, /html body\[class\] #side \.nav :is\(a,button\)\.active\{/);
assert.match(style.textContent, /html body\\[class\\] :is\\(\\.btn-soft/);
assert.match(style.textContent, /background:var\\(--surface-3,#f3f6fc\\)!important/);
assert.doesNotMatch(style.textContent, /\.html body\[class\] #side/);
assert.match(style.textContent, /@media\(max-width:560px\)/);
assert.match(style.textContent, /prefers-reduced-motion/);
const audit = win.CVDesignSystemP262.audit();
assert.equal(audit.mounted, true);
assert.equal(audit.tokenLayer, true);
assert.equal(audit.inheritsAccent, true);
assert.equal(audit.responsiveRules, true);
assert.equal(audit.reducedMotion, true);
assert.equal(audit.noExternalDependencies, true);
assert.equal(audit.noSecondaryStorage, true);
const countBefore = nodes.size;
win.CVDesignSystemP262.mount();
assert.equal(nodes.size, countBefore, 'mount must be idempotent');
assert.equal(nodes.get('canvio-p262-premium-design-system'), style);
console.log(JSON.stringify({ suite: 'P262 Premium Design System', passed: 22, total: 22 }, null, 2));
