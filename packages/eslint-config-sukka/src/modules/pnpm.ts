import fs from 'node:fs';
import path from 'node:path';
import type { FlatESLintConfigItem } from '@eslint-sukka/shared';
import eslint_plugin_pnpm from 'eslint-plugin-pnpm';
import * as jsoncParser from 'jsonc-eslint-parser';

export function pnpm(): FlatESLintConfigItem[] {
  if (!hasPnpmWorkspace()) {
    // eslint-disable-next-line no-console -- in cli
    console.warn('[eslint-config-sukka] pnpm preset will not be enabled when pnpm-workspace.yaml is missing.');
    return [];
  }

  return [{
    name: '@eslint-sukka pnpm/package.json',
    files: ['**/package.json'],
    languageOptions: {
      parser: jsoncParser
    },
    plugins: {
      pnpm: eslint_plugin_pnpm
    },
    rules: {
      'pnpm/json-enforce-catalog': 'off',
      'pnpm/json-valid-catalog': 'error',
      'pnpm/json-prefer-workspace-settings': 'error',
      'pnpm/yaml-no-duplicate-catalog-item': ['error', { checkDuplicates: 'exact-version' }],
      'pnpm/yaml-no-unused-catalog-item': 'error',
      'pnpm/yaml-valid-packages': 'error'
    }
  }];
};

function hasPnpmWorkspace(startDir = process.cwd()): boolean {
  let dir = path.resolve(startDir);
  let prevDir: string;

  do {
    if (fs.existsSync(path.join(dir, 'pnpm-workspace.yaml'))) {
      return true;
    }
    prevDir = dir;
    dir = path.dirname(dir);
  } while (dir !== prevDir);

  return false;
}
