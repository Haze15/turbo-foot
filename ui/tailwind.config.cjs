/** noir, jaune, blanc : les autres couleurs ne servent qu'à la rareté des objets */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  corePlugins: { preflight: false },
  important: '#ui',
  theme: {
    borderRadius: { none: '0', full: '9999px' },
    colors: { transparent: 'transparent', current: 'currentColor', ink: '#000', coal: '#0f0f10', steel: '#1d1d1f', iron: '#2c2c2f', line: '#3d3d40', mute: '#a9a9ad', white: '#fff', yl: '#FFD400', bad: '#ff6a5a' },
    fontFamily: { cond: ['"Barlow Condensed"', 'Impact', 'sans-serif'], text: ['Barlow', 'system-ui', 'sans-serif'] },
    extend: { transitionTimingFunction: { ui: 'cubic-bezier(.2,.8,.2,1)' } },
  },
};
