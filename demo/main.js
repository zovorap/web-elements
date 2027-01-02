import '@zovorap/web-elements/app.css';
import appStyles from './app-styles.js';
import logo from './assets/logo.svg?raw';
import { defaultColor } from './default-color.js';
import docs from './generated/docs.json';
import elements from './elements/index.js';
import theming from './theming.js';

const PACKAGE = __PACKAGE__;
const CDN = `https://cdn.jsdelivr.net/npm/${PACKAGE}@${__VERSION__}/dist/web-elements`;

const esc = text =>
  String(text ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** Escapes text and turns `backticks` into code and [text](#id) into links. */
const prose = text =>
  esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((#[\w-]+)\)/g, '<a href="$2">$1</a>');
const code = text =>
  `<div class="code"><pre tabindex="0"><code>${esc(text.trim())}</code></pre><button class="zwe-button --secondary --small" type="button" data-copy>Copy</button></div>`;
/** Also for a number that is not set by default, whose type is `number | undefined`. */
const isNumber = prop => /^number\b/.test(prop.type);
const docsFor = tag => docs.components.find(component => component.tag === tag);

/** A table that turns into labelled rows on phones. Cells hold HTML. */
const table = (columns, rows) => `
  <table>
    <thead><tr>${columns.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
    <tbody>${rows
      .map(
        row =>
          `<tr>${row.map((cell, i) => `<td${i > 1 && cell ? ` data-label="${columns[i]}:"` : ''}>${cell}</td>`).join('')}</tr>`,
      )
      .join('')}</tbody>
  </table>`;
const mono = text => (text ? `<code>${esc(text)}</code>` : '');

const exampleList = examples =>
  examples
    .map(
      x =>
        `<div class="example"><div><h3>${esc(x.title)}</h3><p>${prose(x.text)}</p>${x.html ?? ''}</div>${code(x.code ?? x.html)}</div>`,
    )
    .join('');

function reference(tag) {
  const d = docsFor(tag);
  const blocks = [
    [
      'Properties',
      d.props,
      ['Attribute', 'What it does', 'Type', 'Default'],
      p => [
        mono(p.attr ?? p.name),
        prose(p.docs),
        // A long list of values reads better as the name of its type.
        mono(p.values.length > 10 ? p.complexType.original : p.type),
        mono(p.default),
      ],
    ],
    [
      'Events',
      d.events,
      ['Event', 'When it fires', 'Detail'],
      e => [mono(e.event), prose(e.docs), mono(e.detail)],
    ],
    [
      'Methods',
      d.methods,
      ['Method', 'What it does', 'Signature'],
      m => [mono(m.name), prose(m.docs), mono(m.signature)],
    ],
    [
      'Slots',
      d.slots,
      ['Slot', 'What goes in it'],
      s => [s.name ? mono(s.name) : 'Default', prose(s.docs)],
    ],
    [
      'Parts',
      d.parts,
      ['Part', 'What it is'],
      p => [mono(p.name), prose(p.docs)],
    ],
    [
      'CSS custom properties',
      d.styles,
      ['Name', 'What it changes'],
      s => [mono(s.name), prose(s.docs)],
    ],
  ];

  return `
    <div class="reference">
      <div><h3><code>&lt;${tag}&gt;</code></h3><p>${prose(d.docs)}</p></div>
      ${blocks
        .filter(([, list]) => list.length)
        .map(
          ([title, list, columns, row]) =>
            `<div><h4>${title}</h4>${table(columns, list.map(row))}</div>`,
        )
        .join('')}
    </div>`;
}

/** The reference of styles that are CSS classes and not an element. */
const classReference = classes => `
  <div class="reference">
    <div><h3>Classes</h3>${table(
      ['Class', 'What it does'],
      classes.map(c => [mono(c.name), prose(c.docs)]),
    )}</div>
  </div>`;

function elementView(el) {
  return `
    <div class="view" id="${el.id}" hidden>
      <div class="field">
        <div class="head"><h1>${esc(el.title)}</h1><p>${prose(el.summary)}</p></div>
        <div class="stage">
          <div>
            <h2>Try it</h2>
            <div class="live">${el.playground}</div>
            <div class="markup">${code(' ')}</div>
          </div>
          <form class="controls" aria-label="${esc(el.title)} options"></form>
        </div>
      </div>
      ${el.gallery ? `<section class="section" id="${el.id}-gallery"><h2>${esc(el.gallery.title)}</h2>${el.gallery.html}</section>` : ''}
      <section class="section" id="${el.id}-examples">
        <h2>Examples</h2>
        ${exampleList(el.examples)}
      </section>
      <section class="section" id="${el.id}-reference"><h2>Reference</h2>${(el.referenceTags ?? el.tags).map(reference).join('')}${el.classes ? classReference(el.classes) : ''}</section>
      <section class="columns" id="${el.id}-accessibility">
        ${
          el.keyboard
            ? `<div class="section"><h2>Keyboard</h2>${table(
                ['Key', 'What it does'],
                el.keyboard.map(row => row.map(esc)),
              )}</div>`
            : ''
        }
        <div class="section"><h2>Accessibility</h2><ul class="notes">${el.accessibility.map(n => `<li>${prose(n)}</li>`).join('')}</ul></div>
      </section>
    </div>`;
}

const first = elements[0];
const firstImports = first.tags
  .map(tag => `import '${PACKAGE}/components/${tag}.js';`)
  .join('\n');
const startView = `
  <div class="view" id="start" hidden>
    <div class="field">
      <div class="head">
        <h1>Web elements that work in any framework</h1>
        <p>Accessible custom elements built with Stencil. The guide below is itself one of them.</p>
      </div>
      <div class="stage">
        <zwe-accordion heading-level="2" is-multiple>
          <zwe-accordion-item heading="Install from npm" is-open>
            ${code(`npm install ${PACKAGE}`)}
            <p style="padding-top:16px">Then import the elements you use. Each import registers its own element.</p>
            <div style="padding-top:16px">${code(firstImports)}</div>
          </zwe-accordion-item>
          <zwe-accordion-item heading="Load the styles" is-open>
            <p style="padding-bottom:16px">${prose('Load one stylesheet, once for the whole page, and choose a theme with `data-zwe-theme`. The themes do nothing without it.')}</p>
            ${code(`import '${PACKAGE}/theme.css';

<html data-zwe-theme="auto">`)}
            <div style="padding-top:16px">${table(
              ['Stylesheet', 'What it has', 'Use it when'],
              [
                [
                  mono('theme.css'),
                  prose(
                    'The light and dark [themes](#theming), and the [button](#button) classes',
                  ),
                  'Your app has its own styles',
                ],
                [
                  mono('app.css'),
                  prose(
                    'The same, and [default styles](#app-styles) for plain tags, such as headings and links',
                  ),
                  'You want the library to style the whole app',
                ],
              ],
            )}</div>
            <p style="padding-top:16px">${prose("Without a stylesheet, the elements use the text color of your page, and the browser's own light or dark colors. So on a dark page without a theme, set `color-scheme: dark` on `html`. Otherwise, a toggle that is on is black, for example. Buttons always need a stylesheet.")}</p>
          </zwe-accordion-item>
          <zwe-accordion-item heading="Use it in Stencil">
            <p style="padding-bottom:16px">${prose('Import the elements in the file that `globalScript` in `stencil.config.ts` points to.')}</p>
            ${code(firstImports)}
            <p style="padding-block:16px">${prose('A CSS import has no effect there. Put the stylesheet in the SCSS file that `globalStyle` points to.')}</p>
            ${code(`@import '~${PACKAGE}/theme.css';`)}
          </zwe-accordion-item>
          <zwe-accordion-item heading="Use it without a build step">
            <p style="padding-bottom:16px">Add the theme and one script tag. Elements load when the page first uses them.</p>
            ${code(`<link rel="stylesheet" href="${CDN}/web-elements.css">
<script type="module" src="${CDN}/web-elements.esm.js"></script>

<html data-zwe-theme="auto">`)}
          </zwe-accordion-item>
          <zwe-accordion-item heading="Use it in React">
            <p style="padding-bottom:16px">React 19 passes properties and events to custom elements directly.</p>
            ${code(`${firstImports}

export function Questions() {
  return (
    <zwe-accordion is-multiple>
      <zwe-accordion-item
        heading="Can I return something?"
        onzweToggle={event => console.log(event.detail.isOpen)}
      >
        Yes, within 30 days.
      </zwe-accordion-item>
    </zwe-accordion>
  );
}`)}
          </zwe-accordion-item>
        </zwe-accordion>
        <div class="controls">
          <h2>Elements</h2>
          ${elements.map(el => `<div><h3><a href="#${el.id}">${esc(el.title)}</a></h3><p style="padding-top:6px">${prose(el.summary)}</p></div>`).join('')}
        </div>
      </div>
    </div>
  </div>`;

const themingView = `
  <div class="view" id="theming" hidden>
    <div class="field">
      <div class="head"><h1>Theming</h1><p>${prose(theming.summary)}</p></div>
    </div>
    <section class="section"><h2>Set a theme</h2>${exampleList(theming.examples(PACKAGE))}</section>
    <section class="section">
      <h2>Theme variables</h2>
      <p>${prose(theming.variablesNote)}</p>
      ${table(
        ['Name', 'What it changes'],
        theming.variables.map(v => [mono(v.name), prose(v.docs)]),
      )}
    </section>
  </div>`;

const appStylesView = `
  <div class="view" id="app-styles" hidden>
    <div class="field">
      <div class="head"><h1>App styles</h1><p>${prose(appStyles.summary)}</p></div>
    </div>
    <section class="section"><h2>Use them</h2>${exampleList(appStyles.examples(PACKAGE))}</section>
    <section class="section">
      <h2>What it styles</h2>
      ${table(
        ['Tag', 'What it gets'],
        appStyles.tags.map(row => row.map(prose)),
      )}
    </section>
  </div>`;

const menuGroup = (title, pages) => `
  <section>
    <h2>${title}</h2>
    <ul>${pages.map(({ id, title }) => `<li><a href="#${id}">${esc(title)}</a></li>`).join('')}</ul>
  </section>`;

// Inside the page, the logo follows the theme picker and the accent color.
for (const place of document.querySelectorAll('.logo')) {
  place.innerHTML = logo;
}

// Links to the package and not to this exact version, which may not be published yet.
document.querySelector('#version').innerHTML =
  `<a href="https://www.npmjs.com/package/${PACKAGE}" aria-label="v${__VERSION__} on npm" target="_blank">v${__VERSION__}</a> · <a href="https://github.com/zovorap/web-elements/blob/main/CHANGELOG.md" target="_blank">Changelog</a>`;

document.querySelector('#links').innerHTML =
  menuGroup('Guide', [
    { id: 'start', title: 'Getting started' },
    { id: 'theming', title: 'Theming' },
    { id: 'app-styles', title: 'App styles' },
  ]) + menuGroup('Elements', elements);
document.querySelector('#main').innerHTML =
  startView + themingView + appStylesView + elements.map(elementView).join('');

// What an example can only set from code.
for (const el of elements) {
  for (const example of el.examples) {
    example.setUp?.(document.getElementById(`${el.id}-examples`));
  }
}

/** The playground's current markup, without what the elements add to themselves. */
function currentMarkup(live) {
  const copy = live.cloneNode(true);

  for (const node of copy.querySelectorAll('.hydrated')) {
    node.classList.remove('hydrated');

    if (!node.className) {
      node.removeAttribute('class');
    }
  }

  // Only for the keyboard and for screen readers, from the tooltip.
  for (const node of copy.querySelectorAll('zwe-tooltip > *')) {
    node.removeAttribute('tabindex');
    node.removeAttribute('aria-label');
    node.removeAttribute('aria-description');
  }

  // Only for screen readers, from the popover that it opens.
  for (const node of copy.querySelectorAll('[slot="trigger"]')) {
    node.removeAttribute('aria-haspopup');
    node.removeAttribute('aria-expanded');
  }

  // Its place, from the element around it.
  for (const node of copy.querySelectorAll('zwe-resizable-panel')) {
    node.removeAttribute('style');
  }

  // What an element made of its `html`.
  for (const node of copy.querySelectorAll('.zwe-html')) {
    node.remove();
  }

  return copy.innerHTML.trim().replace(/=""/g, '');
}

/** Builds the option fields of an element from its documentation, and keeps them in step with the live copy. */
function setUpPlayground(el) {
  const view = document.getElementById(el.id);
  const live = view.querySelector('.live');
  const form = view.querySelector('form.controls');
  const chosen = {};
  const target = tag => live.querySelectorAll(tag)[chosen[tag] ?? 0];
  const fields = [];

  const field = (id, label, control) =>
    `<div class="control"><label for="${id}">${esc(label)}</label>${control}</div>`;

  // The `variant` keeps the look of these fields when the page changes it for all others with `formService`.
  const textField = (id, label, attributes = '') =>
    field(
      id,
      label,
      `<zwe-input id="${id}" label="${esc(label)}" variant="filled" autocomplete="off" ${attributes}></zwe-input>`,
    );

  /** Each choice is a value, or a value and its label. */
  const selectField = (id, label, choices, attributes = '') =>
    field(
      id,
      label,
      `<zwe-select id="${id}" label="${esc(label)}" variant="filled" ${choices.length > 10 ? 'has-filter' : ''} ${attributes}>${choices
        .map(choice => [choice].flat())
        .map(
          ([value, text = value]) =>
            `<option value="${esc(value)}">${esc(text)}</option>`,
        )
        .join('')}</zwe-select>`,
    );

  const toggleField = (id, label) =>
    `<zwe-toggle id="${id}" label="${esc(label)}" label-position="start"></zwe-toggle>`;

  const propField = (tag, prop) => {
    // Starts with the page, because two pages can have the same element.
    const id = `${el.id}-${tag}-${prop.name}`;
    fields.push({ id, tag, prop });
    const choices = prop.values
      .filter(v => v.value !== undefined)
      .map(v => v.value);

    if (choices.length && prop.default === undefined) {
      choices.unshift(['', 'not set']);
    }

    if (prop.type === 'boolean') {
      return toggleField(id, prop.attr);
    }

    if (choices.length) {
      return selectField(id, prop.attr, choices);
    }

    if (!isNumber(prop)) {
      return textField(id, prop.attr);
    }

    const isLimit = ['min', 'max'].includes(prop.name);
    // With a `min` below 0, phones show keys with a minus.
    const canBeNegative = isLimit || prop.name === 'distance';
    // More decimals than anyone needs, because these can be any number.
    const decimals = isLimit || prop.name === 'step' ? 10 : 0;

    return textField(
      id,
      prop.attr,
      `type="number" ${canBeNegative ? 'min="-1000000000"' : ''} max-fraction-digits="${decimals}"`,
    );
  };

  // Options that the demo file defines itself, for styles that have no element to read them from.
  const options = (el.options ?? []).map((option, i) => ({
    ...option,
    id: `${el.id}-option-${i}`,
  }));

  const optionField = ({ id, label, choices }) =>
    choices ? selectField(id, label, choices) : toggleField(id, label);

  const styles = [
    ...new Map(
      el.tags.flatMap(tag => docsFor(tag).styles).map(s => [s.name, s]),
    ).values(),
  ];
  const events = el.tags.flatMap(tag => docsFor(tag).events);

  const panels =
    (styles.length
      ? `<zwe-accordion-item heading="Styling"><fieldset>${styles
          .map(({ name }) => {
            const isColor = /(color|background)$/.test(name);
            const owner = el.tags.find(tag => name.startsWith(`--${tag}-`));
            const label = name.replace(`--${owner}-`, '').replaceAll('-', ' ');

            // The browser's color picker has no transparency, so backgrounds get a slider for it.
            const opacity = name.endsWith('background')
              ? field(
                  `${el.id}-opacity${name}`,
                  `${label} opacity`,
                  `<input id="${el.id}-opacity${name}" data-opacity="${name}" type="range" min="0" max="100">`,
                )
              : '';

            const id = `${el.id}-style${name}`;

            // There is no element for colors, or for the slider above.
            const input = isColor
              ? field(
                  id,
                  label,
                  `<input id="${id}" data-style="${name}" type="color">`,
                )
              : textField(
                  id,
                  label,
                  `data-style="${name}" placeholder="${esc(el.hints?.[name] ?? '')}"`,
                );

            return input + opacity;
          })
          .join('')}</fieldset></zwe-accordion-item>`
      : '') +
    (events.length
      ? `<zwe-accordion-item heading="Events" is-open><ol class="log" aria-live="polite"><li>${esc(el.eventsHint)}</li></ol></zwe-accordion-item>`
      : '');

  form.innerHTML =
    '<div class="options">' +
    (options.length
      ? `<fieldset><legend>Options</legend>${options.map(optionField).join('')}</fieldset>`
      : '') +
    el.tags
      .map(tag => {
        const copies = live.querySelectorAll(tag).length;
        const picker =
          copies > 1
            ? selectField(
                `${el.id}-${tag}-pick`,
                'Item to change',
                Array.from({ length: copies }, (_, n) => [n, `Item ${n + 1}`]),
                `value="0" data-pick="${tag}"`,
              )
            : '';
        const props = docsFor(tag).props.filter(
          p => p.attr && !el.hiddenOptions?.includes(`${tag}.${p.name}`),
        );

        return `<fieldset><legend><code>&lt;${tag}&gt;</code></legend>${picker}${props.map(p => propField(tag, p)).join('')}</fieldset>`;
      })
      .join('') +
    '</div>' +
    (panels
      ? `<zwe-accordion heading-level="2">${panels}</zwe-accordion>`
      : '') +
    `<button class="zwe-button --secondary" type="reset">Reset</button>`;

  /** Fills the color fields that nobody changed with what the element uses now. */
  const showDefaultColors = () => {
    const changed = live.querySelector(el.tags[0])?.style;

    for (const input of form.querySelectorAll('input[type="color"]')) {
      const name = input.dataset.style;
      const owner = el.tags.find(tag =>
        docsFor(tag).styles.some(style => style.name === name),
      );
      const value =
        !changed?.getPropertyValue(name) &&
        defaultColor(live.querySelector(owner), name);

      if (value) {
        const opacity = form.querySelector(`[data-opacity="${name}"]`);
        input.value = opacity ? value.color : value.solid;

        if (opacity) {
          opacity.value = value.opacity;
        }
      }
    }
  };

  const refresh = () => {
    // Before the code is shown, so that it has this too.
    el.fitPlayground?.(live);

    // An element that people don't use as a tag has its own code to show.
    view.querySelector('.markup code').textContent =
      el.playgroundCode?.(live) ?? currentMarkup(live);

    for (const { id, tag, prop } of fields) {
      const control = document.getElementById(id);
      const value = target(tag)[prop.name];

      if (prop.type === 'boolean') {
        control.isChecked = !!value;
      } else if (control !== document.activeElement) {
        control.value = String(value ?? '');
      }
    }

    for (const { id, choices, read } of options) {
      document.getElementById(id)[choices ? 'value' : 'isChecked'] = read(
        live.firstElementChild,
      );
    }

    // An element shows a changed option in the next frame.
    requestAnimationFrame(() => requestAnimationFrame(showDefaultColors));
  };

  /** The value of a styling field, with the opacity next to it if it has one. */
  const styleValue = name => {
    const { value } = form.querySelector(`[data-style="${name}"]`);
    const opacity = form.querySelector(`[data-opacity="${name}"]`)?.value;

    if (!opacity || opacity === '100') {
      return value;
    }

    const [red, green, blue] = value
      .match(/[\da-f]{2}/g)
      .map(part => Number.parseInt(part, 16));

    return `rgb(${red} ${green} ${blue} / ${opacity}%)`;
  };

  /** Applies what a person changed in one of the fields to the live copy. */
  const onControlChange = control => {
    if (control.dataset.pick) {
      chosen[control.dataset.pick] = Number(control.value);
    }

    const style = control.dataset.style ?? control.dataset.opacity;

    if (style) {
      const opacity = form.querySelector(`[data-opacity="${style}"]`);

      // A new color would stay invisible on an element that has no background by default.
      if (control.dataset.style && opacity?.value === '0') {
        opacity.value = 100;
      }

      live
        .querySelector(el.tags[0])
        .style.setProperty(style, styleValue(style));
    }

    const option = options.find(o => o.id === control.id);

    if (option) {
      option.write(
        live.firstElementChild,
        option.choices ? control.value : control.isChecked,
      );
    }

    const match = fields.find(f => f.id === control.id);

    if (match) {
      const { tag, prop } = match;
      const node = target(tag);

      if (prop.type === 'boolean') {
        // Not every element writes this attribute itself, and the code next to it has to show it.
        node.toggleAttribute(prop.attr, control.isChecked);
        node[prop.name] = control.isChecked;
      } else {
        // While people type, a number can still have zeros that the markup doesn't need, such as 5.0.
        const value =
          isNumber(prop) && control.value
            ? String(Number(control.value))
            : control.value;

        // Only write attributes that differ from the default, so the markup stays short.
        const isDefault = value === (prop.default ?? '').replace(/^'|'$/g, '');

        if (isDefault) {
          node.removeAttribute(prop.attr);
        } else {
          node.setAttribute(prop.attr, value);
        }

        if (isDefault && prop.default === undefined) {
          node[prop.name] = undefined;
        } else {
          node[prop.name] =
            /\d/.test(prop.type) || isNumber(prop) ? Number(value) : value;
        }
      }
    }

    refresh();
  };

  // Listens on the way down, because these events don't bubble.
  for (const name of ['zweInput', 'zweChange']) {
    form.addEventListener(name, event => onControlChange(event.target), {
      capture: true,
    });
  }

  // For the browser's own fields. The ones inside our elements fire this event too, with the element as the target.
  form.addEventListener('input', event => {
    if (event.target.localName === 'input') {
      onControlChange(event.target);
    }
  });

  form.addEventListener('submit', event => event.preventDefault());

  const log = form.querySelector('.log');

  // A group and its options can have an event with the same name.
  for (const event of new Set(events.map(({ event }) => event))) {
    const onEvent = e => {
      if (!log.dataset.isUsed) {
        log.replaceChildren();
      }

      log.dataset.isUsed = 'yes';
      const line = document.createElement('li');
      const position =
        [...live.querySelectorAll(e.target.localName)].indexOf(e.target) + 1;
      // Some events have nothing more to tell.
      const detail = e.detail === null ? '' : `: ${JSON.stringify(e.detail)}`;
      line.textContent = `${event}, item ${position}${detail}`;
      log.prepend(line);

      while (log.children.length > 3) {
        log.lastChild.remove();
      }
    };

    // Listens on the way down, because the events of form elements don't bubble.
    live.addEventListener(event, onEvent, { capture: true });
  }

  // Start again from the original markup.
  form.addEventListener('reset', () => {
    live.innerHTML = el.playground;

    for (const tag in chosen) {
      delete chosen[tag];
    }

    // The fields go back to their first values after this event.
    setTimeout(refresh);
  });

  const observer = new MutationObserver(refresh);
  observer.observe(live, { attributes: true, childList: true, subtree: true });
  // The default colors follow the theme.
  observer.observe(document.documentElement, {
    attributeFilter: ['data-zwe-theme'],
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener(
    'change',
    refresh,
  );
  requestAnimationFrame(refresh);
}

elements.forEach(setUpPlayground);

document.addEventListener('click', async ({ target }) => {
  const button = target.closest?.('[data-copy]');

  if (!button) {
    return;
  }

  try {
    await navigator.clipboard.writeText(
      button.parentElement.querySelector('code').textContent,
    );
    button.textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren(
      button.parentElement.querySelector('code'),
    );
    button.textContent = 'Selected';
  }

  setTimeout(() => (button.textContent = 'Copy'), 1500);
});

/** Applies the chosen theme and remembers it. Some previews block storage, so that part may fail. */
const themePicker = document.querySelector('#theme');

function applyTheme() {
  // A page that embeds the demo can set data-theme. "System" follows it.
  const system = document.documentElement.dataset.theme ?? 'auto';
  document.documentElement.dataset.zweTheme =
    themePicker.value === 'auto' ? system : themePicker.value;
}

themePicker.addEventListener('zweChange', () => {
  applyTheme();

  try {
    localStorage.setItem('zwe-theme', themePicker.value);
  } catch {}
});

try {
  const saved = localStorage.getItem('zwe-theme');

  if (saved) {
    themePicker.value = saved;
  }
} catch {}

new MutationObserver(applyTheme).observe(document.documentElement, {
  attributeFilter: ['data-theme'],
});
applyTheme();

/** Shows the page that the address points to, or the page around the section it points to. */
function route() {
  const spot =
    document.getElementById(location.hash.slice(1)) ??
    document.getElementById('start');
  const view = spot.closest('.view') ?? document.getElementById('start');

  for (const other of document.querySelectorAll('.view')) {
    other.hidden = other !== view;

    // The examples of different pages use the same class names, and a hidden page still styles the whole document.
    for (const style of other.querySelectorAll('style')) {
      style.disabled = other !== view;
    }
  }

  for (const link of document.querySelectorAll('#links a')) {
    if (link.hash === `#${view.id}`) {
      link.setAttribute('aria-current', 'page');
      // In a long menu, the current page can be outside the visible part.
      link.scrollIntoView({ block: 'nearest' });
    } else {
      link.removeAttribute('aria-current');
    }
  }

  if (spot === view) {
    scrollTo(0, 0);
  } else {
    spot.scrollIntoView();
  }
}

const menu = document.querySelector('#menu');
const closeMenu = () => menu.hidePopover();

// Also closes it for a link to the page that is already open.
menu.addEventListener('click', ({ target }) => {
  if (target.closest('a')) {
    closeMenu();
  }
});

// On a wide screen the menu is part of the page, so it must not stay open as a popover.
matchMedia('(min-width: 900px)').addEventListener('change', closeMenu);

// The address holds the current page, so this link moves the focus without changing it.
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('#main').focus();
});

addEventListener('hashchange', route);
route();
