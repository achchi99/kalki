/* kalki.uz — KalkiFood JS: o'zgaruvchi yopilishi (shadowing) va qayta e'lon qilishni ushlash (v122).
 * Sabab: switch/case ichidagi `var` butun funksiyaga ko'tariladi (hoisting) va tashqi o'zgaruvchini yopadi — v121 `fkqsave` (`pe`) va v120 `exx` xatolari.
 * Yurgizish: npm run lint:kalkifit (test:tez ichida `eslint-kalkifit`). Istisnolar — joyida `eslint-disable-next-line <qoida> -- sabab` izohi bilan (docs/eslint.md). */
'use strict';
module.exports = [
  {
    files: ['assets/kalkifit-*.js'],
    ignores: ['assets/kalkifit-maslahat-matn.js'],          // yasalgan ma'lumot fayli (tools/maslahat-matn-yasa.js)
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: {} },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'no-shadow': ['error', { builtinGlobals: false, hoist: 'functions' }],
      'no-redeclare': ['error', { builtinGlobals: false }],
      'no-case-declarations': 'error',
      'block-scoped-var': 'error'
    }
  }
];
