// Since both eslint-sukka/node and eslint-config-sukka requires these, they have to live in shared.

const npm = (pkgName: string) => `https://www.npmjs.com/package/${pkgName}`;

/** 福妮严选 */
export const BETTER_ALTERNATIVES = Object.entries({
  // deep equal
  'deep-equal': npm('dequal'),
  'fast-deep-equal': npm('dequal'),
  // ansi color / cursor
  chalk: `simple color ${npm('picocolors')}, hex color or chain ${npm('ansis')}`,
  kleur: npm('picocolors'),
  'ansi-escapes': npm('sisteransi'),
  // mime
  'mime-db': npm('mrmime'),
  'mime-types': npm('mrmime'),
  // lru
  'lru-cache': `w/o TTL ${npm('flru')}, w/ TTL TTL: ${npm('tiny-lru')}`,
  'tmp-cache': `w/o TTL ${npm('flru')}, w/ TTL TTL: ${npm('tiny-lru')}`,
  // fs operations
  premove: 'Node.js built-in fs.rmdir & fs.rm API',
  rimraf: 'Node.js built-in fs.rmdir & fs.rm API',
  mkdirp: 'Node.js built-in fs.mkdir API',
  'make-dir': 'Node.js built-in fs.mkdir API',
  'mk-dirs': 'Node.js built-in fs.mkdir API',
  // network
  axios: npm('ky'),
  'node-fetch': npm('undici'),
  got: `${npm('undici')} and foxts/async-retry`,
  'get-port': npm('get-port-please'),
  // react
  'react-query': 'https://swr.vercel.app',
  '@tanstack/react-query': 'https://swr.vercel.app',
  '@tanstack/react-query-devtools': 'https://swr.vercel.app',
  ahooks: 'https://foxact.skk.moe and https://swr.vercel.app',
  // deep clone
  'clone-deep': `${npm('rfdc')} for Node.js / ${npm('klona')} for Browser`,
  'deep-copy': `${npm('rfdc')} for Node.js / ${npm('klona')} for Browser`,
  'fast-copy': `${npm('rfdc')} for Node.js / ${npm('klona')} for Browser`,
  'lodash.clonedeep': `${npm('rfdc')} for Node.js / ${npm('klona')} for Browser`,
  clone: `${npm('rfdc')} for Node.js / ${npm('klona')} for Browser`,
  // escape string regexp
  'escape-string-regexp': npm('fast-escape-regexp'),
  'escape-regexp': npm('fast-escape-regexp'),
  'lodash.escaperegexp': npm('fast-escape-regexp'),
  'regex-escape': npm('fast-escape-regexp'),
  // escape html
  'escape-html': npm('fast-escape-html'),
  'html-escaper': npm('fast-escape-html'),
  'escape-goat': npm('fast-escape-html'),
  'lodash.escape': npm('fast-escape-html'),
  // React i18n
  'next-i18next': npm('next-intl'),
  // React Virtual Scroll
  'react-virtuoso': npm('virtua'),
  '@tanstack/react-virtual': npm('virtua'),
  '@tanstack/solid-virtual': npm('virtua'),
  '@tanstack/svelte-virtual': npm('virtua'),
  '@tanstack/vue-virtual': npm('virtua'),
  '@tanstack/lit-virtual': npm('virtua'),
  '@tanstack/angular-virtual': npm('virtua'),
  '@tanstack/virtual-core': npm('virtua'),
  // misc
  ms: npm('@lukeed/ms'),
  classnames: npm('clsx'),
  classcat: npm('clsx'),
  'p-limit': `${npm('@henrygd/queue')} / ${npm('superlock')} (withLock(n)) / ${npm('@livekit/mutex')} (new MultiMutex(n))`,
  'p-mutex': npm('@livekit/mutex') + ' / ' + npm('superlock'),
  'p-queue': npm('@henrygd/queue'),
  'is-network-error': `${npm('foxts')}, foxts/is-network-error`,
  'p-retry': 'foxts/async-retry',
  'async-retry': 'foxts/async-retry',
  ora: npm('nanospinner'),
  'ts-results': npm('ts-results-es'),
  dayjs: npm('date-fns'),
  tldjs: npm('tldts'),
  'types-package-json': npm('@package-json/types'),
  'xxhash-wasm': `${npm('hash-wasm')}, significantly faster`,
  'string-width': npm('fast-string-width'),
  lodash: 'https://es-toolkit.slash.page',
  jszip: npm('client-zip') + ' / ' + npm('fflate'),
  pako: npm('fflate') + ' is 80% smaller, up to 50% faster, can works with streams, and has built-in TypeScript support. it provides built-in string utilities',

  'cidr-tools': npm('fast-cidr-tools'),
  eventemitter3: `${npm('mitt')}. "node:eventemitter" is slow, "eventemitter2" is slow/huge but at least feature rich. But "eventemitter3" just has no reasons to be used`,
  fnv1a: `${npm('fast-fnv1a')} which is 6x faster`,
  '@sindresorhus/fnv1a': `${npm('fast-fnv1a')} which is 6x faster, or ${npm('fnv1a52')} if you need more hash space, or ${npm('fnv1a-64')} if you really need BigInt`,

  expect: `${npm('earl')}. if you are using Jest, import "expect" from "@jest/globals" or "@jest/expect" instead`
}).map(([key, value]) => ({ name: key, message: `Use ${value} instead.` }));

const restrictedImportBase = [
  { name: 'date-fns/esm', message: 'Please use date-fns/{submodule} instead.' },
  { name: 'idb/with-async-ittr-cjs', message: 'Please use idb/with-async-ittr instead.' },
  { name: 'lodash-unified', message: 'Do not import lodash-unified directly' },
  { name: 'react-fast-compare', message: 'What\'s faster than a really fast deep comparison? No deep comparison at all.' }
];

/** eslint-plugin-n/no-restricted-require doesn't support "importNames" */
const restrictedImportWithImportNames = [
  { name: 'lodash', message: 'Avoid using type unsafe methods.', importNames: ['get'] },
  { name: 'lodash-es', message: 'Avoid using type unsafe methods.', importNames: ['get'] },
  { name: 'lodash', message: `Use ${npm('rfdc')} for Node.js / ${npm('klona')} for Browser instead`, importNames: ['cloneDeep'] },
  { name: 'lodash-es', message: `Use ${npm('rfdc')} for Node.js / ${npm('klona')} for Browser instead`, importNames: ['cloneDeep'] },
  { name: 'uuid', importNames: ['v4'], message: `Use ${npm('@lukeed/uuid')} instead` },
  { name: 'assert', importNames: ['deepEqual'], message: `Use ${npm('dequal')} instead` },
  { name: 'react', importNames: ['useLayoutEffect'], message: 'Use https://foxact.skk.moe/use-isomorphic-layout-effect instead' },
  { name: 'foxact/use-abortable-effect', importNames: ['useAbortableEffect'], message: 'Use the "useEffect" named import instead' },
  { name: 'foxact/use-isomorphic-layout-effect', importNames: ['useIsomorphicLayoutEffect'], message: 'Use the "useLayoutEffect" named import instead' },
  { name: '@typescript-eslint/utils', importNames: ['AST_NODE_TYPES', 'AST_TOKEN_TYPES', 'TSESTree'], message: 'Import from @typescript-eslint/types instead. @typescript-eslint/utils simply re-exports them from @typescript-eslint/types.' }
];

/**
 * eslint-plugin-n/no-restricted-require doesn't support "allowTypeImports",
 * so it gets these entries without the option (see RESTRICTED_IMPORT_NODE_REQUIRE).
 */
const restrictedImportWithImportNamesButAllowWithType = [
  { name: 'date-fns', message: 'Please use date-fns/{submodule} instead.' },
  { name: 'async-call-rpc', message: 'Please use async-call-rpc/full instead.' }
];

/**
 * Shared by the JS and TS presets: both configure the ESLint built-in
 * `no-restricted-imports`, which supports "allowTypeImports" since ESLint v10.8.0.
 * The option is simply inert on JavaScript, which has no type-only imports.
 */
export const RESTRICTED_IMPORT = [
  ...restrictedImportWithImportNamesButAllowWithType.map(item => ({ ...item, allowTypeImports: true })),
  ...restrictedImportBase,
  ...BETTER_ALTERNATIVES,
  ...restrictedImportWithImportNames,
  { name: 'react', importNames: ['default'], message: 'Use named import instead', allowTypeImports: true }
];

export const RESTRICTED_IMPORT_NODE_REQUIRE = [
  ...restrictedImportWithImportNamesButAllowWithType,
  ...restrictedImportBase,
  ...BETTER_ALTERNATIVES
];

export const RESTRICTED_SYNTAX = [
  {
    selector: 'ImportDeclaration[source.value="foxact/use-abortable-effect"] > ImportSpecifier[imported.name="useEffect"][local.name="useAbortableEffect"]',
    message: 'Use the useEffect named import without renaming it'
  },
  {
    selector: 'CallExpression[callee.type="MemberExpression"]:matches([callee.computed=false][callee.property.name=/^(?:then|catch|finally)$/], [callee.computed=true][callee.property.type="Literal"][callee.property.value=/^(?:then|catch|finally)$/]) > :matches(ArrowFunctionExpression, FunctionExpression)[async=true]',
    message: 'Do not pass an async callback to .then()/.catch()/.finally(). Make the enclosing function async and await the promise directly (using try/catch/finally as needed); if the enclosing scope cannot be async, prefer an async IIFE with explicit error handling (avoid discarding rejections with void) or return the promise from a non-async callback.'
  }
];
