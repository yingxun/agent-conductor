export default {
  testEnvironment: 'node',
  transform: {},
  // .js already treated as ESM by package.json "type": "module"
  testMatch: ['**/tests/**/*.test.js'],
}
