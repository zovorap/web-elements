import styles from '@styles/message/html.scss?inline';

/** The tags that text may have. */
const TAGS = new Set([
  ...['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  ...['div', 'section', 'p', 'br', 'hr'],
  ...['ul', 'ol', 'li', 'dl', 'dt', 'dd'],
  ...['a', 'b', 'strong', 'i', 'em', 'u', 'code', 'span'],
  'zwe-icon',
]);

/** What is inside these tags is not text for people, so it goes too. Of any other tag, the text stays. */
const DROPPED_TAGS = new Set([
  ...['script', 'style', 'title', 'template', 'noscript'],
  ...['svg', 'math', 'canvas', 'audio', 'video', 'object'],
  ...['iframe', 'noembed', 'noframes', 'select', 'textarea'],
]);

const LINK_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

const SIDE =
  '(top|right|bottom|left|block-start|block-end|inline-start|inline-end)';

/** These can't load anything or paint outside the element, whatever their value is. */
const COLOR_PROPERTIES = new RegExp(
  `^(color|background-color|text-decoration-color|border-${SIDE}-color)$`,
);

/** The other CSS properties that `style` may have, as browsers name them after splitting up `margin` and the like. */
const PROPERTIES = new RegExp(
  `^(${[
    'font-(family|size|style|weight|variant-[a-z-]+)',
    'line-height|(letter|word)-spacing|vertical-align',
    'text-(align|transform|wrap|wrap-mode|wrap-style)',
    'text-decoration-(line|style|thickness)',
    'white-space(-collapse)?|word-break|overflow-wrap|hyphens',
    'list-style-(type|position)|opacity',
    `(margin|padding)-${SIDE}|border-${SIDE}-(width|style)`,
    'border-(top|bottom|start|end)-(left|right|start|end)-radius',
    '((min|max)-)?(width|height|inline-size|block-size)',
    'display|order|flex-(direction|wrap|grow|shrink|basis)',
    '(align|justify)-(content|items|self)|(row|column)-gap',
  ].join('|')})$`,
);

/** Functions such as `url()` and `var()`, escaped characters, and numbers below zero, which move text over other text. */
const UNSAFE_VALUE = /[(\\]|(^|\s)-[\d.]/;

/** Text before and after these is not one word, although there is no space between them. */
const SEPARATE_TAGS =
  'h1, h2, h3, h4, h5, h6, div, section, p, br, hr, ul, ol, li, dl, dt, dd';

/** The page can use it to change the look of everything with HTML from a string. */
const CLASS = 'zwe-html';

let sheet: CSSStyleSheet | undefined;

/**
 * Turns a string into elements that are safe to add to the page.
 *
 * The browser reads the string in a separate document, where nothing runs or loads. From that, this makes new elements
 * and copies only what is on the lists above. Never add nodes of that document, or their `innerHTML`, to the page.
 */
export function sanitizeHtml(html: string): DocumentFragment {
  const fragment = document.createDocumentFragment();

  // Plain text doesn't need the parser, which some pages forbid with Trusted Types.
  if (!/[<&]/.test(html)) {
    fragment.append(html);

    return fragment;
  }

  const { body } = new DOMParser().parseFromString(html, 'text/html');

  return copySafely(body, fragment);
}

/**
 * Makes an element with a string as safe HTML, for a slot. It belongs in the element itself and not in its shadow DOM,
 * because that is where classes of the page work.
 */
export function createHtml(html: string, slot: string) {
  const element = document.createElement('div');
  element.className = CLASS;
  element.slot = slot;
  element.append(sanitizeHtml(html));

  return element;
}

/** The text of an element in one line, for a place that can't have HTML, such as an attribute. */
export function textOf(element: Element): string {
  const copy = element.cloneNode(true) as Element;

  for (const each of copy.querySelectorAll(SEPARATE_TAGS)) {
    each.before(' ');
    each.after(' ');
  }

  return copy.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

/** Adds the default look of `createHtml` to the page or the shadow DOM that an element is in, once. */
export function addHtmlStyles(element: Element) {
  const root = element.getRootNode() as Document | ShadowRoot;

  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(styles);
  }

  if (!root.adoptedStyleSheets.includes(sheet)) {
    root.adoptedStyleSheets.push(sheet);
  }
}

function copySafely<T extends Node>(source: Node, target: T): T {
  for (const node of source.childNodes) {
    if (node instanceof Text) {
      target.appendChild(document.createTextNode(node.data));
    } else if (node instanceof Element && !DROPPED_TAGS.has(node.localName)) {
      copySafely(
        node,
        TAGS.has(node.localName)
          ? target.appendChild(createSafely(node))
          : target,
      );
    }
  }

  return target;
}

function createSafely(source: Element) {
  const element = document.createElement(source.localName);
  const classes = source.getAttribute('class');

  if (classes) {
    element.className = classes;
  }

  copyStyle(source, element);

  if (element instanceof HTMLAnchorElement) {
    copyLink(source, element);
  }

  if (element.localName === 'zwe-icon') {
    copyIcon(source, element);
  }

  return element;
}

function copyStyle(source: Element, target: HTMLElement) {
  // Read by an element of the separate document, so that nothing loads. A strict Content Security Policy allows this,
  // but not a style attribute.
  const { style } = source.ownerDocument.createElement('div');
  style.cssText = source.getAttribute('style') ?? '';

  for (const name of style) {
    const value = style.getPropertyValue(name);
    const isSafe =
      COLOR_PROPERTIES.test(name) ||
      (PROPERTIES.test(name) && !UNSAFE_VALUE.test(value));

    if (isSafe) {
      target.style.setProperty(name, value);
    }
  }
}

function copyLink(source: Element, link: HTMLAnchorElement) {
  const href = source.getAttribute('href');
  const target = source.getAttribute('target');
  const title = source.getAttribute('title');

  if (href !== null && isSafeAddress(href)) {
    link.setAttribute('href', href);
  }

  if (target) {
    link.setAttribute('target', target);
    // Otherwise the other page could send this one to another address.
    link.setAttribute('rel', 'noopener');
  }

  if (title) {
    link.setAttribute('title', title);
  }
}

function copyIcon(source: Element, icon: Element) {
  for (const name of ['name', 'label']) {
    const value = source.getAttribute(name);

    if (value !== null) {
      icon.setAttribute(name, value);
    }
  }
}

/** Leaves reading the address to the browser, because `javascript:` can be written in many ways. */
function isSafeAddress(href: string) {
  try {
    // A relative address takes the protocol of the second one, and any other address keeps its own.
    const { protocol } = new URL(href, 'https://example.com');

    return LINK_PROTOCOLS.has(protocol);
  } catch {
    return false;
  }
}
