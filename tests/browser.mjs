import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const {chromium}=await import(process.env.EXPLORERS_PLAYWRIGHT??'playwright');
const html=await readFile(new URL('../index.html',import.meta.url));
const source=await readFile(new URL('../src/models.js',import.meta.url),'utf8');
const modelList=vm.runInNewContext(source+'\nmodels');
const server=createServer((req,res)=>{
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.end(html);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
    browser=await chromium.launch({executablePath:process.env.EXPLORERS_CHROMIUM||undefined,args:['--no-sandbox']});
    const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base);
    assert.equal(await page.locator('.card').count(),modelList.length);
    await page.locator('#search').fill('Dix');
    assert.equal(await page.locator('.card').count(),1);
    await page.locator('#search').fill('');
    await page.getByRole('button',{name:'Rock physics',exact:true}).click();
    assert.equal(await page.locator('.card').count(),modelList.filter(m=>m.category===3).length);
    await page.getByRole('button',{name:'All subjects',exact:true}).click();
    let plots=0;
    for(const model of modelList){
        await page.locator('.card[href="#'+model.id+'"]').click();
        await page.waitForFunction(title=>document.querySelector('#explorer-title').textContent===title,model.title);
        const inputs=page.locator('#controls input[type="range"]');
        assert.equal(await inputs.count(),model.controls.length,model.id);
        const figures=page.locator('.chart svg');
        const count=await figures.count();
        assert(count>0,model.id);
        plots+=count;
        for(const [index,spec] of model.controls.entries()){
            const target=spec.max===spec.value?'Home':'End';
            await inputs.nth(index).press(target);
            const changed=Number(await inputs.nth(index).inputValue());
            assert.notEqual(changed,spec.value,model.id+' '+spec.id);
            assert.equal(Number(await page.locator('#number-'+spec.id).inputValue()),changed);
        }
        await page.waitForFunction(()=>frame===0);
        const first=figures.first();
        await first.press('ArrowRight');
        assert.match(await page.locator('.chart output').first().textContent(),/ · /,model.id);
        const event=page.waitForEvent('download');
        await page.getByRole('button',{name:'Export CSV'}).first().click();
        const download=await event;
        assert(download.suggestedFilename().startsWith(model.id));
        const data=await readFile(await download.path(),'utf8');
        assert(data.startsWith('"Series",')&&data.split('\n').length>3,model.id);
        await page.locator('#reset').click();
        assert.equal(Number(await inputs.first().inputValue()),model.controls[0].value);
        assert.deepEqual(errors,[],model.id);
        await page.getByRole('link',{name:'All explorers'}).click();
        await page.locator('#library').waitFor();
    }

    await page.setViewportSize({width:390,height:844});
    await page.goto(base+'#thin-bed?thickness=42');
    assert.equal(await page.locator('#number-thickness').inputValue(),'42');
    await page.locator('#number-thickness').fill('35');
    await page.locator('#number-thickness').press('Tab');
    assert.equal(await page.locator('#controls input[type=range]').first().inputValue(),'35');
    await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true});});
    await page.getByRole('button',{name:'Copy scenario link'}).click();
    assert.match(await page.locator('#copy-status input').inputValue(),/#thin-bed\?thickness=35$/);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
    assert.deepEqual(errors,[]);
    console.log(modelList.length+' interactive explorers · '+plots+' charts · controls, keyboard plots, CSV, search, filters and mobile passed');
}finally{
    await browser?.close();
    await new Promise(resolve=>server.close(resolve));
}
