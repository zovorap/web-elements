import '@zovorap/web-elements/components/zwe-calendar.js';

export default {
  id: 'calendar',
  title: 'Calendar',
  summary:
    'A month where people choose a day, or a first and a last day. For a field in a form, use a [datepicker](#datepicker), which opens this calendar.',
  tags: ['zwe-calendar'],
  eventsHint: 'Choose a day to see the events.',

  playground: `
<zwe-calendar value="2026-12-31"></zwe-calendar>`,

  // What to suggest in the empty styling fields.
  hints: {
    '--zwe-calendar-day-size': '2.5rem',
  },

  examples: [
    {
      title: 'Range',
      text: 'With `is-range`, people choose a first and a last day, in any order. The `value` has both, with a slash in between. `zweChange` fires after the second day.',
      html: `
<zwe-calendar is-range value="2026-12-24/2027-01-02"></zwe-calendar>`,
    },
    {
      title: 'Limits and disabled days',
      text: 'Set the first and the last day with `min` and `max`. For single days, use `disabled-dates`.',
      html: `
<zwe-calendar value="2026-12-15" min="2026-12-07" max="2027-01-15" disabled-dates="2026-12-25 2026-12-26"></zwe-calendar>`,
    },
    {
      title: 'Disabled days from code',
      text: 'Set `disabledDates` to a function to turn off every weekend, for example. It gets each day as `yyyy-mm-dd`. For something else, set a new function, because the calendar does not see that the old one has other answers.',
      code: `
const calendar = document.querySelector('zwe-calendar');

calendar.disabledDates = date =>
  [0, 6].includes(new Date(date).getUTCDay());

calendar.addEventListener('zweChange', event => {
  console.log(event.detail.value);
});`,
      html: '',
    },
    {
      title: 'Language and first day of the week',
      text: 'The names follow the `lang` of the page, and the week starts as usual in that region. Change them with `locale` and `first-day-of-week`, from 1 for Monday to 7 for Sunday.',
      html: `
<div class="row" style="gap: 40px 48px">
  <zwe-calendar variant="small" locale="nl" value="2026-12-31"></zwe-calendar>
  <zwe-calendar variant="small" locale="fr-CA" first-day-of-week="1" value="2026-12-31"></zwe-calendar>
  <zwe-calendar variant="small" locale="ru" value="2026-12-31" label="Календарь" previous-label="Назад" next-label="Вперёд" month-label="выбрать месяц" year-label="выбрать год"></zwe-calendar>
  <zwe-calendar variant="small" locale="zh-CN" value="2026-12-31" label="日历" previous-label="上一页" next-label="下一页" month-label="选择月份" year-label="选择年份"></zwe-calendar>
</div>`,
    },
    {
      title: 'Small',
      text: 'With `variant="small"`, the calendar takes less room. On touch screens, the days keep their normal size, because a finger needs that.',
      html: `
<zwe-calendar variant="small" value="2026-12-31"></zwe-calendar>`,
    },
    {
      title: 'Button for today',
      text: 'With `has-today-button`, there is a button that chooses today.',
      html: `
<zwe-calendar has-today-button value="2020-02-29"></zwe-calendar>`,
    },
    {
      title: 'Your own style',
      text: 'Colors and the size of a day are CSS custom properties, and they win over the [theme](#theming). For anything else, style the parts with `::part()`.',
      html: `
<style>
  .plum-calendar {
    --zwe-calendar-active-color: #7a2f6b;
    --zwe-calendar-mark-color: #fff;
    --zwe-calendar-day-size: 2.25rem;
  }
</style>
<zwe-calendar class="plum-calendar" is-range value="2026-12-08/2026-12-17"></zwe-calendar>`,
    },
  ],

  keyboard: [
    ['Arrow keys', 'Move by a day or a week'],
    ['Home, End', 'Move to the start or the end of the week'],
    ['Page Up, Page Down', 'Move by a month'],
    ['Shift + Page Up, Page Down', 'Move by a year'],
    ['Enter, Space', 'Choose the day, the month or the year'],
    ['Escape', 'Goes back to the days, or takes back the first day of a range'],
  ],

  accessibility: [
    'Set `label` to what the date is for, because screen readers announce it.',
    'Screen readers announce the full date of each day, and whether it is chosen, disabled or today.',
    'The Tab key stops once in the days, and the arrow keys move from there. They also reach disabled days, so that people hear that those are disabled.',
    'To change the place in the tab order, use the standard `tabindex` attribute. With `-1`, the Tab key skips it.',
    'In another language, also translate `previous-label`, `next-label`, `month-label`, `year-label` and `today-label`.',
  ],
};
