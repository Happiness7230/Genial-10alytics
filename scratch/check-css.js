import fs from 'fs';
const css = fs.readFileSync('dist/assets/index-jlaTJflN.css', 'utf8');

function findRule(selector) {
  const idx = css.indexOf(selector);
  if (idx === -1) return 'NOT FOUND: ' + selector;
  return css.slice(idx, css.indexOf('}', idx) + 1);
}

console.log('gap-2.5:', findRule('.gap-2\\.5'));
console.log('gap-3:', findRule('.gap-3'));
console.log('px-2.5:', findRule('.px-2\\.5'));
console.log('ps-3.5:', findRule('.ps-3\\.5'));
console.log('px-3:', findRule('.px-3'));
console.log('space-y-0.5:', findRule('.space-y-0\\.5'));
console.log('space-y-1:', findRule('.space-y-1'));
