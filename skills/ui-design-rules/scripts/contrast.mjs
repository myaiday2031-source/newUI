#!/usr/bin/env node
// WCAG 2.1 contrast checker for design-token pairs.
// Usage:
//   node scripts/contrast.mjs "#A31F24" "#FFFFFF"
//   node scripts/contrast.mjs --pair "#C9A46A" "#A31F24"
//   node scripts/contrast.mjs --json "#A31F24" "#FFFFFF"
// Exit code 0 = meets normal-text AA (>= 4.5), 1 = below.

const LARGE_TEXT_MIN = 3.0;
const NORMAL_TEXT_MIN = 4.5;
const AAA_TEXT_MIN = 7.0;
const UI_COMPONENT_MIN = 3.0;

function parseColor(input) {
  const value = String(input).trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(value)) {
    return [0, 1, 2].map((i) => parseInt(value[i] + value[i], 16));
  }
  if (/^[0-9a-f]{6}$/i.test(value)) {
    return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
  }
  throw new Error(`Unsupported color "${input}". Use #RGB or #RRGGBB.`);
}

function channelToLinear(channel) {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance([r, g, b]) {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

function contrastRatio(a, b) {
  const la = relativeLuminance(parseColor(a));
  const lb = relativeLuminance(parseColor(b));
  const [light, dark] = la >= lb ? [la, lb] : [lb, la];
  return (light + 0.05) / (dark + 0.05);
}

function verdict(ratio) {
  return {
    normalTextAA: ratio >= NORMAL_TEXT_MIN,
    largeTextAA: ratio >= LARGE_TEXT_MIN,
    normalTextAAA: ratio >= AAA_TEXT_MIN,
    uiComponent: ratio >= UI_COMPONENT_MIN,
  };
}

function main(argv) {
  const json = argv.includes('--json');
  const positional = argv.filter((arg) => arg !== '--pair' && arg !== '--json');
  if (positional.length < 2) {
    console.error('Usage: node scripts/contrast.mjs [--json] <foreground> <background>');
    process.exit(2);
  }
  const [foreground, background] = positional;
  const ratio = contrastRatio(foreground, background);
  const checks = verdict(ratio);
  const rounded = Math.round(ratio * 100) / 100;

  if (json) {
    console.log(JSON.stringify({ foreground, background, ratio: rounded, ...checks }, null, 2));
  } else {
    const mark = (ok) => (ok ? 'PASS' : 'FAIL');
    console.log(`前景 ${foreground} / 背景 ${background}`);
    console.log(`对比度 ${rounded}:1`);
    console.log(`  普通文字 AA (>=4.5:1)   ${mark(checks.normalTextAA)}`);
    console.log(`  大文字/图标 AA (>=3:1)  ${mark(checks.largeTextAA)}`);
    console.log(`  普通文字 AAA (>=7:1)    ${mark(checks.normalTextAAA)}`);
    console.log(`  UI 组件边界 (>=3:1)     ${mark(checks.uiComponent)}`);
  }
  return checks.normalTextAA ? 0 : 1;
}

process.exitCode = main(process.argv.slice(2));
