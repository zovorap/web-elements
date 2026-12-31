import '@zovorap/web-elements/components/zwe-icon.js';
import docs from '@demo/generated/docs.json';

const names = docs.components
  .find(component => component.tag === 'zwe-icon')
  .props.find(prop => prop.name === 'name')
  .values.map(({ value }) => value);

const outlined = names.filter(name => !name.endsWith('-solid'));
const solid = names.filter(name => name.endsWith('-solid'));

const list = icons =>
  `<ul class="gallery">${icons
    .map(
      name =>
        `<li><zwe-icon name="${name}"></zwe-icon><code>${name}</code></li>`,
    )
    .join('')}</ul>`;

export default {
  id: 'icon',
  title: 'Icon',
  summary:
    'Shows an icon by its name. It takes its color and size from the text around it.',
  tags: ['zwe-icon'],

  playground: `
<zwe-icon name="search" style="font-size: 96px"></zwe-icon>`,

  gallery: {
    title: `All ${names.length} icons`,
    html: `
<h3>Outlined</h3>
${list(outlined)}
<h3>Solid</h3>
<p>Icons with a closed shape also have a solid version. Its sign is cut out, so the background shows through.</p>
${list(solid)}`,
  },

  examples: [
    {
      title: 'Next to text',
      text: 'The icon is as large as the text and has the same color.',
      html: `
<p>
  <zwe-icon name="info"></zwe-icon> Orders leave the same day
</p>
<p style="font-size: 28px; color: #c2410c">
  <zwe-icon name="triangle-alert"></zwe-icon> Two items left
</p>`,
    },
    {
      title: 'Alone in a button',
      text: 'Without text next to it, an icon needs a `label`, so that screen readers can say what the button does.',
      html: `
<button class="zwe-button --secondary" type="button" style="justify-self: start">
  <zwe-icon name="trash" label="Delete"></zwe-icon>
</button>`,
      code: `
<button class="zwe-button --secondary" type="button">
  <zwe-icon name="trash" label="Delete"></zwe-icon>
</button>`,
    },
    {
      title: 'Your own style',
      text: 'Normal CSS works on the element. Use `font-size` for the size, `color` for the color and `stroke-width` for the line thickness.',
      html: `
<style>
  .thin {
    font-size: 48px;
    color: #7c3aed;
    stroke-width: 1;
  }
</style>
<zwe-icon class="thin" name="settings"></zwe-icon>`,
    },
  ],

  accessibility: [
    'Screen readers skip an icon without a `label`, so text next to it is not read twice.',
    'With a `label`, the icon is announced as an image with that name.',
    'Icons cannot be focused. Put them in a button or a link when people should be able to press them.',
  ],
};
