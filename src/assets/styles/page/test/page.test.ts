import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '@styles/app.scss';

const root = document.createElement('main');
// The mouse can rest here after another test file, and its hover color would end up in the snapshots.
root.style.pointerEvents = 'none';

const content = `
  <h1>Title</h1>
  <h2>Section</h2>
  <h3>Part</h3>
  <h4>Detail</h4>
  <p>Text with a <a href="#x">link</a>, <a>no link</a>, <code>code</code> and <small>small print</small>.</p>
  <ul><li>One<ol><li>Nested</li></ol></li></ul>
  <blockquote>Quote</blockquote>
  <pre><code>const a = 1;</code></pre>
  <hr>
  <table><thead><tr><th>Head</th></tr></thead><tbody><tr><td>Cell</td></tr></tbody></table>
  <input value="Field">
  <p>Last</p>`;

const looks = [
  'color',
  'background-color',
  'font-family',
  'font-size',
  'font-weight',
  'line-height',
  'margin',
  'padding',
  'border-block-end',
  'border-inline-start',
];

/** The styles of every tag in the content, by tag name. */
function look() {
  return Object.fromEntries(
    [...root.querySelectorAll('main > div *')].map((node, i) => [
      `${i} ${node.localName}`,
      Object.fromEntries(
        looks.map(name => [
          name,
          getComputedStyle(node).getPropertyValue(name),
        ]),
      ),
    ]),
  );
}

const styleOf = (selector: string) =>
  getComputedStyle(root.querySelector(selector)!);

beforeEach(() => document.body.append(root));
afterEach(() => root.remove());

describe('plain tags', () => {
  it.each(['light', 'dark'])('match the snapshot: %s', theme => {
    root.innerHTML = `<div data-zwe-theme="${theme}">${content}</div>`;
    expect(look()).toMatchSnapshot();
  });

  it('follow the page without a theme', () => {
    root.innerHTML = `<div style="color: rgb(200, 0, 0)">${content}</div>`;
    expect(styleOf('h1').color).toBe('rgb(200, 0, 0)');
    expect(styleOf('p').color).toBe('rgb(200, 0, 0)');
  });

  it('show the focus ring in the accent color', () => {
    root.innerHTML = `<div data-zwe-theme="light">${content}</div>`;
    root.querySelector('input')!.focus();
    expect(styleOf('input').outline).toBe('2px solid rgb(15, 118, 110)');
  });
});

describe('rules of the page', () => {
  it('win, also for plain tags and when they come first', () => {
    const style = document.createElement('style');
    style.textContent =
      'a { color: rgb(1, 2, 3); } h1 { margin: 7px; } p { margin: 9px; }';
    document.head.prepend(style);
    root.innerHTML = `<div data-zwe-theme="light">${content}</div>`;
    expect(styleOf('a').color).toBe('rgb(1, 2, 3)');
    expect(styleOf('h1').margin).toBe('7px');
    expect(styleOf('p:last-child').margin).toBe('9px');
    style.remove();
  });
});

describe('everything in theme.css', () => {
  it('is included, and buttons keep their own look', () => {
    root.innerHTML = `
      <div data-zwe-theme="light">
        <a class="zwe-button --primary" href="#x">Link</a>
      </div>`;
    const { color, backgroundColor, fontWeight } = styleOf('a');
    expect({ color, backgroundColor, fontWeight }).toEqual({
      color: 'rgb(255, 255, 255)',
      backgroundColor: 'rgb(15, 118, 110)',
      fontWeight: '600',
    });
  });
});
