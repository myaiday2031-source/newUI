#!/usr/bin/env node
// Convert a three-layer design-token JSON into CSS custom properties (and optional TS export).
// Usage:
//   node scripts/tokens_to_css.mjs examples/dangjian-tokens.json
//   node scripts/tokens_to_css.mjs examples/dangjian-tokens.json --out tokens.css
//   EMIT_TS=1 node scripts/tokens_to_css.mjs examples/dangjian-tokens.json --out tokens.css

import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--out'));
if (!file) {
  console.error('Usage: node scripts/tokens_to_css.mjs <tokens.json> [--out tokens.css]');
  process.exit(2);
}
const outIdx = args.indexOf('--out');
const outFile = outIdx >= 0 ? args[outIdx + 1] : null;

const data = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const LAYERS = ['primitive', 'semantic', 'component'];

// flatten each layer to leaf keys without the layer prefix: { "bg-brand": "#A31F24" }
function flatten(node, prefix, out) {
  for (const [key, value] of Object.entries(node ?? {})) {
    if (key.startsWith('$')) continue;
    const name = prefix ? `${prefix}-${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      flatten(value, name, out);
    } else if (typeof value === 'string' || typeof value === 'number') {
      out[name] = String(value);
    }
  }
  return out;
}

const layers = {};
for (const layer of LAYERS) {
  if (data[layer]) layers[layer] = flatten(data[layer], '', {});
}

// resolve {semantic.bg.brand} / {primitive.space.4} references to leaf values
let changed = true;
let guard = 0;
while (changed && guard++ < 12) {
  changed = false;
  for (const layer of Object.keys(layers)) {
    for (const [key, value] of Object.entries(layers[layer])) {
      const m = /^\{([\w.\-]+)\}$/.exec(value);
      if (!m) continue;
      const parts = m[1].split('.');
      const targetLayer = parts[0];
      const targetKey = parts.slice(1).join('-');
      const resolved = layers[targetLayer]?.[targetKey];
      if (resolved !== undefined && !/^\{.*\}$/.test(resolved)) {
        layers[layer][key] = resolved;
        changed = true;
      }
    }
  }
}

const unresolved = [];
const lines = [':root {'];
for (const layer of Object.keys(layers)) {
  const entries = Object.entries(layers[layer]);
  if (!entries.length) continue;
  lines.push(`  /* ${layer} */`);
  for (const [key, value] of entries) {
    if (/^\{.*\}$/.test(value)) unresolved.push(`${layer}-${key} -> ${value}`);
    lines.push(`  --${layer}-${key}: ${value};`);
  }
}
lines.push('}');
const css = lines.join('\n') + '\n';
const total = Object.values(layers).reduce((n, l) => n + Object.keys(l).length, 0);

if (unresolved.length) {
  console.warn(`warning: ${unresolved.length} unresolved reference(s):`);
  for (const u of unresolved.slice(0, 10)) console.warn('  ' + u);
}

if (outFile) {
  writeFileSync(outFile, css, 'utf8');
  console.log(`wrote ${outFile} (${total} tokens)`);
} else {
  console.log(css);
}

if (process.env.EMIT_TS) {
  const tsFile = outFile ? outFile.replace(/\.css$/, '.ts') : 'tokens.ts';
  const ts = `// generated from ${basename(file)}\nexport const tokens = ${JSON.stringify(layers, null, 2)} as const;\n`;
  writeFileSync(tsFile, ts, 'utf8');
  console.log(`wrote ${tsFile}`);
}

process.exitCode = unresolved.length ? 1 : 0;
