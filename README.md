<img src="https://raw.githubusercontent.com/zovorap/web-elements/main/demo/assets/logo-light.svg" alt="" width="96" height="96">

# web-elements

Library of web elements. They are accessible custom elements built with [Stencil](https://stenciljs.com), so they work with or without a framework.

Try them on the [demo page](https://webelements.web.app).

| Element        | Tags                                  |
| -------------- | ------------------------------------- |
| Accordion      | `zwe-accordion`, `zwe-accordion-item` |
| Busy indicator | `zwe-busy-indicator`                  |
| Button         | CSS class `zwe-button`                |
| Icon           | `zwe-icon`                            |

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
  <zwe-accordion-item heading="Can I return something?" is-open>Yes, within 30 days.</zwe-accordion-item>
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

| Variable                 | What it changes                                                          |
| ------------------------ | ------------------------------------------------------------------------ |
| `--zwe-color-text`       | Text color of a themed area                                              |
| `--zwe-color-background` | Background of a themed area, and the label of filled buttons             |
| `--zwe-color-border`     | Lines and outlines                                                       |
| `--zwe-color-hover`      | Background of hovered headings and text buttons, and of tertiary buttons |
| `--zwe-color-accent`     | Icons, buttons and the keyboard focus ring                               |
| `--zwe-color-danger`     | Buttons for actions that delete or can't be undone                       |
| `--zwe-color-shadow`     | Shadows, `rgb(0 0 0 / 0.3)` by default. The same in light and dark       |
| `--zwe-font-family`      | Font of the elements, and of the page with `app.css`                     |
| `--zwe-space`            | Unit that all spacing is a multiple of, `0.25rem` by default             |
| `--zwe-radius`           | Corner rounding, `0` by default and `0.25rem` on buttons                 |
| `--zwe-duration`         | Length of animations, `200ms` by default                                 |

An element's own variables, such as `--zwe-accordion-border-color`, win over the theme.

## App styles

`app.css` styles a whole app with one import. It has everything in `theme.css`, and default styles for plain tags: headings, text, links, lists, code, tables and the focus ring.

```js
import '@zovorap/web-elements/app.css';
```

```html
<html data-zwe-theme="auto">
```

In SCSS, with a build tool that finds npm packages, such as Vite:

```scss
@use "@zovorap/web-elements/app.css";
```

Without a build step:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@zovorap/web-elements@0.1/dist/web-elements/app.css">
```

Your own rules win over the ones for plain tags, whichever loads first. A selector such as `h1` is enough.

Use `theme.css` instead if you want the themes and buttons, but no changes to your own tags. You never need both.

## Buttons

Buttons are CSS classes for your own tags. They come with `theme.css` and `app.css`, and work with or without a theme:

```js
import '@zovorap/web-elements/theme.css';
```

```html
<button class="zwe-button --primary" type="button">Save</button>
<a class="zwe-button --secondary --small" href="/help">Help</a>
```

Always add one of `--primary`, `--secondary`, `--tertiary`, `--text` or `--danger`. Add `--small` for a smaller button.

To disable a button, use the `disabled` attribute. The class `--disabled` looks the same and stops mouse clicks, but not the keyboard. On a link, also leave out `href` and add `aria-disabled="true"`.

Put a `<zwe-icon>` before or after the label, or use it alone with a `label` for screen readers:

```html
<button class="zwe-button --danger" type="button"><zwe-icon name="trash"></zwe-icon> Delete</button>
<button class="zwe-button --text" type="button"><zwe-icon name="x" label="Close"></zwe-icon></button>
```

The classes don't reach into the shadow DOM of other custom elements. Import the stylesheet there too if you need them.

## Busy indicator

It covers the closest parent that has a CSS `position`. Turn it on and off with `is-busy`:

```html
<section style="position: relative">
  <zwe-busy-indicator id="orders" label="Loading orders"></zwe-busy-indicator>
  …
</section>
```

```js
const indicator = document.querySelector('#orders');

indicator.isBusy = true;
await loadOrders();
indicator.isBusy = false;
```

It appears after `delay` (500 ms) and then stays for at least `min-duration` (1000 ms), so short waits show nothing and it never just flashes.

Use `placement="page"` to cover the whole page, or `placement="inline"` to put it in text or in a button. Choose between `type="spinner"` and `type="dots"`. Set `label` to show a text with it. Without one, screen readers announce "Loading".

When text next to it already says what is happening, such as "Saving" in a button, add `aria-hidden="true"`, so that screen readers skip it.

It blocks the mouse but not the keyboard. Put `inert` on the content below it while people have to wait.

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
| `npm test`           | Tests the source files in Chromium, without a build. Run `npx playwright install chromium` once first     |
| `npm run format`     | Formats the code and adds missing braces                                                                  |
| `npm run lint`       | Checks formatting and code style. `npm run lint:fix` fixes what it safely can                             |
| `npm run build`      | Builds the package                                                                                        |
| `npm run demo:build` | Builds the demo page into `demo-dist`                                                                     |

Tags, events and CSS properties start with `zwe`, but file and folder names don't: `zwe-accordion` lives in `src/components/accordion`. Styles are written in SCSS. Constants go in `.const.ts` files, and types and interfaces in `.model.ts` files.

Names of boolean properties, constants and members start with `is`, `has`, `should` or a similar word, such as `isOpen`. The attribute follows the property: `is-open`.

Import from other folders with an alias instead of a `../` path, in TypeScript, JavaScript and SCSS. Files in the same folder use `./`. The aliases are listed under `paths` in `tsconfig.json`, and every tool reads them from there:

| Alias         | Folder                    |
| ------------- | ------------------------- |
| `@components` | `src/components`          |
| `@styles`     | `src/assets/styles`       |
| `@theme`      | `src/assets/styles/theme` |
| `@demo`       | `demo`                    |

The demo imports the built elements by the package's own name, the same way npm users do.

Each component keeps its tests and snapshots in its own `test` folder. Tests import from `src`, never from `dist`. An element that uses another one, such as `zwe-icon`, needs both imported in its test. After an intended markup change, run `npx vitest run -u` to update the snapshots.

Shared theme variables live in `src/assets/styles/theme/tokens.scss`. An element reads its own variable first and falls back to the shared one, for example `var(--zwe-accordion-icon-color, tokens.$color-accent)`. Use `tokens.space(3)` for spacing. The colors of the light and dark themes are in `src/assets/styles/theme/theme.scss`.

Styles that need no component live in `src/assets/styles`, each in its own folder with its tests, such as `button/button.scss`. List them in `src/assets/styles/styles.scss`, which becomes `theme.css`.

To add an icon, add its name and path to `src/components/icon/icon.const.ts`. Inside other elements, use `<zwe-icon>` instead of an inline SVG.

To add an element, create it in `src/components`, with its child components nested in the same folder. Then add a file for it in `demo/elements` and list that file in `demo/elements/index.js`. The demo's options and reference tables come from the comments in the element's source.

## Release

Push your changes to `main`, then open [Release](https://github.com/zovorap/web-elements/actions/workflows/release.yml) on GitHub and choose "Run workflow":

| Type   | npm tag  | Example with the step `patch`    |
| ------ | -------- | -------------------------------- |
| `beta` | `beta`   | `0.1.0-beta.3` to `0.1.0-beta.4` |
| `full` | `latest` | `0.1.0-beta.4` to `0.1.0`        |

Keep the step on `patch` to continue or finish the current beta. Choose `minor` or `major` to start a bigger version, such as `0.2.0-beta.0`.

The workflow lints, builds and tests the package, publishes it, and updates the demo page. If a check fails, nothing is published. It saves the new version to `main` as a commit with a tag, so run `git pull` afterwards.
