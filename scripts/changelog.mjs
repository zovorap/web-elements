// Reads and changes the text of CHANGELOG.md. Each version is a `##` section, with `###` groups such as "Added".
const UNRELEASED = 'Unreleased';
const NO_CHANGES = 'No changes are listed for this version.';
const GROUPS = ['Breaking changes', 'Added', 'Changed', 'Fixed'];

/** Splits a text at its headings of one level. What comes before the first heading is the intro. */
const split = (text, level) => {
  const [intro, ...parts] = `\n${text.replaceAll('\r\n', '\n')}`.split(
    `\n${'#'.repeat(level)} `,
  );

  return {
    intro: intro.trim(),
    sections: parts.map(part => {
      const [title, ...lines] = part.split('\n');

      return { title: title.trim(), body: lines.join('\n').trim() };
    }),
  };
};

const join = (intro, sections, level) =>
  [
    intro,
    ...sections.flatMap(({ title, body }) => [
      `${'#'.repeat(level)} ${title}`,
      body,
    ]),
  ]
    .filter(Boolean)
    .join('\n\n');

/** `0.1.0-beta.21 (2027-01-02)` becomes `0.1.0-beta.21`. */
const versionOf = title => title.split(' ')[0];

const isBeta = version => version.includes('-');

/** Puts the entries of several sections together, group by group. Groups without entries are left out. */
const merge = bodies => {
  const parts = bodies
    .filter(body => body !== NO_CHANGES)
    .map(body => split(body, 3));

  const titles = new Set([
    ...GROUPS,
    ...parts.flatMap(({ sections }) => sections.map(({ title }) => title)),
  ]);

  const groups = [...titles]
    .map(title => ({
      title,
      body: parts
        .flatMap(({ sections }) => sections)
        .filter(section => section.title === title && section.body)
        .map(({ body }) => body)
        .join('\n'),
    }))
    .filter(({ body }) => body);

  const intro = parts
    .map(part => part.intro)
    .filter(Boolean)
    .join('\n\n');

  return join(intro, groups, 3);
};

/**
 * Turns "Unreleased" into the new version. Without an "Unreleased", the version lists no changes. A full version also
 * takes in the betas before it, because its users never had them.
 */
export const release = (text, version, date) => {
  const { intro, sections } = split(text, 2);
  const hasUnreleased = sections[0]?.title === UNRELEASED;
  const unreleased = hasUnreleased ? sections.slice(0, 1) : [];
  const versions = sections.slice(unreleased.length);
  const unknown = versions.find(({ title }) => !/^\d/.test(title));

  // Such as a typo in "Unreleased", or one that is not at the top. Its entries would be left out.
  if (unknown) {
    throw new Error(
      `"## ${unknown.title}" has to be a version, or "## ${UNRELEASED}" at the top.`,
    );
  }

  if (versions.some(({ title }) => versionOf(title) === version)) {
    throw new Error(`There already is a section for ${version}.`);
  }

  const lastFull = versions.findIndex(({ title }) => !isBeta(versionOf(title)));
  const betas = lastFull < 0 ? versions : versions.slice(0, lastFull);
  const included = isBeta(version) ? [] : betas;
  const body = merge([...unreleased, ...included].map(section => section.body));

  const result = [
    { title: `${version} (${date})`, body: body || NO_CHANGES },
    ...versions.slice(included.length),
  ];

  return { text: `${join(intro, result, 2)}\n`, hasChanges: Boolean(body) };
};

/** The entries of one version, for its GitHub release. */
export const notes = (text, version) => {
  const section = split(text, 2).sections.find(
    ({ title }) => versionOf(title) === version,
  );

  if (!section) {
    throw new Error(`There is no section for ${version}.`);
  }

  return section.body;
};
