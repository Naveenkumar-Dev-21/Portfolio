const next = require('eslint-config-next')
const coreWebVitals = require('eslint-config-next/core-web-vitals')

module.exports = [
  { ignores: ['node_modules/**', '.next/**', '.kilo/**', 'public/**', 'out/**', 'dist/**'] },
  ...next,
  ...coreWebVitals,
  {
    // SSR-safe "mounted" + external-store sync patterns used across this codebase.
    rules: { 'react-hooks/set-state-in-effect': 'off' },
  },
]
