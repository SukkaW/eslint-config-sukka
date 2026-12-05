import { collectRules, constants, memo, packageResolver, RESTRICTED_SYNTAX, RESTRICTED_IMPORT, withFiles, asPlugin, asFlatConfig } from '@eslint-sukka/shared';

import { generated_typescript_overrides } from './_generated_typescript_overrides';

import type { FlatESLintConfigItem } from '@eslint-sukka/shared';

import { configs as ts_eslint_configs } from 'typescript-eslint';
import typescript_eslint_plugin from '@typescript-eslint/eslint-plugin';
import typescript_eslint_parser from '@typescript-eslint/parser';

import eslint_plugin_unused_imports from 'eslint-plugin-unused-imports';
import eslint_plugin_sukka from '@eslint-sukka/eslint-plugin-sukka-full';
import { eslint_plugin_vibe_proof } from 'eslint-plugin-vibe-proof';
import eslint_plugin_import_x from 'eslint-plugin-import-x';

import process from 'node:process';

import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { nullthrow } from 'foxts/guard';

export interface OptionsTypeScript {
  allowJs?: boolean,
  isInEditor?: boolean,
  tsconfigPath?: string | string[] | true,
  tsconfigRootDir?: string,
  componentExtensions?: string[],
  allowDefaultProject?: string[]
}

export interface OptionsTypeScriptWithInternalOptions extends OptionsTypeScript {
  '~_internal_react_enabled_do_not_use_or_you_will_be_fired': boolean
}

const javaScriptExtensions = ['.js', '.jsx', '.mjs', '.cjs'];
const typescriptExtensions = ['.ts', '.cts', '.mts', '.tsx', '.d.ts'];
const allExtensions = [...typescriptExtensions, ...javaScriptExtensions];
// Omit `.d.ts` because 1) TypeScript compilation already confirms that
// types are resolved, and 2) it would mask an unresolved
// `.ts`/`.tsx`/`.js`/`.jsx` implementation.

export function typescript(options: OptionsTypeScriptWithInternalOptions): FlatESLintConfigItem[] {
  const {
    allowJs = false,
    tsconfigPath = true,
    tsconfigRootDir = process.cwd(),
    componentExtensions = [],
    isInEditor = false,
    allowDefaultProject = [
      'next.config.ts',
      'rollup.config.ts',
      'webpack.config.ts'
    ]
  } = options;

  const baseUrl = typeof __dirname === 'string' ? __dirname : import.meta.dirname;

  const resolved = packageResolver.sync(baseUrl, '@typescript-eslint/parser');
  const typescriptEslintParserPath = nullthrow(
    resolved.path,
    '[eslint-config-sukka#ts] Expect @typescript-eslint/parser to exist'
  );

  const files = [
    constants.GLOB_TS,
    constants.GLOB_TSX,
    ...componentExtensions.map(ext => `**/*.${ext}`),
    ...(allowJs
      ? [constants.GLOB_JS]
      : []
    )
  ];

  return [
    {
      name: '@eslint-sukka/ts base',
      files,
      plugins: {
        '@typescript-eslint': asPlugin(typescript_eslint_plugin),
        'import-x': eslint_plugin_import_x,
        'unused-imports': memo(eslint_plugin_unused_imports, 'eslint-plugin-unused-imports')
      },
      // extends: [
      //   'plugin:i/recommended',
      //   'plugin:i/typescript'
      // ],
      languageOptions: {
        parser: typescript_eslint_parser,
        // always treats typescript files as module
        sourceType: 'module',
        parserOptions: {
          sourceType: 'module',
          ecmaVersion: 'latest',
          ...(tsconfigPath === true
            ? {
              projectService: {
                // If a file is JS, we don't run typescript-eslint on them
                allowDefaultProject,
                loadTypeScriptPlugins: isInEditor
              }
            }
            : {
              project: tsconfigPath
            }
          ),
          tsconfigRootDir,
          ecmaFeatures: {
            jsx: true
          },
          // for @typescript/eslint-parser
          jsxPragma: undefined,
          warnOnUnsupportedTypeScriptVersion: true
        }
      },
      settings: {
        'import-x/extensions': allExtensions,
        'import-x/external-module-folders': ['node_modules', 'node_modules/@types'],
        'import-x/resolver-next': [
          createTypeScriptImportResolver()
        ],
        'import-x/parsers': {
          [typescriptEslintParserPath]: typescriptExtensions
        }
      },
      rules: {
        // overwritten eslint:recommended

        // plugin:@typescript-eslint/recommended
        ...ts_eslint_configs.base.rules,
        ...collectRules([
          // plugin:@typescript-eslint/recommended-type-checked
          ...ts_eslint_configs.recommendedTypeChecked,
          // plugin:@typescript-eslint/stylistic-type-checked
          ...ts_eslint_configs.stylisticTypeChecked
        ]),

        // plugin:i/typescript
        ...eslint_plugin_import_x.configs.typescript.rules,

        ...generated_typescript_overrides.rules,

        '@typescript-eslint/ban-ts-comment': [
          'error',
          {
            'ts-expect-error': 'allow-with-description',
            'ts-ignore': true,
            'ts-nocheck': true,
            'ts-check': false,
            minimumDescriptionLength: 10
          }
        ], // disable a rule requires a reason
        '@typescript-eslint/naming-convention': [
          'warn',
          {
            selector: 'variable',
            format: ['camelCase', 'PascalCase', 'UPPER_CASE', 'snake_case'],
            leadingUnderscore: 'allowSingleOrDouble',
            trailingUnderscore: 'allowSingleOrDouble'
          },
          // Allow camelCase functions (23.2), and PascalCase functions (23.8)
          {
            selector: 'function',
            format: ['camelCase', 'PascalCase'],
            leadingUnderscore: 'allowSingleOrDouble',
            trailingUnderscore: 'allowSingleOrDouble'
          },
          // Airbnb recommends PascalCase for classes (23.3), and although Airbnb does not make TypeScript recommendations, we are assuming this rule would similarly apply to anything "type like", including interfaces, type aliases, and enums
          {
            selector: 'typeLike',
            format: ['PascalCase'],
            leadingUnderscore: 'allowSingleOrDouble',
            trailingUnderscore: 'allowSingleOrDouble'
          }
        ],

        '@typescript-eslint/consistent-type-assertions': [
          'error',
          { assertionStyle: 'as', objectLiteralTypeAssertions: 'allow' }
        ],
        '@typescript-eslint/no-unnecessary-type-conversion': 'error',

        '@typescript-eslint/require-await': 'error',
        '@typescript-eslint/await-thenable': ['error', { allowMixedPromiseArrays: true }],
        '@typescript-eslint/no-for-in-array': 'error',
        '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: false }],
        '@typescript-eslint/no-unnecessary-type-assertion': 'error',
        '@typescript-eslint/restrict-template-expressions': [
          'error',
          { allowNumber: true, allowAny: true, allowBoolean: true, allowNever: true }
        ],
        '@typescript-eslint/unbound-method': 'error',
        '@typescript-eslint/consistent-type-imports': [
          'warn',
          { prefer: 'type-imports', disallowTypeAnnotations: false, fixStyle: 'separate-type-imports' }
        ],
        '@typescript-eslint/no-import-type-side-effects': 'warn',
        '@typescript-eslint/consistent-type-exports': ['warn', { fixMixedExportsWithInlineTypeSpecifier: true }],
        '@typescript-eslint/consistent-type-definitions': 'warn',
        '@typescript-eslint/consistent-generic-constructors': ['error', 'constructor'],
        '@typescript-eslint/no-base-to-string': ['error', { ignoredTypeNames: ['Error', 'RegExp', 'URL', 'URLSearchParams'] }],
        '@typescript-eslint/no-confusing-non-null-assertion': 'error', // a! == b
        '@typescript-eslint/no-dynamic-delete': 'warn',
        '@typescript-eslint/no-extraneous-class': ['warn', {
          allowConstructorOnly: true,
          allowEmpty: true,
          allowWithDecorator: true
        }],
        // Promise<void[]> gets flagged
        '@typescript-eslint/no-invalid-void-type': ['off', { allowInGenericTypeArguments: true, allowAsThisParameter: true }],
        '@typescript-eslint/no-non-null-asserted-nullish-coalescing': 'error',
        '@typescript-eslint/no-unnecessary-boolean-literal-compare': 'error',
        // Failed to detect "isCancelled" case in useEffect
        '@typescript-eslint/no-unnecessary-condition': [
          'warn',
          { allowConstantLoopConditions: true }
        ],
        '@typescript-eslint/no-unnecessary-type-arguments': 'error',
        '@typescript-eslint/no-unsafe-declaration-merging': 'error',
        '@typescript-eslint/non-nullable-type-assertion-style': 'error',
        '@typescript-eslint/prefer-includes': 'error',
        '@typescript-eslint/prefer-literal-enum-member': ['error', { allowBitwiseExpressions: true }],
        '@typescript-eslint/prefer-nullish-coalescing': 'off',
        '@typescript-eslint/prefer-return-this-type': 'error',
        '@typescript-eslint/prefer-optional-chain': 'error',
        '@typescript-eslint/prefer-reduce-type-parameter': 'error',
        '@typescript-eslint/unified-signatures': ['error', { ignoreDifferentlyNamedParameters: true }],
        '@typescript-eslint/prefer-for-of': 'off',
        '@typescript-eslint/prefer-function-type': 'off',
        '@typescript-eslint/consistent-indexed-object-style': 'off',
        '@typescript-eslint/prefer-enum-initializers': 'warn',
        '@typescript-eslint/no-duplicate-enum-values': 'error',
        '@typescript-eslint/no-extra-non-null-assertion': 'error',
        '@typescript-eslint/no-meaningless-void-operator': 'warn', // void a_void_call()
        '@typescript-eslint/no-unnecessary-qualifier': 'warn', // no extra qualifier in enum/namespace
        '@typescript-eslint/array-type': ['warn', { default: 'array-simple' }], // prefer T[] than Array<T>
        // @typescript-eslint/no-restricted-imports is deprecated since 8.64.0;
        // the ESLint built-in supports `allowTypeImports` since v10.8.0.
        // Re-stated here (the JS module sets the same rule) because this config
        // item is scoped to TS files and does not inherit the JS module's rules.
        'no-restricted-imports': [
          'error',
          {
            paths: RESTRICTED_IMPORT
          }
        ],

        // the maintainers of @typescript-eslint DOESN'T KNOW ANYTHING about TypeScript AT ALL
        // and basically @typescript-eslint is a joke anyway
        '@typescript-eslint/no-empty-object-type': [
          'error',
          {
            allowInterfaces: 'with-single-extends', // interface Derived extends Base {}
            allowObjectTypes: 'never',
            allowWithName: 'Props$'
          }
        ], // {} is widely used with "& {}" approach
        '@typescript-eslint/no-unsafe-function-type': 'warn', // allows any Function

        '@typescript-eslint/no-restricted-types': [
          'error',
          {
            types: {
              FC: {
                message: 'To declare a component, you don\'t have to use FC to annotate it. To type something that accepts/is a React Component, use ComponentType<T>.',
                fixWith: 'ComponentType'
              },
              'React.FC': {
                message: 'To declare a component, simply use single object parameter that returns React.ReactNode. To type something that accepts/is a React Component, use React.ComponentType<T>.',
                fixWith: 'React.ComponentType'
              },
              ReactElement: {
                message: 'In most cases, you want ReactNode. Only ignore this rule when you working with cloneElement.',
                fixWith: 'ReactNode'
              },
              'React.ReactElement': {
                message: 'In most cases, you want React.ReactNode. Only ignore this rule when you are working with cloneElement.',
                fixWith: 'React.ReactNode'
              }
            }
          }
        ],
        '@typescript-eslint/no-unsafe-assignment': 'off', // bans a = any
        '@typescript-eslint/no-unsafe-argument': 'off', // bans call(any)
        '@typescript-eslint/no-unsafe-return': 'off', // bans return any
        '@typescript-eslint/no-unsafe-call': 'off', // bans any()
        '@typescript-eslint/no-unsafe-member-access': 'off', // bans a = any.prop
        '@typescript-eslint/no-explicit-any': 'warn',
        // @typescript-eslint/no-loop-func is deprecated since 8.64.0,
        // the ESLint built-in understands TypeScript syntax since v10.8.0
        'no-loop-func': 'warn',
        '@typescript-eslint/no-redundant-type-constituents': 'off',
        '@typescript-eslint/no-floating-promises': 'off',
        '@typescript-eslint/no-unsafe-enum-comparison': 'error',
        '@typescript-eslint/prefer-regexp-exec': 'warn', // more performant than String#match
        '@typescript-eslint/no-deprecated': 'warn',
        '@typescript-eslint/no-unnecessary-template-expression': 'warn',
        '@typescript-eslint/prefer-readonly': 'error',
        '@typescript-eslint/class-literal-property-style': 'error',
        '@typescript-eslint/no-useless-default-assignment': 'warn',
        '@typescript-eslint/no-unsafe-enum-assignment': 'error',

        '@typescript-eslint/class-methods-use-this': [
          'error',
          {
            exceptMethods: [],
            ignoreClassesThatImplementAnInterface: 'public-fields'
          }
        ],

        'no-restricted-syntax': [
          'error',
          ...RESTRICTED_SYNTAX,
          {
            // https://github.com/iliubinskii/eslint-plugin-misc/blob/cebe0eb0bbc171e08684c4e9f1a0249c6bd6c9f7/src/core/no-unnecessary-as-const.ts
            message: 'Unnecessary "as const"',
            selector: 'VariableDeclarator > TSAsExpression[expression.properties.length=0] > TSTypeReference > Identifier[name=const]'
          },
          {
            // https://github.com/iliubinskii/eslint-plugin-misc/blob/cebe0eb0bbc171e08684c4e9f1a0249c6bd6c9f7/src/core/no-unnecessary-as-const.ts
            message: 'Unnecessary "as const"',
            selector: 'VariableDeclarator[id.typeAnnotation] > TSAsExpression > TSTypeReference > Identifier[name=const]'
          },
          {
            // https://github.com/iliubinskii/eslint-plugin-misc/blob/cebe0eb0bbc171e08684c4e9f1a0249c6bd6c9f7/src/typescript/require-this-void.ts
            message: 'Static class methods requires "this: void", or change to arrow function',
            selector:
              'MethodDefinition[static=true][kind!="get"][kind!="set"] > FunctionExpression:not([params.0.name=this][params.0.typeAnnotation.typeAnnotation.type=TSVoidKeyword])'
          },
          {
            // https://github.com/SonarSource/SonarJS/blob/master/packages/jsts/src/rules/S1444/rule.ts
            message: 'Public "static" fields should be read-only',
            selector:
              'PropertyDefinition[readonly!=true][static=true][accessibility!="private"][accessibility!="protected"]'
          },
          {
            // https://github.com/iliubinskii/eslint-plugin-misc/blob/cebe0eb0bbc171e08684c4e9f1a0249c6bd6c9f7/src/core/sort-construct-signature.ts
            // Only flag a construct signature preceded by a non-construct-signature member,
            // so overloaded constructors (multiple leading construct signatures) are allowed.
            message: 'Construct signature should be first',
            selector:
              'TSInterfaceBody > :not(TSConstructSignatureDeclaration) ~ TSConstructSignatureDeclaration'
          },
          {
            // https://github.com/iliubinskii/eslint-plugin-misc/blob/cebe0eb0bbc171e08684c4e9f1a0249c6bd6c9f7/src/core/sort-call-signature.ts
            // Only flag a call signature preceded by a member that is neither a call signature
            // nor a construct signature, so overloaded callable interfaces are allowed and this
            // stays compatible with the "construct signature should be first" rule above.
            message: 'Call signature should be first',
            selector: 'TSInterfaceBody > :not(TSCallSignatureDeclaration, TSConstructSignatureDeclaration) ~ TSCallSignatureDeclaration'
          },
          ...(options['~_internal_react_enabled_do_not_use_or_you_will_be_fired']
            ? [
              // no react string refs
              {
                selector: 'JSXAttribute[name.name=\'ref\'][value.type=\'Literal\']',
                message: '[Deprecated] Use callback refs instead.'
              },
              // no react prop types
              {
                selector: 'AssignmentExpression[operator=\'=\'][left.property.name=\'propTypes\']',
                message: '[Deprecated] Use TypeScript or another type-checking solution instead.'
              },
              // no react default props
              {
                selector: 'AssignmentExpression[operator=\'=\'][left.property.name=\'defaultProps\']',
                message: '[Deprecated] Use ES6 default parameters instead.'
              },
              // no react type named imports
              {
                selector: 'ImportDeclaration[importKind=\'type\'][source.value=\'react\']:has(ImportSpecifier)',
                message: 'Use React UMD global types (e.g. React.ReactNode) instead of named type imports from \'react\'.'
              }
            ]
            : []
          )
        ],

        '@typescript-eslint/no-namespace': 'off',

        // prefer string.startsWith() and string.endsWith() over more complex alternatives
        // but also allow a[0] === 'a'
        '@typescript-eslint/prefer-string-starts-ends-with': ['error', { allowSingleElementEquality: 'always' }],

        '@typescript-eslint/switch-exhaustiveness-check': ['error', { allowDefaultCaseForExhaustiveSwitch: true, considerDefaultExhaustiveForUnions: true }],
        '@typescript-eslint/parameter-properties': ['warn', { prefer: 'parameter-property' }],

        'no-throw-literal': 'off',
        '@typescript-eslint/only-throw-error': ['error', { allowRethrowing: true, allowThrowingAny: true, allowThrowingUnknown: true }],

        // replaced by unused-imports/no-unused-imports
        '@typescript-eslint/no-unused-vars': 'off',
        'unused-imports/no-unused-vars': [
          'error',
          { vars: 'all', varsIgnorePattern: '^_', args: 'after-used', argsIgnorePattern: '^_', ignoreRestSiblings: true }
        ],
        'unused-imports/no-unused-imports': isInEditor ? 'error' : 'off',

        // Change a few eslint-plugin-import-x rules
        // https://typescript-eslint.io/troubleshooting/performance-troubleshooting/#eslint-plugin-import

        'import-x/consistent-type-specifier-style': ['error', 'prefer-top-level'],

        // https://github.com/un-ts/eslint-plugin-import-x/blob/3abe5e49683e0f973232bb631814b935e1ca7091/src/config/typescript.ts#L32C1-L33C1
        'import-x/named': 'off', // TypeScript compilation already ensures that named imports exist in the referenced module
        'import-x/namespace': 'off',
        'import-x/default': 'off',

        // file:foo.js
        // export default 'foo'
        // export const bar = 'baz'
        //
        // correct:
        // import foo, { bar } from './foo.js'
        //
        // incorrect:
        // import foo from './foo.js'
        // const bar = foo.bar
        'import-x/no-named-as-default-member': 'off', // import foo from 'foo';
        // typescript-eslint already supports this
        'import-x/no-deprecated': 'off'
      }
    },
    withFiles(eslint_plugin_sukka.configs.recommended_extra_with_typed_lint, files),
    withFiles(asFlatConfig(eslint_plugin_vibe_proof.configs!.common_type_checked), files),
    {
      name: '@eslint-sukka/ts dts',
      files: ['**/*.d.ts'],
      plugins: {
        'import-x': eslint_plugin_import_x
      },
      rules: {
        'import-x/no-duplicates': 'off',
        'unused-imports/no-unused-vars': 'off',
        'unused-imports/no-unused-imports': 'off'
      }
    },
    {
      name: '@eslint-sukka/ts jest/mocha',
      files: ['**/*.{test,spec}.ts?(x)'],
      rules: {
        'no-unused-expressions': 'off'
      }
    },
    {
      name: '@eslint-sukka/ts commonjs',
      files: ['**/*.js', '**/*.cjs'],
      plugins: {
        '@typescript-eslint': asPlugin(typescript_eslint_plugin)
      },
      rules: {
        '@typescript-eslint/no-require-imports': 'off'
      }
    }
  ];
}
