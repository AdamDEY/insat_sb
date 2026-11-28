/**
 * Teaches HeroUI's class merging (`cn()` and component `className`s) the custom names in
 * global.css. Unknown names are guessed wrong: `text-meta` counts as a colour and gets
 * dropped next to `text-muted`.
 *
 * Imported by index.js before the app, because components read this config as they load.
 * Keep the lists in sync with the `@theme` tokens in global.css.
 */
import { twMergeConfig } from 'heroui-native/utils';

const TEXT_SIZES = [
  'score', 'rank', 'hero', 'title-xl', 'title-l', 'call-title', 'title-m', 'title-s',
  'title-xs', 'stat', 'section', 'card-title', 'lead', 'body', 'button', 'row', 'label',
  'meta', 'small', 'caption', 'nav', 'overline', 'code',
];
const FONTS = ['display', 'ui', 'code'];
const SPACING = ['gutter', 'touch', 'button', 'input', 'chip', 'nav'];
const RADII = [
  'bar', 'tag', 'small', 'control', 'button', 'banner', 'card', 'hero', 'ticket',
  'viewfinder', 'sheet',
];

// Tailwind prefixes that accept a named spacing or radius; each is also its merge group id.
const SPACING_GROUPS = [
  'p', 'px', 'py', 'ps', 'pe', 'pt', 'pr', 'pb', 'pl',
  'm', 'mx', 'my', 'ms', 'me', 'mt', 'mr', 'mb', 'ml',
  'gap', 'gap-x', 'gap-y',
  'w', 'h', 'size', 'min-w', 'min-h', 'max-w', 'max-h',
];
const RADIUS_GROUPS = [
  'rounded', 'rounded-s', 'rounded-e', 'rounded-t', 'rounded-r', 'rounded-b', 'rounded-l',
];

const byPrefix = (prefixes: string[], names: string[]) =>
  Object.fromEntries(prefixes.map((prefix) => [prefix, [{ [prefix]: names }]]));

// HeroUI exposes this object so its groups can be extended; mutate it in place.
Object.assign((twMergeConfig as { classGroups: object }).classGroups, {
  'font-size': [{ text: TEXT_SIZES }],
  'font-family': [{ font: FONTS }],
  ...byPrefix(SPACING_GROUPS, SPACING),
  ...byPrefix(RADIUS_GROUPS, RADII),
});
