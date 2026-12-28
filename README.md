# web-elements

Library of web elements. They are accessible custom elements built with [Stencil](https://stenciljs.com), so they work with or without a framework.

| Element   | Tags                                  |
| --------- | ------------------------------------- |
| Accordion | `zwe-accordion`, `zwe-accordion-item` |
| Icon      | `zwe-icon`                            |

## Use

```bash
npm install @zovorap/web-elements
```

```js
import '@zovorap/web-elements/components/zwe-accordion.js';
import '@zovorap/web-elements/components/zwe-accordion-item.js';
```

```html
<zwe-accordion>
  <zwe-accordion-item heading="Can I return something?" open>Yes, within 30 days.</zwe-accordion-item>
  <zwe-accordion-item heading="Do you ship abroad?">To most of Europe.</zwe-accordion-item>
</zwe-accordion>
```

Without a build step, one script tag loads elements when the page uses them:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@zovorap/web-elements@0.1/dist/web-elements/web-elements.esm.js"></script>
```

## Theme

Elements blend into your page as they are. For a shared look, load the theme and choose one with `data-zwe-theme`:

```js
import '@zovorap/web-elements/theme.css';
```

```html
<html data-zwe-theme="auto">
```

`light` and `dark` are fixed, and `auto` follows the system setting. The attribute also works on a part of the page, such as a dark footer.

To make your own theme, give it a name and set the variables you want to change. It starts from the light theme:

```css
[data-zwe-theme="berry"] {
  --zwe-color-background: #fff4f8;
  --zwe-color-text: #3b0a22;
  --zwe-color-accent: #b3125f;
  --zwe-radius: 10px;
}
```

To change a color in every theme, use the selector `[data-zwe-theme]`.

| Variable                 | What it changes                                              |
| ------------------------ | ------------------------------------------------------------ |
| `--zwe-color-text`       | Text color of a themed area                                  |
| `--zwe-color-background` | Background of a themed area                                  |
| `--zwe-color-border`     | Lines and outlines                                           |
| `--zwe-color-hover`      | Background of a control while hovered                        |
| `--zwe-color-accent`     | Icons and the keyboard focus ring                            |
| `--zwe-font-family`      | Font of the elements. Follows the page by default            |
| `--zwe-space`            | Unit that all spacing is a multiple of, `0.25rem` by default |
| `--zwe-radius`           | Corner rounding, `0` by default                              |
| `--zwe-duration`         | Length of animations, `200ms` by default                     |

An element's own variables, such as `--zwe-accordion-border-color`, win over the theme.

## Icons

```html
<zwe-icon name="search"></zwe-icon>
```

An icon takes its color and size from the text around it. Change them with `color` and `font-size`, and the line thickness with `stroke-width`. Screen readers skip it unless you give it a `label`.

The drawings come from [Lucide](https://lucide.dev), under the licenses in `THIRD_PARTY_LICENSES.md`.

## Develop

Needs Node.js 22.12 or later.

| Command              | What it does                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| `npm start`          | Serves the demo page while you work. It rebuilds the elements and reloads the page when you save a change |
| `npm run demo`       | Builds the elements once and serves the demo page                                                         |
| `npm test`           | Builds the elements and tests them in Chromium. Run `npx playwright install chromium` once first          |
| `npm run format`     | Formats the code and adds missing braces                                                                  |
| `npm run lint`       | Checks formatting and code style. `npm run lint:fix` fixes what it safely can                             |
| `npm run build`      | Builds the package                                                                                        |
| `npm run demo:build` | Builds the demo page into `demo-dist`                                                                     |

Tags, events and CSS properties start with `zwe`, but file and folder names don't: `zwe-accordion` lives in `src/components/accordion`. Styles are written in SCSS. Constants go in `.const.ts` files, and types and interfaces in `.model.ts` files.

Each component keeps its tests and snapshots in its own `test` folder. After an intended markup change, run `npx vitest run -u` to update the snapshots.

Shared theme variables live in `src/theme/tokens.scss`. An element reads its own variable first and falls back to the shared one, for example `var(--zwe-accordion-icon-color, tokens.$color-accent)`. Use `tokens.space(3)` for spacing. The colors of the light and dark themes are in `src/theme/theme.scss`.

To add an icon, add its name and path to `src/components/icon/icon.const.ts`. Inside other elements, use `<zwe-icon>` instead of an inline SVG.

To add an element, create it in `src/components`, with its child components nested in the same folder. Then add a file for it in `demo/elements` and list that file in `demo/elements/index.js`. The demo's options and reference tables come from the comments in the element's source.
