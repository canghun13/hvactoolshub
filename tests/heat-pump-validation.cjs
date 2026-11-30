// Exercise the real script against constraints read from the published form.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const slug = '/tool/heat-pump-operating-cost-calculator.html';
const html = read(slug.slice(1));
const tags = [...html.matchAll(/<input\b[^>]*>/g)].map(m => m[0]);
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
let checks = 0;
const eq = (actual, expected, label) => { assert.equal(actual, expected, label); checks++; };

function fixture() {
  const handlers = {};
  const defaults = { unit: 'us', mode: 'heating' };
  const controls = Object.fromEntries(tags.map(tag => {
    const a = attrs(tag);
    defaults[a.name] = a.value;
    return [a.name, {
      ...a, required: /\brequired\b/.test(tag),
      get validity() {
        const n = Number(this.value);
        const valid = this.value === '' ? !this.required : Number.isFinite(n) && n >= Number(this.min) && n <= Number(this.max);
        return { valid };
      }
    }];
  }));
  for (const name of ['unit', 'mode']) controls[name] = { name, value: defaults[name], select: true };
  for (const control of Object.values(controls)) {
    control.tagName = control.select ? 'SELECT' : 'INPUT';
    control.addEventListener = (event, fn) => { handlers[control.name] = fn; };
  }
  const outputs = Object.fromEntries([...html.matchAll(/<output data-result="([^"]+)"/g)].map(m => [m[1], { value: '' }]));
  const labels = Object.fromEntries(['load-unit','thermal-unit','heat-pump-message'].map(name => ['[data-'+name+']', {textContent:''}]));
  const heating = [{}, {}];
  const form = {
    elements: controls,
    checkValidity() { return Object.values(controls).every(e => e.select || e.validity.valid); },
    querySelector(s) { return labels[s] ?? outputs[s.match(/data-result="([^"]+)"/)?.[1]]; },
    querySelectorAll(s) {
      return s === '[data-result]' ? Object.values(outputs) :
        s === '[data-heating-only]' ? heating : Object.values(controls);
    },
    addEventListener(k, fn) { handlers[k] = fn; }
  };
  vm.runInNewContext(read('assets/js/heat-pump-20260808.js'), { document: { querySelector: () => form }, setTimeout: fn => fn() });
  return {
    controls, outputs, labels, heating,
    edit(name, value) { controls[name].value = String(value); handlers[name](); },
    reset() { for (const [name, value] of Object.entries(defaults)) controls[name].value = value; handlers.reset(); },
    calculate() { handlers.submit({ preventDefault() {} }); },
    empty() { return Object.values(outputs).every(o => o.value === ''); },
    result(name) { return outputs[name].value; }
  };
}

const f = fixture();
eq(f.result('electricity'), '18.76', 'default US electricity');
eq(f.result('cost'), '2.81', 'default US cost');
f.edit('rate', '');
eq(f.empty(), true, 'blank required electricity rate must not produce a zero-cost result');
for (const unit of ['us', 'si']) {
  for (const mode of ['heating', 'cooling']) {
    for (const name of ['load', 'hours', 'cop', 'rate']) {
      const { min, max } = f.controls[name];
      for (const invalid of ['', -1, +min - 0.0001, +max + 1, '1e309', 'invalid']) {
        f.reset();
        f.edit('unit', unit);
        f.edit('mode', mode);
        f.edit(name, invalid);
        eq(f.empty(), true, `${unit}/${mode}: reject ${name} = ${invalid}`);
        eq(f.labels['[data-heat-pump-message]'].textContent.includes('required'), true, 'invalid input guidance');
        f.calculate();
        eq(f.empty(), true, 'submit does not recreate invalid values');
        f.edit('unit', unit === 'us' ? 'si' : 'us');
        eq(f.empty(), true, 'unit switch must not sanitize an invalid load or bypass validation');
      }
      for (const boundary of [min, max]) {
        f.reset();
        f.edit('unit', unit);
        f.edit('mode', mode);
        f.edit(name, boundary);
        eq(f.empty(), false, `accept supported boundary ${name} = ${boundary}`);
      }
    }
  }
}
f.reset();
f.edit('rate', 0);
eq(f.result('electricity'), '18.76', 'zero rate retains energy');
for (const name of ['cost', 'hourlyCost', 'resistanceCost', 'savings']) eq(f.result(name), '0', 'explicit zero rate: '+name);
f.reset();
f.edit('unit', 'si');
eq(f.controls.load.value, '7.0337', 'default load converts to SI');
eq(f.labels['[data-load-unit]'].textContent, 'kW thermal', 'SI load label');
eq(f.labels['[data-thermal-unit]'].textContent, 'kWh thermal', 'SI output label');
f.edit('load', 7.5);
for (const [name, expected] of Object.entries({thermal:'60',electricity:'20',cost:'3',hourlyCost:'0.375',resistanceCost:'9',savings:'6'})) eq(f.result(name), expected, 'manual SI benchmark: '+name);
f.edit('cop', 0.5);
eq(f.result('savings'), '-9', 'COP below one preserves negative savings');
f.edit('mode', 'cooling');
eq(f.result('cost'), '18', 'cooling retains energy and cost');
eq(f.result('resistanceCost'), '', 'cooling clears old resistance result');
eq(f.result('savings'), '', 'cooling clears old comparison');
eq(f.heating.every(e => e.hidden), true, 'cooling hides heating rows');
f.edit('unit', 'unsupported');
eq(f.empty(), true, 'unsupported unit rejected');
f.reset();
f.edit('mode', 'unsupported');
eq(f.empty(), true, 'unsupported mode rejected');
f.reset();
eq(f.heating.every(e => !e.hidden), true, 'reset restores heating rows');
eq(f.result('cost'), '2.81', 'reset restores valid default result');

const home = read('index.html');
const sitemap = read('sitemap.xml');
const date = html.match(/name="updated_date" content="([^"]+)"/)[1];
const latest = home.match(/<section class="section home-latest" aria-labelledby="latest-title">[\s\S]*?<\/section>/)[0];
const cards = [...latest.matchAll(/href="([^"]+)" data-updated-date="([^"]+)"/g)];
eq(cards.filter(m => m[1] === slug).length, 1, 'one Heat Pump card in Latest');
eq(cards[0][1], slug, 'Heat Pump is the latest update');
eq(cards[0][2], date, 'Latest follows the Tool date');
eq(cards.every((m,i) => i === 0 || cards[i-1][2] >= m[2]), true, 'Latest dates descend');
for (const [url, expected] of [[slug,date],['/',home.match(/name="updated_date" content="([^"]+)"/)[1]]]) {
  const entry = [...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].find(m => m[0].includes('<loc>https://hvactoolshub.com'+url+'</loc>'));
  eq(entry?.[0].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1], expected, 'sitemap lastmod: '+url);
}
console.log(`PASS: ${checks} Heat Pump validation, calculation and discovery assertions.`);
