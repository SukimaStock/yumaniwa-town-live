'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createDOM}=require('./editor-dom.cjs');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const stagingHtml=html+fs.readFileSync(path.join(__dirname,'staging-editor.html'),'utf8');
const gate=fs.readFileSync(path.join(root,'developer-access.js'),'utf8');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
function boot(pathname,search='',source=html) {
    const {document}=createDOM(source);
    const getTriggerFormValues=()=>({id:'new_trigger'});
    const c={document,location:{pathname,search},URLSearchParams,DEV_MODE_ENABLED:true,
        addEventListener(){},getTriggerFormValues,currentScene:'station_plaza',triggers:[]};
    c.window=c;vm.createContext(c);vm.runInContext(gate,c);
    return {c,document,original:getTriggerFormValues};
}
test('initial production HTML has no developer entry even before JavaScript',()=>{
    const {document}=createDOM(html);
    assert.equal(document.getElementById('btn-debug-toggle'),null);
    assert(!/\bid\s*=\s*["']btn-debug-toggle["']/.test(html));
    assert.match(main,/var DEV_MODE_ENABLED = false;/);
    assert(html.indexOf('./developer-access.js?')>html.indexOf('./main.js?'));
});
for(const pathname of ['/yumaniwa-town','/yumaniwa-town/','/','/yumaniwa-town-staging-other/','/nested/yumaniwa-town-staging/']) {
    for(const search of ['','?dev=1','?dev=1&debug=1','?dev=0&dev=1']) {
        test('production entry disabled: '+pathname+search,()=>{
            const {c,document,original}=boot(pathname,search);
            assert.equal(c.DEV_MODE_ENABLED,false);
            assert.equal(document.getElementById('btn-debug-toggle'),null);
            assert.equal(c.getTriggerFormValues,original,'no editor wrapper on production');
            // Exercise the real public toggle entry, whose disabled guard precedes all UI/state access.
            const start=main.indexOf('function toggleDebugMode()');
            const end=main.indexOf('\nfunction setupDeveloperToggleButton()',start);
            vm.runInContext(main.slice(start,end),c);
            assert.doesNotThrow(()=>c.toggleDebugMode());
        });
    }
}
for(const pathname of ['/yumaniwa-town-staging','/yumaniwa-town-staging/','/yumaniwa-town-staging/sub/']) {
    for(const search of ['','?dev=0','?dev=1']) {
        test('staging remains enabled: '+pathname+search,()=>{
            const {c,document}=boot(pathname,search,stagingHtml);
            assert.equal(c.DEV_MODE_ENABLED,true);
            const button=document.getElementById('btn-debug-toggle');
            assert(button);assert.equal(button.textContent,'開発');
            assert.equal(c.getTriggerFormValues().id,'station_plaza_trigger_1');
            vm.runInContext(gate,c);
            assert.equal(document.querySelectorAll('#btn-debug-toggle').length,1);
            assert.equal(document.getElementById('btn-debug-toggle'),button);
        });
    }
}
test('existing staging button is preserved',()=>{
    const source=stagingHtml.replace('<div id="editor-panel"','<button id="btn-debug-toggle" type="button">開発</button><div id="editor-panel"');
    const {document}=boot('/yumaniwa-town-staging/','',source);
    assert.equal(document.querySelectorAll('#btn-debug-toggle').length,1);
});
test('shared close handles missing production entry without reopening development',()=>{
    const {c,document}=boot('/yumaniwa-town/','?dev=1',stagingHtml);
    Object.assign(c,{finishPartEditorDrag(){},YUMANIWA_TOWN_INTERACTION:{cancel(){}},
        refreshTownPartDerivedData(){},updatePartEditorSelectionUi(){},updateInteractionHint(){},updateControlVisibility(){}});
    const start=main.indexOf('function closeTownEditor()');
    vm.runInContext(main.slice(start,main.indexOf('\nfunction openTownEditorSession()',start)),c);
    assert.doesNotThrow(()=>c.closeTownEditor());
    assert.equal(c.debugMode,false);assert.equal(c.isEditMode,false);
    assert.equal(document.getElementById('editor-panel').style.display,'none');
});
test('changed script cache revisions match exact source',()=>{
    for(const file of ['main.js','developer-access.js','town-editor-session.js']) {
        const text=fs.readFileSync(path.join(root,file),'utf8');let hash=0x811c9dc5;
        for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),0x01000193)>>>0;
        const revision='auto-'+hash.toString(16).padStart(8,'0');
        assert(html.includes('./'+file+'?rev='+revision),file);
    }
});
test('release page ships no author controls or load trace, including under a staging-like path',()=>{
    assert.doesNotMatch(html,/id="(?:editor-panel|export-modal|debug-info)"|YUMANIWA_LOAD_TRACE|town-editor-(?:upgrade|spatial|safe-export)/);
    const {c,document}=boot('/yumaniwa-town-staging/','?dev=1&debug=1&debugMap=1');
    assert.equal(c.DEV_MODE_ENABLED,false);
    vm.runInContext(fs.readFileSync(path.join(root,'town-editor-session.js'),'utf8'),c);
    assert.equal(c.YUMANIWA_EDITOR_SESSION.open,undefined);
    assert.equal(document.getElementById('btn-debug-toggle'),null);
});
test('live engine apps explicitly disable the dev panel, including parent query activation',()=>{
    for(const work of ['orbit','dotweather','coffee-factory','diorama-calendar','steamclock','pumpoko']){
        const src=fs.readFileSync(path.join(root,'works',work,work==='pumpoko'?'app.js':'sketch.js'),'utf8');
        assert.match(src,/SSE\.createApp\(\{[\s\S]*?devtools:\s*\{\s*enabled:\s*false\s*\}/,work);
        assert.doesNotMatch(src,/\bdebug:\s*true\b/,work);
    }
});
test('Pages excludes internal documentation, tests and author-only scripts',()=>{
    const excluded=fs.readFileSync(path.join(root,'_config.yml'),'utf8').split('\n').filter(x=>x.startsWith('  - ')).map(x=>x.slice(4));
    for(const file of fs.readdirSync(root,{recursive:true}).map(String)){
        if(!/\.md$|(^|\/)(?:tests|docs|tools)(?:\/|$)|^town-editor-(?!session)|(?:release-dependencies|work-lifecycle|standalone-pages)\.json$|^(?:FILES|PUBLIC_RELEASE_CHANGES)\.txt$/i.test(file))continue;
        if(file.split('/').some(p=>p.startsWith('.')))continue;
        assert(excluded.some(p=>file===p||file.startsWith(p+'/')),file);
    }
});
