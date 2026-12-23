#!/usr/bin/env node
/**
 * Checks the WCAG contrast of every text/background and UI-component/background pair that the
 * app actually uses, for both themes, straight from `src/constants/theme.ts`.
 *
 *   npm run check:contrast
 *
 * Exits non-zero if a pair falls below its threshold (4.5:1 for text, 3:1 for non-text UI).
 * When you add a colour token or use an existing one in a new combination, add the pair below.
 */
const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'constants', 'theme.ts'), 'utf8');
const match = source.match(/export const Colors = (\{[\s\S]*?\n\}) as const;/);
if (!match) {
  console.error('Could not find `export const Colors = { ... } as const;` in theme.ts');
  process.exit(2);
}
const Colors = new Function(`return ${match[1]}`)();

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const TEXT = 4.5;
const UI = 3;
// [foreground token, background token, threshold, where it is used]
const pairs = [
  ['text', 'background', TEXT, 'body text'],
  ['text', 'backgroundElement', TEXT, 'text on cards and rows'],
  ['text', 'backgroundSelected', TEXT, 'text on pressed rows / segmented track'],
  ['text', 'accentSoft', TEXT, 'text on the summary card'],
  ['textSecondary', 'background', TEXT, 'secondary text'],
  ['textSecondary', 'backgroundElement', TEXT, 'secondary text on cards'],
  ['textSecondary', 'backgroundSelected', TEXT, 'secondary text on segmented track'],
  ['textSecondary', 'accentSoft', TEXT, 'secondary text on the summary card'],
  ['onAccent', 'accent', TEXT, 'primary button label, selected chip'],
  ['accentText', 'accentSoft', TEXT, 'secondary button label, challenge heading'],
  ['accentText', 'background', TEXT, 'links, header buttons, show-days toggle'],
  ['accentText', 'backgroundElement', TEXT, 'time value, count label on cards'],
  ['accent', 'background', TEXT, 'header Save/Edit and cancel buttons'],
  ['onSuccess', 'success', TEXT, 'check mark on completed habit'],
  ['successText', 'backgroundElement', TEXT, 'done totals on rows'],
  ['successText', 'background', TEXT, 'chart check caps'],
  ['successText', 'successSoft', TEXT, '"Done" pill'],
  ['flame', 'backgroundElement', TEXT, 'streak text'],
  ['danger', 'backgroundElement', TEXT, 'destructive button label'],
  ['danger', 'background', TEXT, 'error text'],
  ['outline', 'background', UI, 'empty heatmap cell outline'],
  ['accent', 'background', UI, 'focus ring, today marker, chart bars'],
  ['accent', 'backgroundElement', UI, 'check button ring on cards'],
  ['accent', 'accentSoft', UI, 'selected suggestion border'],
  ['success', 'background', UI, 'perfect-day chart bars'],
  ['success', 'backgroundSelected', UI, 'progress fill on its track'],
  ['success', 'accentSoft', UI, 'progress fill on the summary card'],
];

let failures = 0;
for (const scheme of ['light', 'dark']) {
  console.log(`\n${scheme.toUpperCase()}`);
  for (const [fg, bg, min, use] of pairs) {
    const a = Colors[scheme][fg];
    const b = Colors[scheme][bg];
    if (!a || !b) {
      console.log(`  ?? unknown token in pair ${fg} / ${bg}`);
      failures++;
      continue;
    }
    const r = ratio(a, b);
    const ok = r >= min;
    if (!ok) failures++;
    console.log(
      `  ${ok ? 'ok  ' : 'FAIL'} ${r.toFixed(2).padStart(5)}:1 (min ${min})  ${fg} on ${bg}  — ${use}`,
    );
  }
}

console.log(failures ? `\n${failures} failing pair(s).` : '\nAll pairs pass.');
process.exit(failures ? 1 : 0);
