import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source=await readFile(new URL('../src/models.js',import.meta.url),'utf8');
const api=vm.runInNewContext(source+'\n({models,categories,ref,ricker,gassmann})');
const {models,categories}=api;
assert.equal(new Set(models.map(model=>model.id)).size,models.length);
assert.equal(new Set(models.map(model=>model.category)).size,categories.length);
const defaults=model=>Object.fromEntries(model.controls.map(control=>[control.id,control.value]));
const at=(model,overrides={})=>[model.compute({...defaults(model),...overrides})].flat();
let scenarios=0;
for(const model of models){
    assert(model.controls.length&&model.method&&model.reference.startsWith('https://'),model.id);
    const base=defaults(model);
    const tests=[{},...model.controls.flatMap(spec=>[{[spec.id]:spec.min},{[spec.id]:spec.max}]),
        Object.fromEntries(model.controls.map(spec=>[spec.id,spec.min])),
        Object.fromEntries(model.controls.map(spec=>[spec.id,spec.max]))];
    for(let seed=1;seed<=8;seed++){
        tests.push(Object.fromEntries(model.controls.map((spec,index)=>{
            const fraction=((seed*43+index*61)%97)/96;
            const stepCount=Math.floor((spec.max-spec.min)/spec.step+1e-8);
            return [spec.id,spec.min+Math.round(fraction*stepCount)*spec.step];
        })));
    }
    for(const overrides of tests){
        for(const chart of at(model,overrides)){
            const label=model.id+' '+JSON.stringify({...base,...overrides});
            assert(chart.x&&chart.y&&chart.series.length,label);
            assert(chart.emptyMessage||chart.series.some(curve=>curve.points.some(pt=>pt.every(Number.isFinite))),label);
            for(const {points} of chart.series){
                for(const [x,y] of points){
                    assert(Number.isFinite(x),label);
                    assert(y===null||Number.isFinite(y),label);
                }
            }
            for(const metric of chart.stats){
                assert(metric.name&&(Number.isFinite(metric.value)||typeof metric.value==='string'),label);
            }
        }
        scenarios++;
    }
}
const model=id=>models.find(model=>model.id===id);
const near=(a,b,tolerance=1e-7)=>assert(Math.abs(a-b)<tolerance,a+' != '+b);
const metric=(id,index,params)=>at(model(id),params)[0].stats[index].value;

near(api.ref(2,2),0);
near(api.ricker(0,25),1);
near(metric('node-positioning',0,{shift:0}),0);
near(metric('node-orientation',1,{turn:0}),0);
near(metric('seabed-coupling',0,{focus:18,natural:18,damping:.5}),20*Math.log10(Math.SQRT2));
near(metric('water-column',0,{gradient:0,surface:1500,reference:1500}),0);
near(metric('fk-aliasing',0,{velocity:1500,spacing:25}),30);
near(metric('diffraction',1,{velocity:2400,trial:2400}),0);
near(at(model('trace-mix'),{dip:10,focus:100})[0].stats[1].value,1);
near(metric('dix-velocity',0,{shallow:2200,deep:2200}),2200);
near(metric('vti-moveout',0,{eta:0}),0);
near(metric('fwi-cycle-skipping',0,{trueV:2500,startV:2500}),0);
near(metric('converted-wave-moveout',1,{offset:0}),0);
near(metric('patchy-saturation',0,{gas:0}),metric('patchy-saturation',1,{gas:0}));
near(metric('patchy-saturation',0,{gas:100}),metric('patchy-saturation',1,{gas:100}));
near(metric('mineral-mixing',1,{fraction:0}),0);
near(metric('hashin-shtrikman',0,{fraction:100,softK:19}),19);
near(metric('hashin-shtrikman',1,{fraction:0,hardK:37}),37);
near(metric('critical-angle',0,{upper:2000,lower:2000,rho1:2,rho2:2}),0);
near(metric('four-d',0,{shift:0,scale:100}),0);
near(metric('spectral-tuning',0,{thickness:20,velocity:2400}),60);
near(metric('survey-repeatability',0,{shift:0,gain:100,noise:0}),0);
near(metric('survey-repeatability',1,{shift:0,gain:100,noise:0}),100);
console.log(models.length+' explorers · '+scenarios+' numerical scenarios · analytical invariants passed');
