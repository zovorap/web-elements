import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '@components/input/input';
import '@components/multiselect/multiselect';
import '@components/select/select';
import '@components/textarea/textarea';
import { formService } from '@services/form.service';

const root = document.createElement('main');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));

const isUnderlined = (field: Element) =>
  field
    .shadowRoot!.querySelector('[part="box"]')!
    .classList.contains('--underlined');

beforeEach(() => document.body.append(root));

afterEach(() => {
  root.remove();
  formService.configure({ fieldVariant: 'outlined' });
});

describe.each(['zwe-input', 'zwe-textarea', 'zwe-select', 'zwe-multiselect'])(
  'the variant of %s',
  tag => {
    const mount = async (attributes = '') => {
      root.innerHTML = `<${tag} ${attributes}></${tag}>`;
      await settle();

      return root.querySelector<HTMLZweInputElement>(tag)!;
    };

    it('is outlined by default', async () => {
      expect(isUnderlined(await mount())).toBe(false);
      expect(isUnderlined(await mount('variant="underlined"'))).toBe(true);
    });

    it('follows the app, also when the field is already there', async () => {
      const field = await mount();
      formService.configure({ fieldVariant: 'underlined' });
      await settle();
      expect(isUnderlined(field)).toBe(true);
      expect(isUnderlined(await mount())).toBe(true);
    });

    it('wins over the app', async () => {
      formService.configure({ fieldVariant: 'underlined' });
      const field = await mount('variant="outlined"');
      expect(isUnderlined(field)).toBe(false);
      field.variant = undefined;
      await settle();
      expect(isUnderlined(field)).toBe(true);
    });

    it('catches up when the field comes back to the page', async () => {
      const field = await mount();
      field.remove();
      formService.configure({ fieldVariant: 'underlined' });
      root.append(field);
      await settle();
      expect(isUnderlined(field)).toBe(true);
    });

    it.each(['underlined', 'filled'])(
      'keeps its size, also with the focus: %s',
      async variant => {
        const outlined = (await mount('label="A"')).offsetHeight;
        const field = await mount(`label="A" variant="${variant}"`);
        expect(field.offsetHeight).toBe(outlined);
        field.focus();
        await settle();
        expect(field.offsetHeight).toBe(outlined);
      },
    );

    describe('filled', () => {
      const TRANSPARENT = 'rgba(0, 0, 0, 0)';

      const styleOf = async (attributes = '') => {
        const field = await mount(`variant="filled" ${attributes}`);

        return getComputedStyle(
          field.shadowRoot!.querySelector('[part="box"]')!,
        );
      };

      it('has a background and no border', async () => {
        const style = await styleOf();
        expect(style.borderColor).toBe(TRANSPARENT);
        expect(style.backgroundColor).not.toBe(TRANSPARENT);
      });

      it('can have another background', async () => {
        const style = await styleOf(
          `style="--${tag}-background: rgb(1, 2, 3)"`,
        );
        expect(style.backgroundColor).toBe('rgb(1, 2, 3)');
      });

      it('shows a line with the focus and with an error', async () => {
        const style = await styleOf();
        root.querySelector<HTMLElement>(tag)!.focus();
        await expect.poll(() => style.borderColor).not.toBe(TRANSPARENT);
        expect(style.outlineStyle).toBe('solid');
        const wrong = await styleOf('errors="Wrong"');
        expect(wrong.borderColor).not.toBe(TRANSPARENT);
      });

      it('follows the app', async () => {
        const field = await mount();
        formService.configure({ fieldVariant: 'filled' });
        await settle();
        expect(
          field.shadowRoot!.querySelector('[part="box"]')!.className,
        ).toContain('--filled');
      });
    });
  },
);

it('keeps settings that are left out', () => {
  formService.configure({ fieldVariant: 'underlined' });
  formService.configure({ errorMessages: { taken: 'Taken' } });
  expect(formService.fieldVariant).toBe('underlined');
  formService.configure({ fieldVariant: undefined });
  expect(formService.fieldVariant).toBe('underlined');
  expect(formService.errorMessages.taken).toBe('Taken');
});
