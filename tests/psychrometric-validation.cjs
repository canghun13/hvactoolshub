const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const slug = '/tool/psychrometric-calculator.html';
const html = read(slug.slice(1));
const controls = {}, defaults = {}, events = {};
for (const tag of html.match(/<input\b[^>]*>/g)) {
  const a = Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
  defaults[a.name] = a.value;
  controls[a.name] = {
    ...a, required:/\brequired\b/.test(tag),
    get valueAsNumber(){return this.value.trim()===''?NaN:Number(this.value)},
    get validity(){const n=this.valueAsNumber;return {valid:this.value===''?!this.required:Number.isFinite(n)&&(!this.min||n>=Number(this.min))&&(!this.max||n<=Number(this.max))}},
    addEventListener(k,fn){events[a.name]=fn}
  };
}
controls.unit={value:'si',addEventListener(k,fn){events.unit=fn}};
const panel={dataset:{state:''}},summary={textContent:''},message={textContent:''};
const outputs=Object.fromEntries(['dew','ratio','enthalpy','wet'].map(n=>[n,{value:''}]));
const labels=Object.fromEntries(Object.keys(outputs).map(n=>[n,{textContent:''}]));
const form={
  elements:controls,
  checkValidity(){return Object.entries(controls).every(([k,e])=>k==='unit'||e.validity.valid)},
  querySelector(s){if(s==='[data-psychro-results]')return panel;if(s==='[data-psychro-summary]')return summary;if(s==='[data-psychro-message]')return message;return (s.includes('-unit=')?labels:outputs)[s.match(/="([^"]+)"/)?.[1]]},
  querySelectorAll(s){return s==='[data-psychro]'?Object.values(outputs):s==='[data-psychro-unit]'?Object.values(labels):Object.values(controls).slice(0,3)},
  addEventListener(k,fn){events[k]=fn}
};
vm.runInNewContext(read('assets/js/psychrometrics.js'),{document:{querySelector:()=>form},setTimeout:fn=>fn()});
let checks=0;
const eq=(a,b,m)=>{assert.equal(a,b,m);checks++};
const edit=(n,v)=>{controls[n].value=String(v);events[n]()};
const calc=()=>events.submit({preventDefault(){}});
const empty=()=>Object.values(outputs).every(o=>o.value==='')&&Object.values(labels).every(o=>o.textContent==='');
const reset=()=>{Object.entries(defaults).forEach(([n,v])=>controls[n].value=v);controls.unit.value='si';events.reset()};
const ready=()=>panel.dataset.state==='ready'&&Object.values(outputs).every(o=>o.value!==''&&!/NaN|Infinity/.test(o.value));
reset();calc();
for(const [n,v] of Object.entries({dew:'12.94',ratio:'9.28',enthalpy:'47.76',wet:'17'}))eq(outputs[n].value,v,'existing benchmark '+n);
edit('dry','');calc();eq(empty(),true,'blank dry bulb cannot calculate 0°C');
edit('unit','ip');eq(controls.dry.value,'','missing dry bulb remains missing across unit change');calc();eq(empty(),true,'no invented 32°F');
reset();edit('dry',0);calc();eq(ready(),true,'intentional zero Celsius is valid');edit('unit','ip');eq(controls.dry.value,'32','valid zero converts to 32 F');calc();eq(ready(),true,'converted zero works');
reset();edit('unit','ip');eq(controls.dry.value,'75.2','24°C converts');calc();eq(ready(),true,'IP result ready');eq(labels.dew.textContent,'°F','IP label');eq(labels.ratio.textContent,'gr/lb dry air','IP ratio label');
for(const system of ['si','ip']){
  for(const name of ['dry','rh','pressure']){
    const range=name==='dry'?(system==='si'?[-40,60]:[-40,140]):name==='rh'?[.1,100]:system==='si'?[70,110]:[70/6.894757,110/6.894757];
    for(const v of ['',range[0]-.001,range[1]+.001,'Infinity','NaN','invalid']){
      reset();if(system==='ip')edit('unit','ip');calc();eq(ready(),true,'valid baseline');
      edit(name,v);eq(empty(),true,'input clears previous result');calc();eq(empty(),true,system+' reject '+name+' '+v);
      edit('unit',system==='si'?'ip':'si');if(name!=='rh')eq(controls[name].value,'','invalid converted field clears');
      calc();eq(empty(),true,'unit switching cannot make invalid state valid');
    }
    for(const v of range){
      reset();if(system==='ip')edit('unit','ip');edit(name,v);calc();eq(ready(),true,'valid exact boundary '+name+' '+v);
      edit('unit',system==='si'?'ip':'si');calc();eq(ready(),true,'valid boundary remains valid after conversion');
    }
  }
}
reset();edit('unit','unsupported');calc();eq(empty(),true,'unsupported unit rejected');reset();eq(panel.dataset.state,'pending','reset pending');
const home=read('index.html'),sitemap=read('sitemap.xml'),date=html.match(/name="updated_date" content="([^"]+)"/)[1];
const latest=home.match(/<section class="section home-latest"[\s\S]*?<\/section>/)[0];
const cards=[...latest.matchAll(/href="([^"]+)" data-updated-date="([^"]+)"/g)];
eq(cards.filter(m=>m[1]===slug&&m[2]===date).length,1,'one current Latest listing');
eq(cards.every((m,i)=>!i||cards[i-1][2]>=m[2]),true,'Latest sorted descending');
for(const [url,d] of [[slug,date],['/',home.match(/name="updated_date" content="([^"]+)"/)[1]]]){
 const item=[...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].find(m=>m[0].includes('<loc>https://hvactoolshub.com'+url+'</loc>'));
 eq(item?.[0].includes('<lastmod>'+d+'</lastmod>'),true,'sitemap date '+url);
}
console.log('PASS: '+checks+' Psychrometric required-input, conversion, result and discovery checks.');
