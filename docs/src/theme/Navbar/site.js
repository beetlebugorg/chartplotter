// The header of this site: its place in the kit menu, its glyph and name,
// its links (at most five; bb-keep stays on a phone), and the close sites.
// "active" is a pattern of the path that marks a link as the current one.
export default {
  here: 'https://beetlebug.org/chartplotter/',
  glyph: 'cp',
  name: 'chartplotter',
  links: [
    {to: '/installation', label: 'Install', active: '^/chartplotter/installation'},
    {to: '/cli', label: 'CLI', active: '^/chartplotter/cli'},
    {href: '/chartplotter/demo/', label: 'Demo', keep: true},
    {href: 'https://github.com/beetlebugorg/chartplotter', label: 'GitHub'},
  ],
  sibs: [
    {href: 'https://beetlebug.org/tile57/', label: 'tile57'},
    {href: 'https://beetlebug.org/lookout-marine/', label: 'lookout marine'},
  ],
};
