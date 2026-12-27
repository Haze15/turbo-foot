/** noir, jaune, blanc : les autres couleurs ne servent qu'à la rareté des objets */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  corePlugins: { preflight: false },
  important: '#ui',
  theme: {
    borderRadius: { none: '0', full: '9999px' },
    colors: { transparent: 'transparent', current: 'currentColor', ink: 'var(--ink)', coal: 'var(--coal)', steel: 'var(--steel)', iron: 'var(--iron)', line: 'var(--line)', mute: 'var(--mute)', white: '#fff', yl: 'var(--yl)', bad: '#ff6a5a' },
    fontFamily: { cond: ['"Barlow Condensed"', 'Impact', 'sans-serif'], text: ['Barlow', 'system-ui', 'sans-serif'] },
    extend: { transitionTimingFunction: { ui: 'cubic-bezier(.2,.8,.2,1)' } },
  },
};
