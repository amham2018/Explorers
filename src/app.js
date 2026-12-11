'use strict';
const $=id=>document.getElementById(id);
const colors=['#126580','#a65027','#167970','#684eab','#46698e'];
const svgNs='http://www.w3.org/2000/svg';
const displayNumber=new Intl.NumberFormat('en',{maximumFractionDigits:3});
const format=value=>typeof value==='number'?(Math.abs(value)>0&&Math.abs(value)<.001?value.toExponential(2):displayNumber.format(value)):value;
let selected=null, values={}, categoryFilter=-1, frame=0;
const baselines=new Map();
let sweepCache=null;
const resultCharts=(model, inputs)=>[model.compute(inputs)].flat();

function element(tag,text,className){
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    if(className)node.className=className;
    return node;
}
function svg(tag,attrs={},text){
    const node=document.createElementNS(svgNs,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    if(text!==undefined)node.textContent=text;
    return node;
}

function renderCatalog(){
    const query=$('search').value.trim().toLowerCase();
    const filtered=models.filter(m=>(categoryFilter<0||m.category===categoryFilter)&&
        [m.title,m.description,categories[m.category],...m.controls.map(c=>c.label)].join(' ').toLowerCase().includes(query));
    $('catalog-count').textContent=filtered.length===1?'1 explorer':filtered.length+' explorers';
    $('catalog').replaceChildren();
    for(const [category,name] of categories.entries()){
        const items=filtered.filter(model=>model.category===category);
        if(!items.length)continue;
        const group=element('section',undefined,'catalog-group');
        const grid=element('div',undefined,'catalog-grid');
        for(const item of items){
            const card=element('a',undefined,'card');
            card.href='#'+item.id;
            card.append(element('h3',item.title),element('p',item.description));
            grid.append(card);
        }
        group.append(element('h2',name),grid);
        $('catalog').append(group);
    }
    if(!filtered.length)$('catalog').append(element('p','No explorers match these filters.'));
}
for(const [index,name] of ['All subjects',...categories].entries()){
    const button=element('button',name);
    button.type='button';
    button.setAttribute('aria-pressed',String(index===0));
    button.onclick=()=>{
        categoryFilter=index-1;
        for(const item of $('category-filters').children)item.setAttribute('aria-pressed',String(item===button));
        renderCatalog();
    };
    $('category-filters').append(button);
}
$('search').addEventListener('input',renderCatalog);

for(const [category,name] of categories.entries()){
    const group=element('optgroup');
    group.label=name;
    for(const item of models.filter(model=>model.category===category))group.append(new Option(item.title,item.id));
    $('explorer-picker').append(group);
}
$('explorer-picker').onchange=()=>{location.hash=$('explorer-picker').value;};

function scenarioUrl(){
    const url=new URL(location.href), params=new URLSearchParams();
    for(const spec of selected.controls)if(values[spec.id]!==spec.value)params.set(spec.id,values[spec.id]);
    url.hash=selected.id+(params.size?'?'+params.toString():'');
    return url.href;
}
$('copy').onclick=async()=>{
    const url=scenarioUrl();
    try {
        await navigator.clipboard.writeText(url);
        $('copy-status').textContent='Link copied';
    }catch{
        const field=element('input');
        field.readOnly=true;
        field.value=url;
        field.setAttribute('aria-label','Scenario link. Select and copy this address.');
        $('copy-status').replaceChildren(field);
        field.focus();
        field.select();
    }
};

function updateBaselineStatus(){
    const baseline=baselines.get(selected.id);
    $('restore-baseline').disabled=!baseline;
    $('clear-baseline').disabled=!baseline;
    const changed=baseline?selected.controls.filter(spec=>values[spec.id]!==baseline.values[spec.id]).length:0;
    $('baseline-status').textContent=baseline
        ? 'Baseline pinned · '+changed+' of '+selected.controls.length+' inputs differ'
        : 'Pin a baseline to overlay curves and compare metrics.';
}

$('pin-baseline').onclick=()=>{
    baselines.set(selected.id,{values:{...values},charts:resultCharts(selected,values)});
    renderResults();
};
$('restore-baseline').onclick=()=>{
    values={...baselines.get(selected.id).values};
    makeControls();
    renderResults();
};
$('clear-baseline').onclick=()=>{
    baselines.delete(selected.id);
    renderResults();
};

function initSensitivity(){
    $('sweep-chart').replaceChildren();
    $('sweep-input').replaceChildren(...selected.controls.map(spec=>new Option(
        spec.label+(spec.unit?' ('+spec.unit+')':''),spec.id)));
    $('sweep-metric').replaceChildren();
    sweepCache=null;
}

$('sensitivity').ontoggle=()=>{
    if(selected&&$('sensitivity').open)renderSensitivity(resultCharts(selected,values));
};
$('sweep-input').onchange=$('sweep-metric').onchange=()=>{
    renderSensitivity(resultCharts(selected,values));
};

function renderSensitivity(charts){
    if(!$('sensitivity').open)return;
    const candidates=charts.flatMap((plot,index)=>plot.stats
        .filter(metric=>typeof metric.value==='number').map(metric=>({metric,index,key:index+'-'+metric.name})));
    const picker=$('sweep-metric');
    const oldValue=picker.value;
    const options=candidates.map(({metric,index,key})=>new Option(
        (charts[index].title?charts[index].title+' · ':'')+metric.name,key));
    picker.replaceChildren(...options);
    if(candidates.some(candidate=>candidate.key===oldValue))picker.value=oldValue;
    const target=candidates.find(candidate=>candidate.key===picker.value);
    if(!target){
        $('sweep-chart').replaceChildren(element('p','No numeric output is available at the current inputs.'));
        return;
    }
    const spec=selected.controls.find(input=>input.id===$('sweep-input').value);
    const axis=spec.label+(spec.unit?' ('+spec.unit+')':'');
    const output=target.metric.name+(target.metric.unit?' ('+target.metric.unit+')':'');
    const fixed={...values};
    delete fixed[spec.id];
    const key=JSON.stringify([selected.id,spec.id,target.key,fixed]);
    if(sweepCache?.key!==key){
        const steps=Math.max(1,Math.round((spec.max-spec.min)/spec.step));
        const count=Math.min(40,steps);
        const points=Array.from({length:count+1},(_,i)=>{
            const x=Number(clamp(spec.min+Math.round(i*steps/count)*spec.step,spec.min,spec.max).toPrecision(12));
            const plots=resultCharts(selected,{...values,[spec.id]:x});
            const value=plots[target.index]?.stats.find(metric=>metric.name===target.metric.name)?.value;
            return [x,Number.isFinite(value)?value:null];
        });
        sweepCache={key,points};
    }
    const points=sweepCache.points;
    const finite=points.flatMap(([,y])=>Number.isFinite(y)?[y]:[]);
    const stats=finite.length?[stat('Sampled minimum',Math.min(...finite),target.metric.unit),
        stat('Sampled maximum',Math.max(...finite),target.metric.unit),stat('Valid samples',finite.length,'/ '+points.length)]:[];
    const result=chart(axis,output,[{name:'One-at-a-time sweep',points},
        {name:'Current input',points:[[values[spec.id],target.metric.value]],scatter:true}],stats,
        {title:'Sensitivity · '+target.metric.name,emptyMessage:'No finite samples in this sweep.'});
    $('sweep-chart').replaceChildren(renderPlot(result,'sensitivity',2));
}

function makeControls(){
    $('controls').replaceChildren();
    for(const spec of selected.controls){
        const wrap=element('div',undefined,'control');
        const head=element('div',undefined,'control-head');
        const label=element('label',spec.label+(spec.unit?' ('+spec.unit+')':''));
        const number=element('input'),slider=element('input');
        number.type='number';
        number.id='number-'+spec.id;
        label.htmlFor=number.id;
        slider.type='range';
        slider.setAttribute('aria-label',label.textContent);
        for(const input of [number,slider]){
            input.min=spec.min;
            input.max=spec.max;
            input.step=spec.step;
            input.value=values[spec.id];
        }
        slider.oninput=()=>{
            values[spec.id]=slider.valueAsNumber;
            number.value=slider.value;
            queueRender();
        };
        number.onchange=()=>{
            const next=number.valueAsNumber;
            if(Number.isFinite(next)){
                slider.value=clamp(next,spec.min,spec.max);
                values[spec.id]=slider.valueAsNumber;
            }
            number.value=values[spec.id];
            queueRender();
        };
        head.append(label,number);
        wrap.append(head,slider);
        $('controls').append(wrap);
    }
}
$('reset').onclick=()=>{
    values=Object.fromEntries(selected.controls.map(spec=>[spec.id,spec.value]));
    history.replaceState(null,'','#'+selected.id);
    $('copy-status').textContent='';
    makeControls();
    renderResults();
};

function openFromHash(){
    const [id,query]=location.hash.slice(1).split('?');
    selected=models.find(item=>item.id===id)??null;
    $('library').hidden=!!selected;
    $('explorer').hidden=!selected;
    if(!selected){
        $('sweep-chart').replaceChildren();
        document.title='Seismic Explorers';
        renderCatalog();
        return;
    }
    const params=new URLSearchParams(query);
    values=Object.fromEntries(selected.controls.map(spec=>{
        const value=params.has(spec.id)?Number(params.get(spec.id)):NaN;
        return [spec.id,Number.isFinite(value)?clamp(value,spec.min,spec.max):spec.value];
    }));
    document.title=selected.title+' · Seismic Explorers';
    $('explorer-title').textContent=selected.title;
    $('explorer-description').textContent=selected.description;
    $('explorer-category').textContent=categories[selected.category];
    $('explorer-picker').value=selected.id;
    $('method-text').textContent=selected.method;
    $('method-source').href=selected.reference;
    $('copy-status').textContent='';
    makeControls();
    initSensitivity();
    renderResults();
    $('explorer-title').focus({preventScroll:true});
    window.scrollTo(0,0);
}

function queueRender(){
    if(frame)return;
    frame=requestAnimationFrame(()=>{
        frame=0;
        if(selected)renderResults();
    });
}

function rangeOf(points,index){
    let low=Infinity,high=-Infinity;
    for(const pt of points){
        low=Math.min(low,pt[index]);
        high=Math.max(high,pt[index]);
    }
    if(!Number.isFinite(low))return [-1,1];
    const padding=low===high?Math.max(0.1,Math.abs(low)*.12):(high-low)*.045;
    return [low-padding,high+padding];
}

function downloadCsv(chart,index){
    const quote=value=>'"'+String(value??'').replaceAll('"','""')+'"';
    const rows=[[quote('Series'),quote(chart.x),quote(chart.y)].join(',')];
    for(const series of chart.series)for(const point of series.points){
        rows.push([series.name,...point].map(quote).join(','));
    }
    const url=URL.createObjectURL(new Blob([rows.join('\n')+'\n'],{type:'text/csv;charset=utf-8'}));
    const anchor=element('a');
    anchor.href=url;
    const suffix=index==='sensitivity'?'-sensitivity':index?'-'+(index+1):'';
    anchor.download=selected.id+suffix+'.csv';
    anchor.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function renderPlot(result,index,total){
    const section=element('section',undefined,'panel chart');
    const heading=element('div',undefined,'panel-heading');
    const title=element('h2',total===1?'Model response':result.title??result.y);
    const button=element('button','Export CSV','quiet');
    button.type='button';
    button.onclick=()=>downloadCsv(result,index);
    heading.append(title,button);
    const available=$('charts').clientWidth;
    const w=Math.max(255,available-34),h=window.innerWidth<=630?270:345;
    let l=w<=340?50:70,r=18,t=17,b=43;
    const all=result.series.flatMap(curve=>curve.points).filter(point=>point.every(Number.isFinite));
    let [x0,x1]=result.xRange??rangeOf(all,0), [y0,y1]=result.yRange??rangeOf(all,1);
    if(result.equal){
        const span=Math.max(x1-x0,y1-y0),xc=(x0+x1)/2,yc=(y0+y1)/2;
        [x0,x1,y0,y1]=[xc-span/2,xc+span/2,yc-span/2,yc+span/2];
        const half=Math.max(0,(w-l-r-(h-t-b))/2);
        l+=half;r+=half;
        const yPad=Math.max(0,((h-t-b)-(w-l-r))/2);
        t+=yPad;b+=yPad;
    }
    const xStart=l,xEnd=w-r,yStart=t,yEnd=h-b;
    const px=x=>xStart+(x-x0)/(x1-x0)*(xEnd-xStart);
    const py=y=>yEnd-(y-y0)/(y1-y0)*(yEnd-yStart);
    const plot=svg('svg',{viewBox:'0 0 '+w+' '+h,tabindex:0,role:'img',
        'aria-label':result.y+' versus '+result.x+'. Use left and right arrow keys to inspect plotted values.'});
    const defs=svg('defs');
    const clip=svg('clipPath',{id:'plot-clip-'+index});
    clip.append(svg('rect',{x:xStart,y:yStart,width:xEnd-xStart,height:yEnd-yStart}));
    defs.append(clip);plot.append(defs);
    plot.append(svg('rect',{x:xStart,y:yStart,width:xEnd-xStart,height:yEnd-yStart,fill:'#f7fafc',stroke:'#d3dfe8'}));
    const ticks=w<=340?4:6;
    for(let i=0;i<ticks;i++){
        const x=x0+(x1-x0)*i/(ticks-1), xp=px(x);
        plot.append(svg('path',{d:'M '+xp+' '+yStart+' V '+yEnd,stroke:'#dce6ed'}),
            svg('text',{x:xp,y:yEnd+17,'text-anchor':'middle','font-size':10,fill:'#4b6175'},format(x)));
    }
    for(let i=0;i<5;i++){
        const y=y0+(y1-y0)*i/4, yp=py(y);
        plot.append(svg('path',{d:'M '+xStart+' '+yp+' H '+xEnd,stroke:'#dce6ed'}),
            svg('text',{x:xStart-6,y:yp+3,'text-anchor':'end','font-size':10,fill:'#4b6175'},format(y)));
    }
    const midY=(yStart+yEnd)/2;
    plot.append(svg('text',{x:(xStart+xEnd)/2,y:h-7,'text-anchor':'middle','font-size':11,fill:'#172c42'},result.x),
        svg('text',{x:13,y:midY,transform:'rotate(-90 13 '+midY+')','text-anchor':'middle','font-size':11,fill:'#172c42'},result.y));

    const drawing=svg('g',{'clip-path':'url(#plot-clip-'+index+')'});
    plot.append(drawing);
    const legend=element('div',undefined,'legend');
    for(const [i,curve] of result.series.entries()){
        const color=colors[(curve.colorIndex??i)%colors.length];
        const key=element('span',curve.name);
        key.style.setProperty('--series',color);
        if(curve.baseline)key.classList.add('baseline-key');
        legend.append(key);
        if(curve.scatter){
            const pointGroup=svg('g',{fill:color,'fill-opacity':curve.points.length>10?.58:1});
            for(const pt of curve.points.filter(point=>point.every(Number.isFinite))){
                pointGroup.append(svg('circle',{cx:px(pt[0]),cy:py(pt[1]),r:curve.points.length>10?2:4,...(curve.baseline?{fill:'none',stroke:color}: {})}));
            }
            drawing.append(pointGroup);
        }else{
            let path='',start=true;
            for(const [x,y] of curve.points){
                if(!Number.isFinite(x)||!Number.isFinite(y)){start=true;continue;}
                path+=(start?'M':'L')+px(x).toFixed(2)+' '+py(y).toFixed(2)+' ';
                start=false;
            }
            drawing.append(svg('path',{d:path,fill:'none',stroke:color,'stroke-width':2,'stroke-linejoin':'round',...(curve.baseline?{'stroke-dasharray':'5 4','stroke-opacity':.7}:{})}));
        }
    }
    if(!all.length&&result.emptyMessage){
        drawing.append(svg('text',{x:(xStart+xEnd)/2,y:(yStart+yEnd)/2,'text-anchor':'middle',
            'font-size':11,fill:'#4b6175'},result.emptyMessage));
    }
    const cursor=svg('path',{stroke:'#60768a','stroke-dasharray':'3 3'});
    const point=svg('circle',{r:4,fill:'#172c42',stroke:'#fff','stroke-width':1});
    drawing.append(cursor,point);
    const readout=element('output');
    let fraction=.5;
    const inspect=(x,y,keyboard=false)=>{
        fraction=clamp((x-xStart)/(xEnd-xStart),0,1);
        let distance=Infinity,nearest=null;
        for(const curve of result.series)for(const pt of curve.points){
            if(!pt.every(Number.isFinite))continue;
            const delta=keyboard?Math.abs(px(pt[0])-x):Math.hypot(px(pt[0])-x,py(pt[1])-y);
            if(delta<distance){distance=delta;nearest={pt,name:curve.name};}
        }
        if(!nearest)return;
        const [vx,vy]=nearest.pt, xp=px(vx),yp=py(vy);
        cursor.setAttribute('d','M '+xp+' '+yStart+' V '+yEnd);
        point.setAttribute('cx',xp);point.setAttribute('cy',yp);
        point.removeAttribute('visibility');
        readout.textContent=nearest.name+' · '+format(vx)+' / '+format(vy);
    };
    const clear=()=>{cursor.removeAttribute('d');point.setAttribute('visibility','hidden');readout.textContent='';};
    clear();
    plot.onpointermove=event=>{
        const bounds=plot.getBoundingClientRect();
        inspect((event.clientX-bounds.left)*w/bounds.width,(event.clientY-bounds.top)*h/bounds.height);
    };
    plot.onpointerleave=clear;
    plot.onblur=clear;
    plot.onkeydown=event=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
        event.preventDefault();
        const next=event.key==='Home'?0:event.key==='End'?1:clamp(fraction+(event.key==='ArrowLeft'?-.025:.025),0,1);
        inspect(xStart+next*(xEnd-xStart),0,true);
    };

    const meta=element('div',undefined,'chart-meta');
    meta.append(legend,readout);
    section.append(heading,plot,meta);
    if(result.stats.length){
        const list=element('dl',undefined,'metrics');
        for(const metric of result.stats){
            const group=element('div');
            const value=element('dd',format(metric.value)+(metric.unit?' '+metric.unit:''));
            const baseline=result.baselineStats?.find(item=>item.name===metric.name);
            if(baseline&&Number.isFinite(baseline.value)&&Number.isFinite(metric.value)&&baseline.unit===metric.unit){
                const delta=metric.value-baseline.value;
                value.append(element('small','Baseline '+format(baseline.value)+' · Δ '+(delta>0?'+':'')+format(delta),'metric-baseline'));
            }
            group.append(element('dt',metric.name),value);
            list.append(group);
        }
        section.append(list);
    }
    return section;
}

function renderResults(){
    const results=resultCharts(selected,values);
    const baseline=baselines.get(selected.id);
    const compared=results.map((plot,index)=>{
        const pinned=baseline?.charts[index];
        if(!pinned||pinned.x!==plot.x||pinned.y!==plot.y)return plot;
        const ghost=pinned.series.map((curve,colorIndex)=>({...curve,colorIndex,baseline:true,name:curve.name+' · baseline'}));
        return {...plot,series:[...plot.series,...ghost],baselineStats:pinned.stats,
            xRange:null,yRange:null};
    });
    updateBaselineStatus();
    $('charts').replaceChildren(...compared.map((plot,index)=>renderPlot(plot,index,results.length)));
    renderSensitivity(results);
}
window.addEventListener('resize',queueRender);
window.addEventListener('hashchange',openFromHash);
openFromHash();
