import '@zovorap/web-elements/components/zwe-datepicker.js';

export default {
  id: 'datepicker',
  title: 'Datepicker',
  summary:
    'A field for a date, or for a first and a last day. People type it, or choose it from a [calendar](#calendar).',
  tags: ['zwe-datepicker'],
  eventsHint: 'Type or choose a date to see the events.',

  playground: `
<zwe-datepicker label="Date of arrival" name="arrival"></zwe-datepicker>`,

  examples: [
    {
      title: 'Range',
      text: 'With `is-range`, people type or choose a first and a last day. The `value` has both, with a slash in between.',
      html: `
<zwe-datepicker label="Holiday" is-range value="2026-12-24/2027-01-02"></zwe-datepicker>`,
    },
    {
      title: 'Limits and disabled dates',
      text: 'People can still type a date that is not possible, but then they see why, and the form can not be sent.',
      html: `
<zwe-datepicker label="Delivery" value="2026-12-15" min="2026-12-07" max="2027-01-15" disabled-dates="2026-12-25 2026-12-26"></zwe-datepicker>`,
    },
    {
      title: 'Clear button and button for today',
      text: 'With `has-clear-button`, people can empty the field. With `has-today-button`, the calendar has a button that chooses today.',
      html: `
<zwe-datepicker label="Start" value="2026-12-31" has-clear-button has-today-button></zwe-datepicker>`,
    },
    {
      title: 'Open only with the button',
      text: 'The calendar opens when people click in the field or go there with the Tab key. With `should-stay-closed-on-focus`, only the button and the arrow down key open it. On touch screens, only the button ever does, because the keyboard also opens there.',
      html: `
<zwe-datepicker label="Date of birth" should-stay-closed-on-focus></zwe-datepicker>`,
    },
    {
      title: 'Language',
      text: 'The order of the day, the month and the year follows the `lang` of the page, or `locale`. The `value` stays `yyyy-mm-dd`.',
      html: `
<zwe-datepicker label="Datum" locale="nl" value="2026-12-31" calendar-label="Kies een datum" previous-label="Vorige" next-label="Volgende" month-label="kies een maand" year-label="kies een jaar"></zwe-datepicker>
<zwe-datepicker label="Дата" locale="ru" value="2026-12-31" calendar-label="Выберите дату" previous-label="Назад" next-label="Вперёд" month-label="выбрать месяц" year-label="выбрать год"></zwe-datepicker>
<zwe-datepicker label="日期" locale="zh-CN" value="2026-12-31" calendar-label="选择日期" previous-label="上一页" next-label="下一页" month-label="选择月份" year-label="选择年份"></zwe-datepicker>`,
    },
    {
      title: 'Only a line below',
      text: 'With `variant="underlined"`, the field has only a bottom border. `formService` sets the look of all fields at once, as on the [input](#input) page.',
      html: `
<zwe-datepicker variant="underlined" label="Date of birth" max="2026-12-31"></zwe-datepicker>`,
    },
    {
      title: 'Light background',
      text: 'With `variant="filled"`, the field has a light background and no border.',
      html: `
<zwe-datepicker variant="filled" label="Date of birth" max="2026-12-31"></zwe-datepicker>`,
    },
    {
      title: 'In a form',
      text: 'The form sends the `value`. With `is-required`, people have to fill in a date.',
      html: `
<form class="card" onsubmit="event.preventDefault(); this.querySelector('output').value = new URLSearchParams(new FormData(this))">
  <zwe-datepicker name="day" label="Day" is-required></zwe-datepicker>
  <div class="row">
    <button class="zwe-button --primary" type="submit">Send</button>
    <button class="zwe-button --text" type="reset">Reset</button>
    <output></output>
  </div>
</form>`,
      code: `
<form>
  <zwe-datepicker name="day" label="Day" is-required></zwe-datepicker>
  <button class="zwe-button --primary" type="submit">Send</button>
</form>`,
    },
    {
      title: 'Read-only and disabled',
      text: 'The form sends a read-only date, and leaves out a disabled one.',
      html: `
<zwe-datepicker label="Ordered on" value="2026-12-31" is-readonly></zwe-datepicker>
<zwe-datepicker label="Delivered on" is-disabled></zwe-datepicker>`,
    },
  ],

  keyboard: [
    ['Digits', 'Type the date. The separators come by themselves'],
    ['Arrow down', 'Opens the calendar, or goes into it if it is open'],
    ['Enter', 'In the text: sends the form. In the calendar: chooses the day'],
    ['Escape', 'Closes the calendar, but not a dialog around it'],
    [
      'Tab',
      'Opens the calendar on the way into the text, and closes it on the way out. In the calendar: moves through it',
    ],
    ['Other keys', 'In the calendar, the same as on the calendar page'],
  ],

  accessibility: [
    'Always set a `label`. To leave out a visible one, set it anyway and hide it with `zwe-datepicker::part(label) { display: none; }`.',
    'The empty field shows the order to type in. The error for a date that does not exist shows it again.',
    'When people open the calendar from the text, the focus stays there, so that they can go on typing. With the button or the arrow down key, it goes to the chosen day or today. After closing, it goes back to where it was.',
    'To change the place in the tab order, use the standard `tabindex` attribute. With `-1`, the Tab key skips it.',
    'For a date that people know by heart, such as a birthday, typing is faster than a calendar, so both always work.',
  ],
};
