// Makes sure that every source file is in the package only once.
//
// On Windows, Stencil finds a file as `C:/…` through an alias, and as `C:\…` through a `./` path. Without this, the
// build has two copies of such a file. A service then has two instances: one for the elements, and one for apps.

/** A Rollup plugin for `rollupPlugins` in the Stencil config. */
export const singleModules = {
  name: 'single-modules',

  async resolveId(id, importer, options) {
    if (!importer || !id.startsWith('./')) {
      return null;
    }

    const file = await this.resolve(id, importer, {
      ...options,
      skipSelf: true,
    });

    return /^[a-z]:\\/i.test(file?.id)
      ? { ...file, id: file.id.replaceAll('\\', '/') }
      : file;
  },
};
