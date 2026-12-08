const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const slug = '/tool/fan-law-calculator.html';
const guide = '/blog/hvac-fan-belt-and-sheave-workflow.html';
const html = read(slug.slice(1));
const elements = {}, defaults = {}, handlers = {};
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1],m[2]]));
for (const tag of html.match(/<(?:input|select)\b[^>]*>/g)) {
  const a = attrs(tag);
  const select = tag.startsWith('<select');
  const value = select ? html.slice(html.indexOf(tag)+tag.length).match(/<option value="([^"]+)"/)[1] : (a.value ?? '');
  defaults[a.name] = value;
  elements[a.name] = {...a, select, value, required:/\brequired\b/.test(tag),disabled:/\bdisabled\b/.test(tag),addEventListener(k,f) { handlers[a.name]=f; }};
}
const limitFields = Object.values(elements).filter(e=>e.name.startsWith('limit'));
const scaleFields = Object.values(elements).filter(e=>!e.name.startsWith('limit')&&e.name!=='mode');
const flags = [{dataset:{fanMode:'scale'},querySelectorAll:()=>scaleFields},{dataset:{fanMode:'limit'},querySelectorAll:()=>limitFields}];
const note = {textContent:''};
const labels = ['length','power','power'].map(name=>({dataset:{fanLimitUnit:name},textContent:''}));
const results = Object.fromEntries([...html.matchAll(/<output data-result="([^"]+)"[^>]*>/g)].map(m=>[m[1],{value:'',nextElementSibling:{textContent:''}}]));
const form = {
  dataset:{beltDrive:'fan-law'},elements,
  querySelector(s){return s==='[data-note]'?note:results[s.match(/data-result="([^"]+)"/)?.[1]];},
  querySelectorAll(s){return s==='[data-result]'?Object.values(results):s==='[data-fan-mode]'?flags:s==='[data-fan-limit-unit]'?labels:Object.values(elements).filter(e=>e.select);},
  addEventListener(k,fn){handlers[k]=fn;},
  checkValidity(){return Object.values(elements).every(e=>e.select||e.disabled||(e.value===''?!e.required:Number.isFinite(Number(e.value))&&+e.value>=+e.min&&+e.value<=+e.max));}
};
vm.runInNewContext(read('assets/js/belt-drive.js'),{document:{querySelectorAll:()=>[form]},window:{setTimeout:f=>f()}});
let checks = 0;
const eq = (a,b,name) => { assert.equal(a,b,name); checks++; };
const ok = (v,name) => eq(Boolean(v),true,name);
const value = name => results[name].value;
const empty = () => Object.values(results).every(o=>o.value==='');
const calc = () => handlers.submit({preventDefault(){}});
const set = (name,v) => { elements[name].value=String(v); if (elements[name].select) handlers[name](); else handlers.input(); };
const fill = values => Object.entries(values).forEach(([k,v])=>set(k,v));
const reset = () => { Object.entries(defaults).forEach(([k,v])=>{elements[k].value=v;}); handlers.reset(); };
const baseline = {limitDiameter:6,limitBasePower:5.5,limitCapPower:7.5,limitBaseSpeed:'',limitCapSpeed:''};

eq(value('airflow2'),'5,500','unchanged default forward result');
eq(value('power2'),'6.655','unchanged default forward power');
ok(flags[1].hidden && limitFields.every(e=>e.disabled),'inactive fields disabled');
set('mode','limit');
ok(empty() && flags[0].hidden && scaleFields.every(e=>e.disabled),'mode invalidates result and disables inactive fields');
fill(baseline); calc();
eq(value('limitDiameter'),'5.410678','6 × cube root(5.5 / 7.5)');
eq(value('limitPower'),'7.5','power limit reached');
eq(value('limitRpm'),'Not evaluated','no RPM estimate without pair');
ok(value('limitBasis').includes('no RPM check'),'power-only scope survives copy');
set('limitBaseSpeed',1000); calc();
ok(empty()&&note.textContent.includes('both'),'partial RPM pair rejected');
set('limitCapSpeed',1050); calc();
eq(value('limitDiameter'),'5.714286','1000/1050 × 6 in');
eq(value('limitPower'),'6.366938','5.5 × 1.05 cubed');
eq(value('limitRpm'),'1,050','fan RPM cap binds');
eq(value('limitSpeedChange'),'5','five percent increase to RPM ceiling');
eq(value('limitBasis'),'Fan RPM (model only)','shows which constraint binds');
set('limitCapSpeed',2000); calc();
eq(value('limitBasis'),'Shaft power (model only)','shaft limit binds under larger RPM cap');
eq(value('limitRpm'),'1,108.9182','power-limited speed from independent log/exp benchmark');
fill({...baseline,limitCapPower:5.5,limitBaseSpeed:1000,limitCapSpeed:1000}); calc();
eq(value('limitBasis'),'Shaft power and fan RPM (model only)','tie between caps');
eq(value('limitSpeedChange'),'0','equal caps require no speed change in model');
set('limitCapSpeed',800); calc();
eq(value('limitSpeedChange'),'-20','existing speed exceeds RPM cap');
eq(value('limitDiameter'),'7.5','lower speed requires larger driven pitch diameter');
ok(note.textContent.includes('lower speed'),'does not present an adjustment as approved');
set('limitUnit','si');
ok(empty()&&['limitDiameter','limitBasePower','limitCapPower'].every(n=>elements[n].value===''),'unit change clears dimensional inputs');
eq(elements.limitBaseSpeed.value,'1000','unit-independent RPM stays');
eq(labels.map(e=>e.textContent).join('/'),'mm/kW/kW','visible SI unit labels');
fill({...baseline,limitDiameter:152.4,limitBasePower:4,limitCapPower:4*7.5/5.5}); calc();
eq(value('limitDiameter'),'137.431233','SI diameter scales with identical power ratio');
eq(results.limitPower.nextElementSibling.textContent,'kW','SI result units');

for (const units of ['us','si']) {
  set('limitUnit',units);
  for (const name of ['limitDiameter','limitBasePower','limitCapPower','limitBaseSpeed','limitCapSpeed']) {
    const rpm = name.endsWith('Speed');
    const e = elements[name];
    for (const invalid of [...(rpm?[]:['']),0,-1,+e.min/2,+e.max+1,'Infinity','NaN']) {
      fill({...baseline,limitBaseSpeed:1000,limitCapSpeed:1100}); calc();
      ok(!empty(),'valid starting point');
      set(name,invalid); ok(empty(),'edit invalidates result'); calc();
      ok(empty(),`${units}: reject ${name} ${invalid}`);
    }
    for (const v of [e.min,e.max]) {
      fill({...baseline,limitBaseSpeed:1000,limitCapSpeed:1100});
      set(name,v); calc();
      ok(!empty()&&!Object.values(results).some(o=>/NaN|Infinity/.test(o.value)),'supported bounds remain finite');
    }
  }
}
fill({...baseline,limitBasePower:0.001,limitBaseSpeed:10000,limitCapSpeed:1}); calc();
eq(value('limitPower'),'1.000e-15','small positive modeled power is not rounded to zero');
set('limitUnit','unsupported'); fill(baseline); calc();
ok(empty(),'unsupported limit units rejected');
set('mode','unsupported'); calc();
ok(empty(),'unsupported mode rejected');
reset();
ok(empty() && elements.mode.value==='scale' && flags[1].hidden && limitFields.every(e=>e.disabled),'reset returns to forward mode and clears');
calc(); eq(value('power2'),'6.655','forward works after reset');

const home = read('index.html');
const sitemap = read('sitemap.xml');
const latest = home.match(/<section class="section home-latest"[\s\S]*?<\/section>/)[0];
const cards = [...latest.matchAll(/href="([^"]+)" data-updated-date="([^"]+)"/g)];
ok(cards.every((m,i)=>!i||cards[i-1][2]>=m[2]),'Latest in descending dates');
for (const p of [slug,guide,'/']) {
  const doc = read(p==='/'?'index.html':p.slice(1));
  const date = doc.match(/name="updated_date" content="([^"]+)"/)[1];
  const node = [...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].find(m=>m[0].includes('<loc>https://hvactoolshub.com'+p+'</loc>'))?.[0];
  ok(node?.includes('<lastmod>'+date+'</lastmod>'),'sitemap date matches '+p);
  if(p!=='/') eq(cards.filter(m=>m[1]===p&&m[2]===date).length,1,'single dated Latest card '+p);
}
ok(read(guide.slice(1)).includes('href="'+slug+'#fan-sheave-power-limit"'),'Guide links to existing calculator section');
ok(html.includes('id="fan-sheave-power-limit"'),'working guide fragment');
console.log('PASS: '+checks+' fan sheave mode, benchmark, validation, and discovery checks.');
