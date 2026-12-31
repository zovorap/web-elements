import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sanitizeHtml } from '@utils/html';

const root = document.createElement('main');
/** What the attacks below try to call. */
const attack = vi.fn();

Object.assign(window, { attack });

function clean(html: string) {
  root.replaceChildren(sanitizeHtml(html));

  return root.innerHTML;
}

beforeEach(() => document.body.append(root));

afterEach(() => {
  root.remove();
  attack.mockReset();
});

describe('plain text', () => {
  it('needs no parser, which Trusted Types can forbid', () => {
    const parse = vi.spyOn(DOMParser.prototype, 'parseFromString');
    expect(clean('Saved, 3 > 2')).toBe('Saved, 3 &gt; 2');
    expect(parse).not.toHaveBeenCalled();
    parse.mockRestore();
  });
});

describe('what stays', () => {
  it.each([
    '<h1>1</h1><h2>2</h2><h3>3</h3><h4>4</h4><h5>5</h5><h6>6</h6>',
    '<section><div><p>One<br>Two</p><hr></div></section>',
    '<ul><li>One</li></ul><ol><li>Two</li></ol>',
    '<dl><dt>Name</dt><dd>Value</dd></dl>',
    '<b>1</b><strong>2</strong><i>3</i><em>4</em><u>5</u><code>6</code><span>7</span>',
    'Plain text, 2 &lt; 3 &amp; 4',
    '<zwe-icon name="info" label="Note"></zwe-icon>',
  ])('keeps %s', html => {
    expect(clean(html)).toBe(html);
  });

  it.each([
    'https://example.com/a?b=c#d',
    'http://example.com',
    'HTTPS://example.com',
    'mailto:me@example.com',
    '//example.com/a',
    '/reports/42',
    'reports/42',
    '../reports',
    '?page=2',
    '#top',
    '',
  ])('keeps the address "%s"', href => {
    const html = `<a href="${href}">Open</a>`;
    expect(clean(html)).toBe(html);
  });

  it('keeps the title and the target of a link, but not its rel', () => {
    expect(
      clean(
        '<a href="/a" title="Report" target="_blank" rel="opener">Open</a>',
      ),
    ).toBe(
      '<a href="/a" target="_blank" rel="noopener" title="Report">Open</a>',
    );
  });

  it('keeps classes', () => {
    const html =
      '<p class="note --big">Hi <a class="zwe-button" href="/a">you</a></p>';
    expect(clean(html)).toBe(html);
  });

  it.each([
    'color: red',
    'color: var(--zwe-color-danger)',
    'background-color: light-dark(rgb(1, 2, 3), rgb(4, 5, 6))',
    'font-size: 2em',
    'font-weight: 700',
    'font-family: -apple-system, Arial',
    'text-align: center',
    'text-decoration-line: underline',
    'margin: 4px 8px',
    'padding-inline-start: 1rem',
    'border: 1px solid red',
    'border-radius: 4px',
    'width: 50%',
    'max-width: 200px',
    'display: flex',
    'justify-content: space-between',
    'gap: 8px',
    'white-space: nowrap',
  ])('keeps the style %s', css => {
    clean(`<p style="${css}">Hi</p>`);
    const { style } = root.querySelector('p')!;
    const expected = document.createElement('p').style;
    expected.cssText = css;
    // `border` also resets the image of the border, which is not on the list.
    const names = [...expected].filter(
      name => !name.startsWith('border-image'),
    );
    expect(names.length).toBeGreaterThan(0);

    for (const name of names) {
      expect(style.getPropertyValue(name), name).toBe(
        expected.getPropertyValue(name),
      );
    }
  });

  it('keeps the color of a background with an image', () => {
    clean('<p style="background: red url(x.png)">Hi</p>');
    expect(root.querySelector('p')!.style.cssText).toBe(
      'background-color: red;',
    );
  });

  it('keeps the text of other tags', () => {
    expect(clean('<blink>Hi <b>you</b></blink> <button>there</button>')).toBe(
      'Hi <b>you</b> there',
    );
  });
});

describe('what goes', () => {
  it.each(['p', 'a'])('removes other attributes from %s', tag => {
    expect(
      clean(
        `<${tag} id="x" part="x" slot="x" is="x-y" name="x" onclick="attack()" data-x="x">Hi</${tag}>`,
      ),
    ).toBe(`<${tag}>Hi</${tag}>`);
  });

  it.each([
    'position: fixed',
    'inset: 0',
    'z-index: 9999',
    'transform: scale(9)',
    'translate: 10px',
    'float: left',
    'margin: -5px',
    'margin-top: -.5em',
    'margin: calc(0px - 5px)',
    'margin: var(--x)',
    'margin: 1px var(--x)',
    'width: calc(100vw * 2)',
    'letter-spacing: -1em',
    'background-image: url(https://example.com/a.png)',
    'list-style: url(https://example.com/a.png)',
    'list-style-image: url(https://example.com/a.png)',
    'border-image: url(https://example.com/a.png) 1',
    'cursor: url(https://example.com/a.png), auto',
    'content: url(https://example.com/a.png)',
    'mask: url(https://example.com/a.png)',
    'filter: url(https://example.com/a.svg#a)',
    'background: var(--x, url(https://example.com/a.png))',
    'background: \\75rl(https://example.com/a.png)',
    'animation: x 1s infinite',
    'transition: all 9s',
    'pointer-events: none',
    'opacity: var(--x)',
    '--tone: red',
    '--zwe-color-text: red',
    'behavior: url(x.htc)',
    'color: expression(attack())',
  ])('removes the style %s', css => {
    clean(`<p style="${css}">Hi</p>`);
    // Some of them set harmless properties to their default too.
    expect(root.querySelector('p')!.style.cssText).not.toMatch(
      /[(-]\d|url|var|calc|--|fixed|absolute|image|z-index|scale|float|animation|transition|pointer/,
    );
  });

  it('removes !important', () => {
    clean('<p style="color: red !important">Hi</p>');
    expect(root.querySelector('p')!.style.cssText).toBe('color: red;');
  });

  it.each([
    'javascript:attack()',
    'JaVaScRiPt:attack()',
    '   javascript:attack()',
    '&#1;&#31;javascript:attack()',
    'java\tscript:attack()',
    'java\nscript:attack()',
    'java&#9;script:attack()',
    'java&#10;script:attack()',
    'java&Tab;script&colon;attack()',
    '&#106;&#97;vascript:attack()',
    '&#x6A;&#x61;vascript:attack()',
    'javascript://example.com/%0Aattack()',
    'vbscript:attack()',
    'data:text/html,<script>attack()</script>',
    `data:text/html;base64,${btoa('<script>attack()</script>')}`,
    'blob:https://example.com/1',
    'file:///a.txt',
    'view-source:https://example.com',
    'intent://example.com#Intent;end',
    'https://',
  ])('removes the address %j', href => {
    expect(clean(`<a href="${href}">Open</a>`)).toBe('<a>Open</a>');
  });

  it.each([
    '<script>attack()</script>',
    'Hi <script>attack()</script> you',
    '<SCRIPT SRC="https://example.com/a.js"></SCRIPT>',
    '<script>attack()',
    '<scr<script>attack()</script>ipt>attack()</script>',
    '<img src="x" onerror="attack()">',
    '<img src="x" onerror="attack()"',
    '<img/src="x"/onerror="attack()">',
    '<svg onload="attack()"></svg>',
    '<svg><script>attack()</script></svg>',
    '<svg><a href="javascript:attack()"><text>Hi</text></a></svg>',
    '<svg><a><animate attributeName="href" values="javascript:attack()"></animate><text>Hi</text></a></svg>',
    '<svg><foreignObject><p onclick="attack()">Hi</p></foreignObject></svg>',
    '<iframe srcdoc="<script>parent.attack()</script>"></iframe>',
    '<object data="javascript:attack()"></object>',
    '<embed src="javascript:attack()">',
    '<video><source src="x" onerror="attack()"></video>',
    '<style>@import "https://example.com/a.css";</style>',
    '<link rel="stylesheet" href="https://example.com/a.css">',
    '<meta http-equiv="refresh" content="0; url=javascript:attack()">',
    '<base href="https://example.com">',
    '<template><img src="x" onerror="attack()"></template>',
    '<!-- <img src="x" onerror="attack()"> -->',
    '<body onload="attack()">',
    '<form action="javascript:attack()"><input autofocus onfocus="attack()"></form>',
    // These change when a sanitizer writes HTML and the browser reads it a second time.
    '<math><mtext><table><mglyph><style><!--</style><img title="--&gt;&lt;img src=x onerror=attack()&gt;">',
    '<svg></p><style><a title="</style><img src=x onerror=attack()>">',
    '<noscript><p title="</noscript><img src=x onerror=attack()>">',
  ])('makes %s harmless', async html => {
    clean(html);
    await new Promise(resolve => setTimeout(resolve, 30));
    expect(attack).not.toHaveBeenCalled();
    expect(root.querySelectorAll(':not(p)')).toHaveLength(0);

    for (const element of root.querySelectorAll('*')) {
      expect(element.attributes).toHaveLength(0);
    }
  });

  it('removes custom elements and names that hide properties of the page', () => {
    expect(
      clean(
        '<zwe-toast>Hi</zwe-toast><p is="x-y" id="body" name="body">you</p>',
      ),
    ).toBe('Hi<p>you</p>');
  });
});
