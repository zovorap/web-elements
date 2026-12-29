<img src="https://raw.githubusercontent.com/zovorap/web-elements/main/demo/assets/logo-light.svg" alt="" width="96" height="96">

# web-elements

Library of web elements. They are accessible custom elements built with [Stencil](https://stenciljs.com), so they work with or without a framework.

Try them on the [demo page](https://webelements.web.app).

| Element        | Tags                                  |
| -------------- | ------------------------------------- |
| Accordion      | `zwe-accordion`, `zwe-accordion-item` |
| Busy indicator | `zwe-busy-indicator`                  |
| Button         | CSS class `zwe-button`                |
| Checkbox       | `zwe-checkbox`                        |
| Checkbox group | `zwe-checkbox-group`                  |
| Icon           | `zwe-icon`                            |
| Radio group    | `zwe-radio-group`, `zwe-radio-button` |
| Toggle         | `zwe-toggle`                          |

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

## Checkboxes and radio buttons

A checkbox works on its own or in a group. Radio buttons always need their group:

```html
<form>
  <zwe-checkbox-group label="Toppings" name="topping" select-all-label="All toppings">
    <zwe-checkbox value="tomato" label="Tomato" is-checked></zwe-checkbox>
    <zwe-checkbox value="olives" label="Olives"></zwe-checkbox>
  </zwe-checkbox-group>

  <zwe-radio-group label="Delivery" name="delivery" is-required>
    <zwe-radio-button value="standard" label="Standard"></zwe-radio-button>
    <zwe-radio-button value="express" label="Express"></zwe-radio-button>
  </zwe-radio-group>

  <zwe-checkbox name="terms" is-required>I agree to the <a href="/terms">terms</a></zwe-checkbox>
</form>
```

They work in a plain `<form>` like the browser's own fields: it sends their values, resets them, and checks `is-required`. A `<fieldset disabled>` turns them off.

In code, a checkbox has `isChecked`. The `value` of a radio group is a string, and the one of a checkbox group is an array:

```js
const toppings = document.querySelector('zwe-checkbox-group');

toppings.value = ['tomato', 'olives'];
toppings.addEventListener('zweChange', event =>
  console.log(event.detail.value),
);
```

Both groups can look like buttons. That only changes the look: people still choose several checkboxes, and one radio button. Set `variant` on the group:

| `variant`              | Look                 |
| ---------------------- | -------------------- |
| `buttons`              | Separate buttons     |
| `small-buttons`        | Small, separate      |
| `merged-buttons`       | Without a gap        |
| `small-merged-buttons` | Small, without a gap |

```html
<zwe-radio-group label="View" variant="merged-buttons" value="week">
  <zwe-radio-button value="day" label="Day"></zwe-radio-button>
  <zwe-radio-button value="week" label="Week"></zwe-radio-button>
</zwe-radio-group>
```

Separate buttons continue on the next line when there is no room. Merged ones go below each other, so put the options directly in the group. Set `orientation="column"` to always stack them.

With `is-indeterminate`, a single checkbox shows a square, for example when it stands for the rows of a table. In a group, only "select all" can look like that, and the group takes care of it.

`zweChange` fires for what people do, not for changes from code. It doesn't bubble, so listen on the element itself.

To change the tab order, use the standard `tabindex` attribute, as on the browser's own fields. On a group, it moves all options together. Don't put it on a single radio button, because the Tab key stops only once per radio group:

```html
<zwe-checkbox tabindex="2" label="Second"></zwe-checkbox>
<zwe-radio-group tabindex="1" label="First">…</zwe-radio-group>
```

## Toggle

A toggle does the same as a single checkbox and has the same properties and event, but it looks like a switch. Use it for one setting:

```html
<zwe-toggle name="notifications" label="Notifications" is-checked></zwe-toggle>
```

`label-position="start"` puts the label before the switch. There is no `is-indeterminate`, because a switch is either on or off.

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

Tags, events and CSS properties start with `zwe`, but file and folder names don't: `zwe-accordion` lives in `src/components/accordion`. Styles are written in SCSS. Constants go in `.const.ts` files, and types and interfaces in `.model.ts` files. The ones that several components share are in `src/models`.

Names of boolean properties, constants and members start with `is`, `has`, `should` or a similar word, such as `isOpen`. The attribute follows the property: `is-open`.

Import from other folders with an alias instead of a `../` path, in TypeScript, JavaScript and SCSS. Files in the same folder use `./`. The aliases are listed under `paths` in `tsconfig.json`, and every tool reads them from there:

| Alias         | Folder                    |
| ------------- | ------------------------- |
| `@components` | `src/components`          |
| `@models`     | `src/models`              |
| `@styles`     | `src/assets/styles`       |
| `@theme`      | `src/assets/styles/theme` |
| `@utils`      | `src/utils`               |
| `@demo`       | `demo`                    |

The demo imports the built elements by the package's own name, the same way npm users do.

Each component keeps its tests and snapshots in its own `test` folder. Tests import from `src`, never from `dist`. An element that uses another one, such as `zwe-icon`, needs both imported in its test. After an intended markup change, run `npx vitest run -u` to update the snapshots.

Shared theme variables live in `src/assets/styles/theme/tokens.scss`. An element reads its own variable first and falls back to the shared one, for example `var(--zwe-accordion-icon-color, tokens.$color-accent)`. Use `tokens.space(3)` for spacing. The colors of the light and dark themes are in `src/assets/styles/theme/theme.scss`.

Styles that need no component live in `src/assets/styles`, each in its own folder with its tests, such as `button/button.scss`. List them in `src/assets/styles/styles.scss`, which becomes `theme.css`. `choice/choice.scss` is different: it only holds mixins that checkboxes, radio buttons and toggles share.

Form elements have no property of their own for the tab order. With `delegatesFocus`, the standard `tabindex` attribute on the tag works. Add a test for it to every new one.

To add an icon, add its name and path to `src/components/icon/icon.const.ts`. Inside other elements, use `<zwe-icon>` instead of an inline SVG.

To add an element, create it in `src/components`, with its child components nested in the same folder. A component that also works without the other, such as a checkbox, gets its own folder. Then add a file for it in `demo/elements` and list that file in `demo/elements/index.js`. The demo's options and reference tables come from the comments in the element's source.

## Release

Push your changes to `main`, then open [Release](https://github.com/zovorap/web-elements/actions/workflows/release.yml) on GitHub and choose "Run workflow":

| Type   | npm tag  | Example with the step `patch`    |
| ------ | -------- | -------------------------------- |
| `beta` | `beta`   | `0.1.0-beta.3` to `0.1.0-beta.4` |
| `full` | `latest` | `0.1.0-beta.4` to `0.1.0`        |

Keep the step on `patch` to continue or finish the current beta. Choose `minor` or `major` to start a bigger version, such as `0.2.0-beta.0`.

The workflow lints, builds and tests the package, publishes it, and updates the demo page. If a check fails, nothing is published. It saves the new version to `main` as a commit with a tag, so run `git pull` afterwards.
