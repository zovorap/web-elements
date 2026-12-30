/** All style rules in the shadow DOM of an element, also the ones inside @media and other rules. */
function rulesOf({ shadowRoot }) {
  const flat = rules =>
    [...rules].flatMap(rule => [
      ...(rule.selectorText ? [rule] : []),
      ...flat(rule.cssRules ?? []),
    ]);

  return [...shadowRoot.adoptedStyleSheets, ...shadowRoot.styleSheets].flatMap(
    sheet => flat(sheet.cssRules),
  );
}

/** Whether a rule applies to something that the element shows now. */
function isInUse({ shadowRoot }, { selectorText }) {
  return (
    selectorText.includes(':host') || shadowRoot.querySelector(selectorText)
  );
}

/** What a rule uses when a CSS variable is not set: the second part of `var(--name, …)`. */
function fallbackIn({ style }, name) {
  const css = style.cssText;
  const [start] = css.match(new RegExp(`var\\(\\s*${name}\\s*,`)) ?? [];

  if (!start) {
    return undefined;
  }

  const from = css.indexOf(start) + start.length;
  let end = from;

  // The value ends at the bracket that closes var().
  for (let depth = 1; depth > 0; end++) {
    depth += { '(': 1, ')': -1 }[css[end]] ?? 0;
  }

  return css.slice(from, end - 1).trim();
}

/** Red, green and blue from 0 to 255, and the opacity from 0 to 1. */
function channels(color) {
  const [red, green, blue, opacity = 1] = color
    .match(/[\d.]+(e-\d+)?/g)
    .map(Number);
  // What color-mix() makes has channels from 0 to 1.
  const scale = color.startsWith('color(') ? 255 : 1;

  return { rgb: [red, green, blue].map(channel => channel * scale), opacity };
}

const hex = rgb =>
  `#${rgb.map(channel => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

/**
 * The color that an element uses while its CSS variable `name` is not set, as `#rrggbb`, with the opacity in percent.
 * Comes from the element's own styles, so it follows the theme and never differs from the real one.
 */
export function defaultColor(element, name) {
  const rules = element?.shadowRoot
    ? rulesOf(element).filter(rule => fallbackIn(rule, name))
    : [];

  // A message that isn't there and a hovered heading have no element now, but their rule still tells the color.
  const rule = rules.findLast(each => isInUse(element, each)) ?? rules[0];

  if (!rule) {
    return undefined;
  }

  // The browser works out the color, in the place where the element would.
  const probe = document.createElement('span');

  for (const property of rule.style) {
    if (property.startsWith('--')) {
      probe.style.setProperty(property, rule.style.getPropertyValue(property));
    }
  }

  probe.style.display = 'none';
  probe.style.color = fallbackIn(rule, name);
  probe.style.backgroundColor = 'var(--zwe-color-background, Canvas)';
  element.shadowRoot.append(probe);
  const { color, backgroundColor } = getComputedStyle(probe);
  const { rgb, opacity } = channels(color);
  const page = channels(backgroundColor).rgb;
  probe.remove();

  return {
    color: hex(rgb),
    opacity: Math.round(opacity * 100),
    /** The same color without transparency, as it looks on the page. */
    solid: hex(
      rgb.map((channel, i) => channel * opacity + page[i] * (1 - opacity)),
    ),
  };
}
