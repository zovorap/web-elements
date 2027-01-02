<img src="https://raw.githubusercontent.com/zovorap/web-elements/main/demo/assets/logo-light.svg" alt="" width="96" height="96">

# web-elements

Library of web elements. They are accessible custom elements built with [Stencil](https://stenciljs.com), so they work with or without a framework.

Try them on the [demo page](https://webelements.web.app). The [changelog](https://github.com/zovorap/web-elements/blob/main/CHANGELOG.md) says what is new in each version.

| Element          | Tags                                          |
| ---------------- | --------------------------------------------- |
| Accordion        | `zwe-accordion`, `zwe-accordion-item`         |
| Busy indicator   | `zwe-busy-indicator`                          |
| Button           | CSS class `zwe-button`                        |
| Calendar         | `zwe-calendar`                                |
| Checkbox         | `zwe-checkbox`                                |
| Checkbox group   | `zwe-checkbox-group`                          |
| Datepicker       | `zwe-datepicker`                              |
| Dialog           | `zwe-dialog`                                  |
| Icon             | `zwe-icon`                                    |
| Radio group      | `zwe-radio-group`, `zwe-radio-button`         |
| Input            | `zwe-input`                                   |
| Message          | `zwe-message`                                 |
| Multiselect      | `zwe-multiselect`                             |
| Pill             | `zwe-pill`                                    |
| Popover          | `zwe-popover`                                 |
| Resizable panels | `zwe-resizable-panels`, `zwe-resizable-panel` |
| Select           | `zwe-select`                                  |
| Tabs             | `zwe-tabs`, `zwe-tab`                         |
| Textarea         | `zwe-textarea`                                |
| Toast            | `zwe-toast`                                   |
| Toggle           | `zwe-toggle`                                  |
| Tooltip          | `zwe-tooltip`                                 |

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

In a [Stencil](https://stenciljs.com) app, put the imports in the file that `globalScript` in `stencil.config.ts` points to.

Then [load a stylesheet](#styles), so that the elements get their colors.

Without a build step, one script tag loads elements when the page uses them:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@zovorap/web-elements@0.1/dist/web-elements/web-elements.esm.js"></script>
```

## Styles

Load one stylesheet, once for the whole page:

| Stylesheet  | What it has                                                             | Use it when                                 |
| ----------- | ----------------------------------------------------------------------- | ------------------------------------------- |
| `theme.css` | The light and dark themes, and the button classes                       | Your app has its own styles                 |
| `app.css`   | The same, and default styles for plain tags, such as headings and links | You want the library to style the whole app |

```js
import '@zovorap/web-elements/theme.css';
```

```html
<html data-zwe-theme="auto">
```

The themes do nothing without `data-zwe-theme`. In a Stencil app, a CSS import in JavaScript has no effect. Put this in the SCSS file that `globalStyle` in `stencil.config.ts` points to:

```scss
@import "~@zovorap/web-elements/theme.css";
```

Without a build step:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@zovorap/web-elements@0.1/dist/web-elements/web-elements.css">
```

Without a stylesheet, the elements still work. They use the text color of your page, and the browser's own light or dark colors for the rest. The browser only uses the dark ones if your page asks for them, so on a dark page without a theme, set `color-scheme: dark` on `html`. Otherwise, a toggle that is on is black, for example. Buttons always need a stylesheet, because they are CSS classes.

## Theme

After you load a [stylesheet](#styles), choose a theme with `data-zwe-theme`:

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

To use your own colors in the whole app, set them for every theme with the selector `[data-zwe-theme]`, and then change them for dark:

```css
[data-zwe-theme] {
  --zwe-color-accent: #4338ca;
}

[data-zwe-theme="dark"] {
  --zwe-color-accent: #a5b4fc;
}

@media (prefers-color-scheme: dark) {
  [data-zwe-theme="auto"] {
    --zwe-color-accent: #a5b4fc;
  }
}
```

The same works for all variables below. In SCSS, put a Sass variable in `#{}`, such as `--zwe-color-accent: #{$brand};`.

| Variable                 | What it changes                                                          |
| ------------------------ | ------------------------------------------------------------------------ |
| `--zwe-color-text`       | Text color of a themed area                                              |
| `--zwe-color-background` | Background of a themed area, and the label of filled buttons             |
| `--zwe-color-border`     | Lines and outlines                                                       |
| `--zwe-color-hover`      | Background of hovered headings and text buttons, and of tertiary buttons |
| `--zwe-color-accent`     | Icons, buttons and the keyboard focus ring                               |
| `--zwe-color-danger`     | Errors in forms, and buttons for actions that delete or can't be undone  |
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

In a Stencil app, use `@import "~@zovorap/web-elements/app.css";`.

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

On a single checkbox, `label-position="start"` puts the label before the box. It has no effect in a group.

With `is-indeterminate`, a single checkbox shows a square, for example when it stands for the rows of a table. In a group, only "select all" can look like that, and the group takes care of it.

`zweChange` fires for what people do, not for changes from code. It doesn't bubble, so listen on the element itself.

To change the tab order, use the standard `tabindex` attribute, as on the browser's own fields. On a group, it moves all options together. Don't put it on a single radio button, because the Tab key stops only once per radio group:

```html
<zwe-checkbox tabindex="2" label="Second"></zwe-checkbox>
<zwe-radio-group tabindex="1" label="First">…</zwe-radio-group>
```

## Inputs and textareas

```html
<form>
  <zwe-input name="name" label="Name" autocomplete="name" is-required></zwe-input>
  <zwe-input name="email" type="email" label="Email" icon="mail" has-clear-button></zwe-input>
  <zwe-input name="price" type="number" label="Price" currency="EUR" min="0"></zwe-input>
  <zwe-input name="date" label="Date" mask="99/99/9999" mask-placeholder="dd/mm/yyyy"></zwe-input>
  <zwe-textarea name="message" label="Message" max-length="500" has-counter is-auto-sized></zwe-textarea>
</form>
```

They work in a plain `<form>` too, and Enter in an input sends it. The `value` is always a string:

```js
const input = document.querySelector('zwe-input');

input.addEventListener('zweInput', event => search(event.detail.value));
input.addEventListener('zweChange', event => save(event.detail.value));
```

`zweInput` fires after every change. `zweChange` fires when people leave the field or press Enter. For the focus, use the browser's own `focus` and `blur` events and the `autofocus` attribute.

**Numbers:** with `type="number"`, people can only type a number. When they leave the field, the number goes to the nearest one between `min` and `max`, and gets its decimals. The value always has a dot before them. For negative numbers, set a `min` below 0, because phones then show keys with a minus.

**Decimals:** by default, a number always has 2 decimals, or as many as its `currency`. Two properties change that:

| Set                                                 | 5 becomes | 5.5 becomes | 5.12345 becomes |
| --------------------------------------------------- | --------- | ----------- | --------------- |
| Nothing                                             | 5.00      | 5.50        | 5.12            |
| `fraction-digits="1"`                               | 5.0       | 5.5         | 5.1             |
| `max-fraction-digits="2"`                           | 5         | 5.5         | 5.12            |
| `fraction-digits="2"` and `max-fraction-digits="4"` | 5.00      | 5.50        | 5.1235          |

So `fraction-digits` alone is a fixed number. With `max-fraction-digits`, it is the lowest number, and 0 if you leave it out, also with a `currency`. If the highest is below the lowest, the highest wins.

**Steps:** in a number field, the arrow up and down keys change the number by one `step`, 1 by default. Two arrow buttons do the same. They are faded until the field is hovered or has the focus, but not on touch screens:

```html
<zwe-input name="weight" type="number" label="Weight" min="0" step="0.1"></zwe-input>
```

The steps start at `min`, or else at 0: with `step="5"`, arrow up changes 7 to 10. They stop at `min` and `max`, and an empty field counts as 0. People can still type a number between two steps. A `step` with more than 2 decimals also gives the number more, unless you set `fraction-digits` or `max-fraction-digits`. Then the step is rounded too, so allow as many decimals as it has.

**Masks:** `mask` is a pattern for the text:

| Character | What people can type                                         |
| --------- | ------------------------------------------------------------ |
| `9`       | A digit                                                      |
| `a`       | A letter. `mask-letters` changes which ones, such as `[A-F]` |
| `*`       | A letter or a digit                                          |
| `?`       | Nothing itself, but everything after it is optional          |
| `\`       | Nothing itself, but it makes the next character a fixed one  |
| Others    | Nothing. They are in the text already, and in the value      |

An incomplete text is removed when people leave the field. `zweComplete` fires as soon as everything required is typed. `mask-placeholder` is shown for what is still missing: one character, or one for each position. If it fits the mask, it fills in the rest: with `0` in `99:99`, typing 12 becomes `12:00`.

**Look:** fields have a border on all sides. With `variant="underlined"`, they only have a line below, and with `variant="filled"` a light background and no border. A filled field gets a colored line with the focus or an error. To choose the look for your whole app, set it once:

```js
import { formService } from '@zovorap/web-elements';

formService.configure({ fieldVariant: 'underlined' });
```

The `variant` of a single field wins over that, so `variant="outlined"` brings back its full border.

`formService` works with elements that you import from npm. With the script tag, set `variant` on each field.

## Selects and multiselects

Put the browser's own `option` and `optgroup` tags inside:

```html
<zwe-select name="country" label="Country" has-filter>
  <optgroup label="Europe">
    <option value="nl">Netherlands</option>
    <option value="no" selected>Norway</option>
  </optgroup>
  <option value="ca">Canada</option>
</zwe-select>

<zwe-multiselect name="days" label="Days" select-all-label="Every day">
  <option value="sat">Saturday</option>
  <option value="sun">Sunday</option>
</zwe-multiselect>
```

Or set them from code. The list wins over the tags. Set a new list to change it:

```js
const select = document.querySelector('zwe-select');

select.options = [
  { label: 'Europe', options: [{ value: 'nl', label: 'Netherlands' }] },
  { value: 'ca', label: 'Canada', isDisabled: true },
];

select.addEventListener('zweChange', event => save(event.detail.value));
```

The `value` of a select is a string, and an empty one means that nothing is selected. The `value` of a multiselect is an array of strings. It can be set before its options are there.

`has-filter` adds a field to search in the options, and `has-clear-button` a button that empties the field. As in inputs, that button is faded until the field is hovered or in use, but not on touch screens. A multiselect shows up to 2 labels, and then a count. Change that with `max-labels` and `count-label`. With a filter, "select all" only changes the options that people see.

Selects follow the same `variant` and `formService.configure({ fieldVariant })` as inputs.

## Dates

```html
<zwe-datepicker name="arrival" label="Arrival" min="2026-12-01" is-required></zwe-datepicker>
<zwe-datepicker name="holiday" label="Holiday" is-range></zwe-datepicker>
```

People type a date, or choose it from a calendar. It opens when people click in the field or go there with the Tab key, and they can go on typing. It doesn't open when code moves the focus. With `should-stay-closed-on-focus`, only the button in the field and the arrow down key open it. On touch screens, only the button does, because the keyboard also opens there. `zwe-calendar` is the same calendar on the page itself, without a field. With `variant="small"`, it takes less room, but on touch screens the days keep their size.

**Value:** always `yyyy-mm-dd`, whatever the language is, and without a time or a time zone. So the 31st of December is `2026-12-31` everywhere. With `is-range`, it is two dates with a slash in between: `2026-12-24/2026-12-31`. It is empty as long as the text is not an existing date. A value with a time, such as `2026-12-31T10:00:00Z`, is not a date, so cut that off yourself, in the time zone that you need.

**Typing:** the separators come by themselves. Other ones, or none, also work, and so does `yyyy-mm-dd`. A year of two digits becomes one between 79 years ago and 20 years from now.

**Language:** the order of the day, the month and the year, the names and the first day of the week come from the `lang` of the page. If that has no region, such as `en`, the region comes from the browser. `locale` and `first-day-of-week` change that.

**Limits:** `min`, `max` and `disabled-dates` turn dates off. From code, `disabledDates` can also be a list or a function:

```js
const datepicker = document.querySelector('zwe-datepicker');

datepicker.disabledDates = date => [0, 6].includes(new Date(date).getUTCDay());
datepicker.addEventListener('zweChange', event => save(event.detail.value));
```

In a range, only the first and the last day have to be possible. `zweInput` and `zweChange` fire as in inputs. A calendar only has `zweChange`. For the look, a datepicker follows the same `variant` and `formService.configure({ fieldVariant })` as inputs.

## Explanations in forms

If a form element needs an explanation, set its `tooltip`. A solid question mark icon in the accent color shows next to the label then, and the text on hover, on keyboard focus or on a tap on the icon:

```html
<zwe-input name="iban" label="Account number" tooltip="You find it at the top of your bank statement"></zwe-input>
<zwe-checkbox name="device" label="Remember this device" tooltip="We don't ask for a code here for 30 days"></zwe-checkbox>
```

It can have a link and other simple HTML. That is cleaned [as in a message](#html-in-a-message), so escape anything that a user typed. Classes of your page don't work in it:

```html
<zwe-input name="tax" label="Tax number" tooltip="It has 9 digits. <a href='/help/tax'>Where to find it</a>"></zwe-input>
```

From code, `tooltip` can also be an object with that text as `content` and your own icon:

```js
input.tooltip = {
  content: 'You find it at the top of your bank statement',
  icon: '<i class="fa-solid fa-circle-info"></i>',
};
```

The `icon` is HTML too, such as an `<i>` with the classes of your icon library, or a `<zwe-icon>`. An `<svg>` doesn't work. Your classes do, because the icon is part of your page.

Inputs, textareas, selects, multiselects, datepickers, checkboxes, toggles and both groups have a `tooltip`. In a group that looks like buttons, only the group itself shows the icon, and not its checkboxes. A single radio button has no tooltip.

A click on the icon doesn't go to the field or change it. The Tab key stops at the icon, and screen readers read the text there. It doesn't change the name of the field.

## Errors in forms

All form elements show their errors below them, in the same way in every browser. An error shows up when people leave the element or try to send the form, and goes away when the value is right. After a failed submit, the focus goes to the first one.

The texts are in English. Change them for all elements when your app starts:

```js
import { formService } from '@zovorap/web-elements';

formService.configure({
  errorMessages: {
    required: 'Vul dit veld in.',
    max: 'Vul {max} of minder in.',
  },
});
```

The names are `required`, `email`, `url`, `min`, `max` and `maxLength`. Datepickers use `date`, `minDate`, `maxDate` and `disabledDate`, where `{format}` is the order to type in. For one element, set its `errorMessages` property to the same kind of object.

To show your own errors, such as the answer of a server, set `errors`: a text, or a list with a `type` and a `message` for each. A text for that type in `errorMessages` wins over the `message`. They stay until you remove them, and don't stop the form from being sent.

```js
input.errors = [{ type: 'taken', message: 'This name is already taken.' }];
```

`form.checkValidity()` shows nothing, so you can use it at any time. If code sends the form with `requestSubmit()` or calls `reportValidity()` without a click on a button, the browser shows the same text in its own popup.

## Tabs

Each `zwe-tab` has its content inside. `value` says which one is open, and starts with the first one:

```html
<zwe-tabs label="Customer" value="orders">
  <zwe-tab value="profile" label="Profile" icon="user">…</zwe-tab>
  <zwe-tab value="orders" label="Orders" badge="12">…</zwe-tab>
  <zwe-tab value="returns" label="Returns" is-disabled>…</zwe-tab>
  <button slot="end" class="zwe-button --secondary --small" type="button">Edit</button>
</zwe-tabs>
```

```js
const tabs = document.querySelector('zwe-tabs');

tabs.value = 'profile';
tabs.addEventListener('zweChange', event => console.log(event.detail.value));
```

`zweChange` fires for what people do, not for changes from code, and doesn't bubble. Without a `value`, a tab uses its label, so set one if your labels are translated.

With `variant="small"`, the tabs take less room, for example in a card.

**Not enough room:** the tabs always stay on one line. The ones that don't fit in the element move to a menu, whose button says how many there are, such as "+3 more". The open tab always stays in the bar: one that people choose in the menu gets the last place, and keeps it until another tab needs it. When not even that tab fits, it is cut off, and the button only says "+3".

To translate the button, set `more-label` to its text and `menu-label` to what screen readers call it, such as "+3 more tabs". Put `{count}` where the number goes:

```html
<zwe-tabs more-label="nog {count}" menu-label="nog {count} tabbladen">…</zwe-tabs>
```

**The `end` slot** is for other content at the end of the bar. It gets its room before the tabs do. If it is so wide that the open tab and the menu button would not fit, its content continues on the next line.

**With a router,** leave the tabs empty, so that there is only the bar. Go to the page in `zweChange`, and set `value` when the page changes in another way.

**From code,** you can add, remove and change tabs at any time, or hide one with the `hidden` attribute. If the open one goes away, the next one opens, without an event.

The arrow keys open the previous or next tab right away. In the menu, they only move, and Enter opens the tab.

## Dialog

To ask something, call `dialogService.confirm` from anywhere. It needs no tag in the page, and tells whether people said yes:

```js
import { dialogService } from '@zovorap/web-elements';

const isSure = await dialogService.confirm({
  title: 'Delete this file?',
  content: 'You can not undo this.',
  confirmLabel: 'Delete',
  variant: 'danger',
});

if (isSure) {
  deleteFile();
}
```

For other buttons, use `dialogService.show`. It returns the `value` of the chosen one, or `undefined` if people close the dialog in another way:

```js
const answer = await dialogService.show({
  title: 'Save your changes?',
  actions: [
    { label: 'Discard', value: 'discard', variant: 'text' },
    { label: 'Save', value: 'save', variant: 'primary' },
  ],
});
```

Both take a `title` and a `content`. The `content` can have [the same HTML as in a message](#html-in-a-message), so escape text that a user typed. Without `actions`, `show` has one button that closes the dialog. The `variant` of a button is one of the looks of `zwe-button`. A `primary` one has the focus at the start, so Enter chooses it. `dialogService.close()` closes all dialogs of the service, for example when your app goes to another page.

Translate the texts once, when your app starts:

```js
dialogService.configure({
  confirmLabel: 'OK',
  cancelLabel: 'Annuleren',
  closeLabel: 'Sluiten',
  class: 'my-dialogs',
});
```

For a form or other content of your own, put the element in the page, and open it with `isOpen`:

```html
<zwe-dialog id="project" heading="New project">
  <form id="project-form" method="dialog">
    <zwe-input name="name" label="Name" is-required autofocus></zwe-input>
  </form>
  <button slot="actions" class="zwe-button --primary" form="project-form">Create</button>
</zwe-dialog>
```

```js
const dialog = document.querySelector('#project');

dialog.isOpen = true;
dialog.addEventListener('zweClose', event => console.log(event.detail.reason));
```

A form with `method="dialog"` closes the dialog when everything in it is right, and sends nothing. Read its values in the `submit` event. To keep the dialog open, for example while you save, call `preventDefault()` on that event, and set `isOpen` to `false` later.

**Closing:** `closed-by` says how people can close it:

| `closed-by`        | Close button and Escape | Click outside |
| ------------------ | ----------------------- | ------------- |
| `button` (default) | Yes                     | No            |
| `any`              | Yes                     | Yes           |
| `none`             | No                      | No            |

To keep it open in some cases, such as with unsaved changes, stop `zweBeforeClose`. It fires for the close button, Escape and a click outside, but not for forms and changes from code:

```js
dialog.addEventListener('zweBeforeClose', async event => {
  if (!hasChanges) {
    return;
  }

  event.preventDefault();

  if (await dialogService.confirm({ title: 'Discard your changes?' })) {
    dialog.isOpen = false;
  }
});
```

`zweClose` fires after every close. Its `reason` is `button`, `escape`, `outside`, `submit` or `code`. Both events don't bubble.

**Focus:** it starts at the element with `autofocus`, or else at the content. It stays in the dialog, and goes back to where it was after closing.

**On top of a dialog:** menus of selects, messages of `toastService` and other dialogs work as usual. A `<zwe-toast>` tag of your own and a busy indicator with `placement="page"` stay behind it, so put those inside. A busy indicator without a `placement` covers the dialog that it is in.

Set the largest width with `--zwe-dialog-width`. A dialog never gets wider or higher than the screen: long content scrolls, while the heading and the buttons stay visible.

With a mouse or a trackpad, people can drag a dialog by its header, for example to see what is behind it. It always stays completely on the screen, and opens in the middle again next time.

## Toast and message

Call `toastService.show` from anywhere to show a short message in a corner of the screen. It needs no tag in the page:

```js
import { toastService } from '@zovorap/web-elements';

toastService.show({
  type: 'warning',
  title: 'The disk is almost full',
  content: '2 GB left.',
  actions: [
    { label: 'Snooze for 1 hour', action: () => snooze(60) },
    { label: 'Copy details', action: copyDetails, shouldKeepOpen: true },
  ],
});

// Close it from code.
const id = await toastService.show({
  title: 'Uploading your photos',
  duration: 0,
});
await upload();
toastService.close(id);
```

| Option     | What it does                                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `title`    | The main message, as plain text. The only one you have to set.                                                                            |
| `content`  | More details below the title: a text, or simple HTML. Escape text that a user typed.                                                      |
| `type`     | `info` (default), `success`, `warning` or `error`.                                                                                        |
| `actions`  | A button for each entry: its `label` and the function to run (`action`). A click also closes the message, unless `shouldKeepOpen` is set. |
| `duration` | Milliseconds until it closes, or `0` to keep it. By default 5000. Errors and messages with actions stay.                                  |
| `position` | `top-right` (default), or any of `top-` or `bottom-` with `left`, `center` or `right`.                                                    |

A bar shows how much time is left, if the message closes by itself. The countdown waits while the pointer or the keyboard focus is on a message. `toastService.close()` without an id closes all messages.

To set another default position, translate the labels or add a class for your own style, call `configure` once, for example when your app starts. It applies to all messages of the service, at every position:

```js
toastService.configure({
  position: 'bottom-center',
  label: 'Meldingen',
  closeLabel: 'Sluiten',
  class: 'my-toasts',
});
```

```css
.my-toasts {
  --zwe-toast-width: 30rem;
  --zwe-toast-success-background: #00695f;
  --zwe-toast-success-color: #fff;
}
```

Each type has its own background and color: `info`, `success`, `warning` and `error`. With only a color, the background is a light tint of it. For messages in the page, the names start with `--zwe-message` instead.

You can call it again later. It changes only the settings that you pass. The service has its own element, so a `<zwe-toast>` that you put on the page yourself only shows what you pass to its own `show` method. Messages of different elements never cover each other: they make room.

For a message that is part of the page and stays there, use `zwe-message`:

```html
<zwe-message type="warning" heading="Your trial ends tomorrow" content="Choose a plan to keep your projects."></zwe-message>
```

### HTML in a message

The `content` of a toast and a message is a text, or a string with simple HTML:

```js
toastService.show({
  type: 'success',
  title: 'Your report is ready',
  content: '<a href="/reports/42">Open the <b>report</b></a>',
});
```

**Escape anything that a user typed**, such as a comment or a file name, before you put it in `content`:

```js
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

toastService.show({
  title: 'Your file is saved',
  content: `<b>${escape(file.name)}</b> is in your documents.`,
});
```

Without that, a part of the text can disappear: of `a <b and c`, only `a` is left. `content` is cleaned and can't run code, but it can still use every class of your app and link to a bad site, for example to show a fake login message. The `title` of a toast and the `heading` of a message show everything as written.

Only this stays in `content`:

- **Tags:** `h1` to `h6`, `div`, `section`, `p`, `br`, `hr`, `ul`, `ol`, `li`, `dl`, `dt`, `dd`, `a`, `b`, `strong`, `i`, `em`, `u`, `code`, `span` and `zwe-icon`. Of most other tags the text stays. Scripts, style sheets, SVG, frames and form fields go completely.
- **Attributes:** `class` and `style`, `href`, `target` and `title` of links, and `name` and `label` of a `zwe-icon`. An address has to be relative or start with `https:`, `http:` or `mailto:`.
- **Styles:** colors, fonts, text, lists, margins, padding, borders, sizes, `display` and flexbox. Values with functions, such as `calc()`, stay only for colors, and negative values and `!important` go. There is no `position`, `transform` or `background-image`.

The content is part of your page, so your classes work on it. It has a default look, for example with small headings, which any class or `style` changes. To change it for all messages and tooltips, use the class `zwe-html`, such as `.zwe-html h1`. Nothing in it can show outside the message, whatever its classes do.

Put HTML that needs more than this inside `<zwe-message>`, where nothing is left out, but never build that from text you don't trust. If your page requires [Trusted Types](https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API), the browser refuses a `content` with a `<` or an `&`. Plain text still works.

## Toggle

A toggle does the same as a single checkbox and has the same properties and event, but it looks like a switch. Use it for one setting:

```html
<zwe-toggle name="notifications" label="Notifications" is-checked></zwe-toggle>
```

`label-position="start"` puts the label before the switch. There is no `is-indeterminate`, because a switch is either on or off. With `variant="small"`, the switch is smaller, for example in a card or a table. The label keeps its size.

## Tooltip

A short explanation that shows when people hover something or reach it with the keyboard. Put it on an icon next to what it explains. Give the icon a `font-size` of `1.25em`, so that it is easy to see. Form elements do that themselves, so for those, [set their `tooltip`](#explanations-in-forms):

```html
<zwe-input name="iban" label="Account number" tooltip="You find it at the top of your bank statement"></zwe-input>
```

**When to use it:** only for something that needs an explanation or a link to the documentation. Fields, buttons and links that explain themselves need no tooltip at all. If a button does need an explanation, put the icon next to it, because on touch screens few people find a tooltip on the button itself:

```html
<button class="zwe-button --primary" type="button">Publish</button>
<zwe-tooltip content="Everyone with the link can read it then">
  <zwe-icon name="circle-question-mark-solid"></zwe-icon>
</zwe-tooltip>
```

This is also true for a button with only an icon. It needs no tooltip, but it does need a name for screen readers:

```html
<button class="zwe-button --text" type="button" aria-label="Delete"><zwe-icon name="trash"></zwe-icon></button>
```

Next to a text, put the tooltip around both, so that people can point at all of it:

```html
<zwe-tooltip content="They pay for the help desk and the payment provider">
  <span>Service costs <zwe-icon name="circle-question-mark-solid"></zwe-icon></span>
</zwe-tooltip>
```

**Fields:** use the `tooltip` of the field, as in the first example, and don't put a `zwe-tooltip` around the field itself. There, it would be above the label, and on touch screens it can disappear right away.

The tooltip works around any one element. It doesn't change the layout, so the element stays where it would be without the tooltip.

`placement` is the side where it shows, and which edges line up:

| Side   | In the middle   | Edges line up                |
| ------ | --------------- | ---------------------------- |
| Above  | `top` (default) | `top-start`, `top-end`       |
| Below  | `bottom`        | `bottom-start`, `bottom-end` |
| Before | `start`         | `start-top`, `start-bottom`  |
| After  | `end`           | `end-top`, `end-bottom`      |

With `top-start`, for example, it is above the element and starts where the element starts. `start` is the left side, or the right side in right-to-left text.

`distance` is the number of pixels between the element and the tooltip, 6 by default. It can be negative, and then the tooltip overlaps the element. Clicks there still go to the element. When the tooltip moves to another side, a positive distance still counts, but instead of a negative one it uses the default.

It moves to another side when there is no room. A scrolling box or a dialog never cuts it off. With the mouse, it waits for `delay` (500 ms) first. It stays while the pointer is on the element or on the text, also when people click. Escape hides it, without closing a dialog around it. It also goes away when the element opens a `zwe-dialog`, or its own menu as a select does, so that it is never in the way.

**Screen readers** read the text after the name of the element. If a button has no name, the text becomes its name. If the element has its own `aria-describedby` or `aria-description`, screen readers read that instead. Around another custom element, the text goes to what has the focus in it.

**Icons and texts** can't have the focus themselves, so the tooltip gives them a `tabindex`. The keyboard can reach them then, and screen readers read the text as the name of the icon, or after its `label`. Inside a button or a link, they don't get one, so put the tooltip around the button instead. In a label, a click on them doesn't go to the field. An icon of another library that is a custom element needs its own `tabindex="0"`.

**HTML:** `content` can also have simple HTML, such as links, bold words and lists:

```js
tooltip.content =
  '<b>Strong password</b><ul><li>At least 12 characters</li></ul><a href="/help">Read more</a>';
```

It is cleaned [as in a message](#html-in-a-message), and your classes work in it. The tooltip stays while people move the mouse to a link, or tap it. With the keyboard, Tab goes from the element to the link, and Escape goes back. Screen readers get all of it as plain text, and the links too when people get to them. Escape anything that a user typed.

**Touch screens** have no hover. A tap on an icon or a text shows the tooltip, and a tap somewhere else hides it. Fields that people type in show it while they have the focus. A tap on a button only does what the button does. To see the tooltip, people touch and hold the button, and that doesn't run its action. Links never show it there, because phones open their own menu for them. So never put something in it that people can't do without.

**Disabled buttons** show it with the mouse, but the keyboard can't reach them. If people have to know why a button is off, put the reason in the page, or on an icon next to the button. It doesn't show on links with the class `--disabled`, because they ignore the mouse.

## Popover

A box with any content that opens next to a button when people click it. For a short text on hover, use a [tooltip](#tooltip), and for a task that needs all attention a [dialog](#dialog). The element with `slot="trigger"` opens the popover, and everything else is the content:

```html
<zwe-popover heading="Filters">
  <button slot="trigger" class="zwe-button --secondary" type="button">Filters</button>
  <form method="dialog">
    <zwe-checkbox name="stock" label="Only what is in stock"></zwe-checkbox>
    <button class="zwe-button --primary">Apply</button>
  </form>
</zwe-popover>
```

It doesn't change the layout, so the button stays where it would be without the popover. An icon or a text can also be the trigger: it gets the role of a button, and the keyboard can reach it. For a tooltip on the trigger, put `<zwe-tooltip slot="trigger">` around the button. In a `<p>`, the browser allows no blocks such as another `<p>` or a form, so put a popover with those in a `<div>`.

**Closing:** a click on the trigger always closes it. `closed-by` says how else people can do that:

| `closed-by`     | Close button and Escape | Click outside, or Tab to the page |
| --------------- | ----------------------- | --------------------------------- |
| `any` (default) | Yes                     | Yes                               |
| `button`        | Yes                     | No                                |
| `none`          | No                      | No                                |

A form with `method="dialog"` also closes it, [as in a dialog](#dialog). From code, set `isOpen`. If another button on your page does that, use `closed-by="button"`, because a click on that button is also a click outside.

`zweOpen` fires after it opens, for example to load the content then. `zweBeforeClose` fires before a person closes it, and `preventDefault()` keeps it open. `zweClose` fires after every close. The `reason` of the last two is `trigger`, `button`, `escape` or `outside`, and `zweClose` also has `submit` and `code`. The events don't bubble.

**Position:** `placement` has the same values as [in a tooltip](#tooltip), and is `bottom` by default. `distance` works the same too: 6 pixels by default, and a negative one only counts on the side of `placement`. A scrolling box or a dialog never cuts the popover off. When there is no room for all of its content, the content scrolls.

**Focus:** when people open it, the focus goes to the element with `autofocus`, or else to the content. After closing, it goes back to the trigger, unless people clicked on something else. When code opens it, the focus only moves if something has `autofocus`.

**With other elements:** menus of selects, tooltips, dialogs and other popovers work inside it. Escape closes only the one on top. A click on a `zwe-toast` or in a dialog that it opened doesn't close it. A toast in the same place is behind the popover.

Set the largest width with `--zwe-popover-width`. It never gets wider than the screen.

## Pill

A word or a number in a small round box, such as a status or a count:

```html
<zwe-pill>Draft</zwe-pill>
<zwe-pill type="success" icon="check">Paid</zwe-pill>
```

`type` sets the color: `neutral` (default), `info`, `success`, `warning` or `error`, in the same colors as a [message](#toast-and-message). Screen readers don't announce the color or the icon, so the text has to say what it means.

A pill only shows something, so people can't click it, select it or remove it. For a choice, use a [checkbox or radio group](#checkboxes-and-radio-buttons) with buttons. To explain a pill, put a [tooltip](#tooltip) around it. The keyboard can reach it then.

Keep it to one or two words. It stays on one line, and a text that doesn't fit is cut off. It has the same size everywhere, also in a large heading, and is never bold. The size is in `rem`, so it follows the text size that people set in their browser. To change it, use `::part(pill)`. If your headings have their own font, set `--zwe-font-family`, so that a pill in a heading doesn't use it.

Change the colors of a type with `--zwe-pill-success-color` and `--zwe-pill-success-background`, for example. With only a color, the background is a light tint of it.

## Resizable panels

Two or more panels with dividers between them, which people move with a mouse or a finger, and with the keyboard if you turn that on:

```html
<zwe-resizable-panels>
  <zwe-resizable-panel label="Folders" size="240px" min-size="160px" max-size="400px">…</zwe-resizable-panel>
  <zwe-resizable-panel label="Messages">…</zwe-resizable-panel>
  <zwe-resizable-panel label="Preview" size="40%" min-size="25%">…</zwe-resizable-panel>
</zwe-resizable-panels>
```

The element is as high as what it is in, and each panel scrolls by itself. With `orientation="column"`, the panels are below each other. The element then needs a height, such as one you set in CSS. Make it clearly more than the smallest sizes together, or there is nothing to resize. For both directions at once, put one element inside a panel of another.

**Sizes:** `size` is where a panel starts. A percentage follows the room, and any other CSS size, such as `240px` or `20rem`, stays the same when the window changes. A number without a unit is in pixels. Percentages are shares of what those fixed panels leave. Panels without a `size` share the rest. If all panels are fixed, the last one fills the room anyway. `min-size` (`5rem` by default) and `max-size` are the limits, and their percentages are of the whole element. When a panel can't get any smaller, the divider pushes the one behind it.

**Room between panels:** the background of a panel reaches the line, and people can also grab the divider a little next to it. Use `--zwe-resizable-panels-padding` for space around the content, and `--zwe-resizable-panels-divider-size`, such as `16px`, for room between the panels.

**Narrow screens:** when the element is narrower than `stack-below` (480 pixels), or when the smallest sizes don't fit, the panels of a row are stacked at their own height, and can't be resized. What counts is the width of the element, not the one of the screen. `stack-below="0"` only looks at the smallest sizes.

`zweResize` fires after people resize something, and not for changes from code. `size` changes along, so you can save the sizes and set them again later:

```js
const panels = document.querySelector('zwe-resizable-panels');

panels.addEventListener('zweResize', event => save(event.detail.sizes));

load()?.forEach((size, index) => {
  panels.children[index].size = size;
});
```

A double-click on a divider brings back the sizes that you set. From code, you can add and remove panels at any time, or hide one with the `hidden` attribute, for example with a button. Its divider goes too, and the others take its room.

**Keyboard:** by default, the keyboard skips the dividers, so they never use a key that your app needs. People who can't use a mouse or touch can't resize the panels then. With `has-keyboard-resizing`, Tab also reaches the dividers, and the arrow keys, Home and End move them:

```html
<zwe-resizable-panels has-keyboard-resizing>…</zwe-resizable-panels>
```

Those keys still reach your own key handlers. If your app also uses them, ignore the ones that come from a `zwe-resizable-panel`.

With `has-keyboard-resizing`, give each panel a `label`, because screen readers call the divider after it "Resize Folders", for example. Translate that with `divider-label="Breedte van {label}"`. Without it, a divider is only a line for them.

## Icons

```html
<zwe-icon name="search"></zwe-icon>
```

An icon takes its color and size from the text around it. Change them with `color` and `font-size`, and the line thickness with `stroke-width`. Icons with a closed shape also have a solid version, with `-solid` at the end of the name, such as `circle-question-mark-solid`. Its sign is cut out, so the background shows through. Screen readers skip an icon unless you give it a `label`.

The drawings come from [Lucide](https://lucide.dev), under the licenses in `THIRD_PARTY_LICENSES.md`.

## Develop

Needs Node.js 22.12 or later.

| Command                | What it does                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `npm start`            | Serves the demo page while you work. It rebuilds the elements and reloads the page when you save a change         |
| `npm run demo`         | Builds the elements once and serves the demo page                                                                 |
| `npm test`             | Tests the source files in Chromium, without a build. Run `npx playwright install chromium` once first             |
| `npm run format`       | Formats the code and adds missing braces                                                                          |
| `npm run lint`         | Checks formatting and code style. `npm run lint:fix` fixes what it safely can                                     |
| `npm run build`        | Builds the package                                                                                                |
| `npm run demo:build`   | Builds the demo page into `demo-dist`                                                                             |
| `npm run demo:preview` | Puts the demo at a temporary public address for 7 days, such as for a phone. Run `npx firebase-tools login` first |

Tags, events and CSS properties start with `zwe`, but file and folder names don't: `zwe-accordion` lives in `src/components/accordion`. Styles are written in SCSS. Constants go in `.const.ts` files, and types and interfaces in `.model.ts` files. What is used outside one component, such as the types that the package exports, is in `src/constants` and `src/models`. Services are classes. Each file exports a ready instance, such as `toastService`, and its class only as a type, so that there is never a second one. Only `dialog.service.ts` has two services. What doesn't belong directly to a component goes in a related service. One that apps or several components use is in `src/services`, and one that only one component uses is next to it, such as `toast-layout.service.ts`. Code outside `src/components` doesn't import from it, except for tests, which have to load the element.

Names of boolean properties, constants and members start with `is`, `has`, `should` or a similar word, such as `isOpen`. The attribute follows the property: `is-open`.

Import from other folders with an alias instead of a `../` path, in TypeScript, JavaScript and SCSS. Files in the same folder use `./`. The aliases are listed under `paths` in `tsconfig.json`, and every tool reads them from there:

| Alias         | Folder                    |
| ------------- | ------------------------- |
| `@components` | `src/components`          |
| `@models`     | `src/models`              |
| `@services`   | `src/services`            |
| `@styles`     | `src/assets/styles`       |
| `@theme`      | `src/assets/styles/theme` |
| `@utils`      | `src/utils`               |
| `@constants`  | `src/constants`           |
| `@demo`       | `demo`                    |

The demo imports the built elements by the package's own name, the same way npm users do.

Each component keeps its tests and snapshots in its own `test` folder. Tests import from `src`, never from `dist`. An element that uses another one, such as `zwe-icon`, needs both imported in its test. After an intended markup change, run `npx vitest run -u` to update the snapshots.

Shared theme variables live in `src/assets/styles/theme/tokens.scss`. An element reads its own variable first and falls back to the shared one, for example `var(--zwe-accordion-icon-color, tokens.$color-accent)`. Use `tokens.space(3)` for spacing. The colors of the light and dark themes are in `src/assets/styles/theme/theme.scss`.

Styles that need no component live in `src/assets/styles`, each in its own folder with its tests, such as `button/button.scss`. List them in `src/assets/styles/styles.scss`, which becomes `theme.css`. `choice/choice.scss` is different: it only holds mixins that checkboxes, radio buttons and toggles share. So does `message/message.scss` for toasts and messages, and pills take their colors from it.

Fields read their default look from `formService`, with `variant` on top. A new kind of field can use the same mixin, `src/components/_internal/field/field.scss`, and the same `FieldVariant`.

`src/components/_internal` holds components that only our own elements use. They are functions and not elements, so that apps can't use them, and the package doesn't export them. Each has its own folder with its styles and tests:

| Folder         | What it is                        | Used by                  |
| -------------- | --------------------------------- | ------------------------ |
| `field`        | The label, the box and the errors | The next two, datepicker |
| `text-field`   | A field that people type in       | Inputs and textareas     |
| `select-field` | The closed field with its menu    | Selects and multiselects |
| `dropdown`     | A menu at a field or a button     | `select-field` and tabs  |
| `form-errors`  | The errors below a form element   | All form elements        |

While a dialog is open, the browser blocks everything outside it. `dialogLayerService` knows which dialog is on top, so that `toastService` can move its element in there. It also keeps the page behind it still. It is in the same file as `dialogService`, but only for the elements and services, so the package doesn't export it.

Services, utils and `src/index.ts` don't import from `src/components`. `src/utils` only holds plain functions.

Something that shows next to an element, such as a menu or a tooltip, keeps its place with `src/utils/follow-element.ts`. Tooltips and popovers find that place with `src/utils/place-beside.ts`. All of them measure with `src/utils/fixed-rect.ts`, which is also right on an iPhone while people zoom in. `src/services/popover.service.ts` knows which popovers are open, and closes them. It is only for the elements, so the package doesn't export it.

`src/utils/date.ts` calculates with dates as `yyyy-mm-dd` texts, so time zones and the change of the clock don't matter. It also checks limits, and knows what depends on the language, with `Intl` of the browser. Use it instead of a library.

An element that needs a menu, such as an autocomplete, renders `DropdownMenu`, includes the mixin in `dropdown.scss`, and opens and closes the menu with `src/services/dropdown.service.ts`. For a button instead of a field, set its `role` to `menu`.

Every form element shows its errors with `FormErrors`, and finds them with the functions in `src/utils/form-errors.ts`. `src/services/validation.service.ts` knows when people send a form. It is only for the elements, so the package doesn't export it.

Form elements have no property of their own for the tab order. With `delegatesFocus`, the standard `tabindex` attribute on the tag works. Add a test for it to every new one.

To add an icon, add its name and path to `src/constants/icon.const.ts`. The comment there also explains the parts of a solid one. Inside other elements, use `<zwe-icon>` instead of an inline SVG.

To add an element, create it in `src/components`, with its child components nested in the same folder. A component that also works without the other, such as a checkbox, gets its own folder. Then add a file for it in `demo/elements` and list that file in `demo/elements/index.js`. The demo's options and reference tables come from the comments in the element's source.

## Changelog

Each pull request that changes something for apps adds a line to "Unreleased" in `CHANGELOG.md`, below `### Breaking changes`, `### Added`, `### Changed` or `### Fixed`. If there is no `## Unreleased` yet, add it above the newest version. Write it for people who use the library: what is different, and what they have to change. Leave out what only matters in this repository, such as tests.

The release turns "Unreleased" into the new version, so the section is gone until the next change. A full version also takes in the entries of its betas, and their own sections go away. They stay on [GitHub releases](https://github.com/zovorap/web-elements/releases). Read "Unreleased" and the betas once before a full release, and leave out what only mattered between two betas.

## Release

Merge your changes into `main`, then open [Release](https://github.com/zovorap/web-elements/actions/workflows/release.yml) on GitHub and choose "Run workflow":

| Type   | npm tag  | Example with the step `patch`    |
| ------ | -------- | -------------------------------- |
| `beta` | `beta`   | `0.1.0-beta.3` to `0.1.0-beta.4` |
| `full` | `latest` | `0.1.0-beta.4` to `0.1.0`        |

Keep the step on `patch` to continue or finish the current beta. Choose `minor` or `major` to start a bigger version, such as `0.2.0-beta.0`.

The workflow lints, builds and tests the package, publishes it, and updates the demo page. If a check fails, nothing is published. It saves the new version to `main` as a commit with a tag, so run `git pull` afterwards. For that it needs a deploy key with write access, stored as the repository secret `RELEASE_DEPLOY_KEY`, and "Deploy keys" on the bypass list of the ruleset for `main`.

It also puts the entries from `CHANGELOG.md` on a GitHub release. If there is nothing under "Unreleased", the release goes on, says that no changes are listed and shows a warning. Don't merge anything while it runs, because a new line in the changelog could end up in the wrong version.
