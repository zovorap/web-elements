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

/** Where the bracket is that closes the one before `from`. */
function closingBracket(css, from) {
  let end = from;

  for (let depth = 1; depth > 0; end++) {
    depth += { '(': 1, ')': -1 }[css[end]] ?? 0;
  }

  return end - 1;
}

/** What a piece of CSS uses when a CSS variable is not set: the second part of `var(--name, …)`. */
export function fallbackIn(css, name) {
  const [start] = css.match(new RegExp(`var\\(\\s*${name}\\s*,`)) ?? [];

  if (!start) {
    return undefined;
  }

  const from = css.indexOf(start) + start.length;

  return css.slice(from, closingBracket(css, from)).trim();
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
 * A CSS color as `#rrggbb`, with the opacity in percent. The browser works it out in `place`, so it can use the
 * variables that are set there. `variables` has more of them, as pairs of a name and a value.
 */
export function colorIn(place, color, variables = []) {
  const probe = document.createElement('span');

  for (const [name, value] of variables) {
    probe.style.setProperty(name, value);
  }

  probe.style.display = 'none';
  probe.style.color = color;
  probe.style.backgroundColor = 'var(--zwe-color-background, Canvas)';
  place.append(probe);
  const style = getComputedStyle(probe);
  const { rgb, opacity } = channels(style.color);
  const page = channels(style.backgroundColor).rgb;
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

/** The rule that sets what an element uses while its CSS variable `name` is not set. */
function ruleFor(element, name) {
  const rules = element?.shadowRoot
    ? rulesOf(element).filter(
        ({ style }) => fallbackIn(style.cssText, name) !== undefined,
      )
    : [];

  // A message that isn't there and a hovered heading have no element now, but their rule still tells the value.
  return rules.findLast(each => isInUse(element, each)) ?? rules[0];
}

/**
 * The value that an element uses while its CSS variable `name` is not set, such as `0.75rem`. For variables that hold
 * no color. Comes from the element's own styles, like `defaultColor`.
 */
export function defaultValue(element, name) {
  const rule = ruleFor(element, name);

  if (!rule) {
    return undefined;
  }

  const place = rule.selectorText.includes(':host')
    ? element
    : (element.shadowRoot.querySelector(rule.selectorText) ?? element);
  const style = getComputedStyle(place);
  let value = fallbackIn(rule.style.cssText, name);

  // Puts in the values of other variables, also of the ones in their own fallback.
  for (
    let start = value.indexOf('var(');
    start >= 0;
    start = value.indexOf('var(')
  ) {
    const end = closingBracket(value, start + 'var('.length);
    const [other] = value.slice(start).match(/--[\w-]+/);

    value =
      value.slice(0, start) +
      (style.getPropertyValue(other).trim() || fallbackIn(value, other)) +
      value.slice(end + 1);
  }

  if (!value.includes('calc(')) {
    return value;
  }

  // The browser does the sum, and keeps the unit.
  const probe = document.createElement('span');
  probe.style.width = value;

  return probe.style.width.replace(/^calc\((.*)\)$/, '$1');
}

/**
 * The color that an element uses while its CSS variable `name` is not set, as in `colorIn`.
 * Comes from the element's own styles, so it follows the theme and never differs from the real one.
 */
export function defaultColor(element, name) {
  const rule = ruleFor(element, name);

  if (!rule) {
    return undefined;
  }

  return colorIn(
    element.shadowRoot,
    fallbackIn(rule.style.cssText, name),
    [...rule.style]
      .filter(property => property.startsWith('--'))
      .map(property => [property, rule.style.getPropertyValue(property)]),
  );
}
