/* App identity. Rename the game here (and in manifest.webmanifest + index.html meta tags). */
const CONFIG = {
  name: 'Subnetty',
  tagline: 'Daily subnetting and network puzzles',
  version: '1.1.1-beta',
  storageKey: 'subnetty',
  siteUrl: 'https://subnetty.kalemriah.com',
  defaultSkin: 'kr-dark'
};
const FONTS = [
['default', 'Classic', 'Franklin + slab titles'],
['mono-num', 'Mono numbers', 'Addresses in monospace'],
['mono', 'Monospace', 'Like kalemriah.com'],
['system', 'System', 'Your device font']
];
const SKINS = [
  ['kr-dark', 'Kalemriah Night', ['#1b2b34', '#5da963', '#007177']],
  ['kr-light', 'Kalemriah Day', ['#eceae8', '#5da963', '#007177']],
  ['paper', 'Paper', ['#ffffff', '#5da963', '#007177']],
  ['midnight', 'Charcoal', ['#2c2c2c', '#5da963', '#007177']],
  ['terminal', 'Terminal', ['#111a1f', '#6dbf76', '#007177']],
  ['contrast', 'High contrast', ['#000000', '#6dbf76', '#2f8fd0']]
];
