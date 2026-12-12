// Cross-check the technology table against the exact installed versions.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const rows = fs.readFileSync('README.md', 'utf8').split('\n');
function check(label, text) {
  const row = rows.find(line => line.startsWith('| ' + label + ' |'));
  assert.ok(row?.includes(text), label + ' should contain ' + text);
}
for (const [area, label, packages] of [
  ['app', 'Migração da interface', { React:'react', TypeScript:'typescript', Vite:'vite' }],
  ['app', 'Testes React (app)', { Vitest:'vitest', jsdom:'jsdom', 'Jest DOM':'@testing-library/jest-dom', 'user-event':'@testing-library/user-event' }],
  ['admin', 'Admin', { Vite:'vite', TypeScript:'typescript', Vitest:'vitest' }],
]) {
  const lock = require('../' + area + '/package-lock.json').packages;
  for (const [name, pkg] of Object.entries(packages)) {
    check(label, name + ' `' + lock['node_modules/' + pkg].version + '`');
  }
}
const catalog = require('../admin/shared/catalog.json');
check('PDF.js', 'locais: `' + catalog.sitePdfJsVersion + '`');
check('PDF.js', '/app`: `' + require('../app/package-lock.json').packages['node_modules/pdfjs-dist'].version + '`');
check('Motores locais', 'Office `' + catalog.officeEngineVersion + '`');
for (const workflow of ['ci', 'release']) {
  const yaml = fs.readFileSync('.github/workflows/' + workflow + '.yml','utf8');
  check('Go', '`' + yaml.match(/go-version: "([\d.]+)"/)[1] + '`');
}
console.log('README versions passed');
