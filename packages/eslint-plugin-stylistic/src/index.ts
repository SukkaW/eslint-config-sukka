import $ from '@stylistic/eslint-plugin';
import type { ESLint, Rule } from 'eslint';

// Un-deprecate list-style predecessors until spacing and per-item line breaks can be decoupled:
// https://github.com/eslint-stylistic/eslint-stylistic/issues/1354
const UNDEPRECATED_LIST_RULES = [
  'array-bracket-newline',
  'array-bracket-spacing',
  'array-element-newline',
  'function-call-argument-newline',
  'function-paren-newline',
  'object-curly-newline',
  'object-curly-spacing',
  'object-property-newline'
] as const;

function undeprecate(ruleName: string, rule: Rule.RuleModule): Rule.RuleModule {
  const { deprecated: _, ...meta } = rule.meta ?? {};
  const suppressedPrefix = `[@stylistic/eslint-plugin]: You are using deprecated rule("${ruleName}")`;
  let suppressed = false;

  return {
    ...rule,
    meta,
    create(context) {
      if (suppressed) {
        return rule.create(context);
      }

      // eslint-disable-next-line no-console -- suppress @stylistic's one-time closure-bound deprecation warning
      const origWarn = console.warn;
      // eslint-disable-next-line no-console -- suppress @stylistic's one-time closure-bound deprecation warning
      console.warn = (...args: unknown[]) => {
        if (typeof args[0] === 'string' && args[0].startsWith(suppressedPrefix)) {
          suppressed = true;
          return;
        }
        Reflect.apply(origWarn, console, args);
      };
      try {
        return rule.create(context);
      } finally {
        // eslint-disable-next-line no-console -- restore console.warn
        console.warn = origWarn;
      }
    }
  };
}

const rules: Record<string, Rule.RuleModule> = {
  ...($.rules as Record<string, Rule.RuleModule>)
};

for (let i = 0, len = UNDEPRECATED_LIST_RULES.length; i < len; i++) {
  const ruleName = UNDEPRECATED_LIST_RULES[i];
  if (ruleName in rules) {
    rules[ruleName] = undeprecate(ruleName, rules[ruleName]);
  }
}

export const stylistic_eslint_plugin: ESLint.Plugin = Object.assign(
  {},
  $,
  { rules }
);
