// A single set of typefaces is shared by the catalog, Lab and adventures.
/**
 * @param {string} root
 * @param {'./' | '../'} prefix
 * @returns {import('vite').Plugin}
 */
export function folio(root, prefix) {
  let dev = false;
  return {
    name: 'are-folio',
    config(_, { command }) {
      dev = command === 'serve';
      if (dev || prefix === './') return { publicDir: root };
    },
    transformIndexHtml() {
      return [{ tag: 'link', attrs: { rel: 'stylesheet', href: (dev ? '/' : prefix) + 'folio/base.css' }, injectTo: 'head-prepend' }];
    },
  };
}
