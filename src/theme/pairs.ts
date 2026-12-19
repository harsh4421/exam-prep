// Every text/background pairing the site actually uses, with the contrast it must reach.
// Shared by the palette test and the /design page.
// [foreground token, background token, minimum ratio, what it is used for]
export const PAIRS: [string, string, number, string][] = [
  ['text', 'bg', 7, 'body text on the page'],
  ['text', 'surface', 7, 'text on cards'],
  ['text', 'surface-2', 7, 'text on raised tiles'],
  ['muted', 'bg', 4.5, 'secondary text on the page'],
  ['muted', 'surface', 4.5, 'secondary text on cards'],
  ['muted', 'surface-2', 4.5, 'secondary text on raised tiles'],
  ['accent-ink', 'accent', 4.5, 'primary button label'],
  ['accent-ink', 'accent-hover', 4.5, 'primary button label on hover'],
  ['hl-ink', 'hl', 4.5, 'text on the highlighter'],
  ['ok-ink', 'ok', 4.5, 'tick badge on a right answer'],
  ['bad-ink', 'bad', 4.5, 'label on a danger button'],
  ['ok', 'surface', 4.5, 'success text on cards'],
  ['bad', 'surface', 4.5, 'error text on cards'],
  ['accent', 'surface', 3, 'accent outlines and icons on cards'],
  ['accent', 'bg', 3, 'accent outlines and icons on the page'],
];
