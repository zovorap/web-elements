import tokens from '@theme/tokens.scss?raw';
import {
  colorIn,
  defaultColor,
  defaultValue,
  fallbackIn,
} from './default-color.js';
import docs from './generated/docs.json';
import theming from './theming.js';

export const isColor = name =>
  /(color|background)$/.test(name) || name.startsWith('--zwe-color-');

/** The themes that the tables show, with the title of their column. */
const themes = [
  ['light', 'Light'],
  ['dark', 'Dark'],
];

export const defaultColumns = themes.map(([, title]) => title);

/** Empty cells for the default of a variable, which `fillDefaults` fills: a color for each theme, or one value for both. */
export const defaultCells = name =>
  isColor(name)
    ? themes.map(
        ([theme]) =>
          `<span class="swatch" data-color="${name}" data-color-theme="${theme}"></span>`,
      )
    : [
        {
          html: `<code data-value="${name}"></code>`,
          span: themes.length,
          label: 'Default',
        },
      ];

export const themeColors = theming.variables.filter(({ name }) =>
  isColor(name),
);

const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));

function show(cell, { color, opacity, solid }) {
  const box = document.createElement('span');
  box.className = 'swatch-box';

  if (opacity === 0) {
    box.classList.add('--transparent');
    cell.replaceChildren(box, 'transparent');

    return;
  }

  // As it looks on the background of its theme, which is not always the one of this page.
  box.style.background = solid;
  const text = document.createElement('code');
  text.textContent = opacity < 100 ? `${color} ${opacity}%` : color;
  cell.replaceChildren(box, text);
}

/**
 * Fills the tables with the default colors and values. They come from new elements that nobody changed, which are in
 * the page for a moment, once in each theme. So they are always the real ones.
 */
export async function fillDefaults() {
  const stages = themes.map(([theme]) => {
    const stage = document.createElement('div');
    stage.dataset.zweTheme = theme;
    stage.hidden = true;
    stage.append(
      ...docs.components.map(({ tag }) => document.createElement(tag)),
    );
    document.body.append(stage);

    return stage;
  });

  // Elements draw themselves in the next frame.
  await nextFrame();
  await nextFrame();

  // The themes don't set the variables that hold no color, so an element uses the value from tokens.scss.
  const values = new Map(
    theming.variables.map(({ name }) => [name, fallbackIn(tokens, name)]),
  );

  for (const { tag, styles } of docs.components) {
    for (const { name } of styles.filter(style => !isColor(style.name))) {
      // A child can be the one that uses it, such as a panel.
      const users = [stages[0].querySelector(tag), ...stages[0].children];
      values.set(
        name,
        users.map(user => defaultValue(user, name)).find(Boolean),
      );
    }
  }

  for (const cell of document.querySelectorAll('[data-value]')) {
    cell.textContent = values.get(cell.dataset.value) ?? '';
  }

  for (const [i, [theme]] of themes.entries()) {
    const colors = new Map(
      themeColors.map(({ name }) => [
        name,
        colorIn(stages[i], `var(${name}, ${fallbackIn(tokens, name)})`),
      ]),
    );

    for (const { tag, styles } of docs.components) {
      for (const { name } of styles.filter(style => isColor(style.name))) {
        colors.set(name, defaultColor(stages[i].querySelector(tag), name));
      }
    }

    for (const cell of document.querySelectorAll(
      `[data-color-theme="${theme}"]`,
    )) {
      const color = colors.get(cell.dataset.color);

      if (color) {
        show(cell, color);
      }
    }

    stages[i].remove();
  }
}
