const sample = `
<h1>Page title</h1>
<p>Text with a <a href="#app-styles">link</a>, some <code>code</code> and <small>small print</small>.</p>
<h2>Section</h2>
<ul>
  <li>First point</li>
  <li>Second point</li>
</ul>
<h3>Part of a section</h3>
<blockquote>A quote from someone.</blockquote>
<pre tabindex="0"><code>const answer = 42;</code></pre>
<table>
  <thead><tr><th scope="col">Day</th><th scope="col">Hours</th></tr></thead>
  <tbody>
    <tr><td>Monday</td><td>9 to 18</td></tr>
    <tr><td>Sunday</td><td>Closed</td></tr>
  </tbody>
</table>`;

export default {
  summary:
    'One stylesheet for a whole app: the themes, the button classes, and default styles for plain tags such as headings, links and tables.',

  examples: name => [
    {
      title: 'Load it once',
      text: 'It includes everything in `theme.css`, so you need only one of the two. Use `theme.css` if you want the themes and buttons, but no changes to your own tags.',
      code: `
import '${name}/app.css';

<html data-zwe-theme="auto">`,
    },
    {
      title: 'In SCSS',
      text: 'Sass can put it in your own stylesheet. This needs a build tool that finds npm packages, such as Vite. In a Stencil app, use the second line, in the file that `globalStyle` points to.',
      code: `
@use '${name}/app.css';

// Stencil
@import '~${name}/app.css';`,
    },
    {
      title: 'Plain tags',
      text: 'No classes needed. Colors, spacing and corners follow the [theme](#theming).',
      html: `
<div class="defaults">${sample}
</div>`,
      code: sample,
    },
    {
      title: 'Change what you want',
      text: 'Every rule for a plain tag gives way to yours, whichever loads first. A plain tag selector is enough.',
      code: `
h1 {
  font-size: 3rem;
}

a {
  text-decoration: none;
}`,
    },
  ],

  tags: [
    [
      '`body`',
      'No margin, a line height of 1.55 and the font of the theme, or the system font.',
    ],
    ['`h1` to `h6`', 'Sizes, spacing and evenly filled lines.'],
    [
      '`p`, `ul`, `ol`, `dl`, `blockquote`, `figure`',
      'Space below, except on the last one in its parent.',
    ],
    ['`a`', 'The accent color.'],
    [
      '`code`, `kbd`, `samp`, `pre`',
      'A monospace font. `pre` also has a soft background and scrolls sideways.',
    ],
    ['`table`, `th`, `td`', 'Full width, with a line below each row.'],
    ['`hr`', 'A thin line in the border color.'],
    ['`img`, `video`', 'Never wider than their parent.'],
    [
      '`button`, `input`, `select`, `textarea`',
      'The font of the page. Checkboxes, radio buttons and sliders use the accent color.',
    ],
    ['Any tag with keyboard focus', 'A focus ring in the accent color.'],
    [
      'Every tag',
      '`box-sizing: border-box`, so padding and borders count toward the width.',
    ],
  ],
};
