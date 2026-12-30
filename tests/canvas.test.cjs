const assert = require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
class Element {
 constructor(id){this.id=id;this.value='';this.hidden=false;this.style={};this.children=[];this.classList={add(){},remove(){},toggle(){},contains(){return false}}}
 addEventListener(){} setAttribute(){} replaceChildren(){this.children=[]}
 append(...args){this.children.push(...args)} appendChild(x){this.children.push(x)}
 getBoundingClientRect(){return {left:0,top:0,width:400,height:340}}
 setPointerCapture(){} getContext(){return {}} 
}
const elements=new Map();
const document={body:new Element('body'),getElementById(id){if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id)},createElement(id){return new Element(id)},querySelectorAll(){return []},querySelector(){return null}};
const context=vm.createContext({document,window:{addEventListener(){}},location:{hash:''},localStorage:{getItem(){return null},setItem(){}},ResizeObserver:class{observe(){}},innerWidth:400,performance:{now:()=>1000},requestAnimationFrame(){},setTimeout(){return 1},clearTimeout(){},console});
vm.runInContext(fs.readFileSync('app.js','utf8'),context);
vm.runInContext('muted=true',context);
const canvas=elements.get('canvas'),ev=(x,y,pointerId=1)=>({pointerId,clientX:x,clientY:y,isPrimary:true,preventDefault(){}});
const count=()=>vm.runInContext('p.strokes.reduce((sum,s)=>sum+s.notes.length,0)',context);
const note=()=>JSON.parse(vm.runInContext('JSON.stringify(p.strokes[0].notes[0])',context));
canvas.onpointerdown(ev(65,200));canvas.onpointerup(ev(65,200));
assert.equal(count(),1,'Tap adds exactly one note');
const original=note();
const center=JSON.parse(vm.runInContext('JSON.stringify(positionOf(p.strokes[0].notes[0]))',context));
canvas.onpointerdown(ev(center.x,center.y));canvas.onpointermove(ev(center.x+40,center.y-40));canvas.onpointerup(ev(center.x+40,center.y-40));
assert.equal(count(),1,'Dragging a note keeps count unchanged');assert.notDeepEqual(note(),original,'Dragging changes position');
const moved=JSON.parse(vm.runInContext('JSON.stringify(positionOf(p.strokes[0].notes[0]))',context));
canvas.onpointerdown(ev(moved.x,moved.y));canvas.onpointerup(ev(moved.x,moved.y));
assert.equal(count(),0,'Tapping existing note deletes it');
canvas.onpointerdown(ev(70,250));canvas.onpointermove(ev(150,130));canvas.onpointerup(ev(150,130));assert.ok(count()>3,'Drawing a line creates multiple notes');
const before=count();canvas.onpointerdown(ev(210,100,1));canvas.onpointerdown(ev(260,130,2));canvas.onpointermove(ev(280,140,2));canvas.onpointerup(ev(280,140,2));canvas.onpointerup(ev(210,100,1));assert.equal(count(),before,'Two-finger navigation does not leave an accidental dot');
vm.runInContext('rewind();setPlaying(true);tick(.15);tick(.15);tick(.15);tick(.15);tick(.15);tick(.15);tick(.15)',context);assert.ok(vm.runInContext('ripples.length>0',context),'Playback activates notes');
console.log('PASS: tap, drag, delete, freehand drawing, pinch rollback, playback');
const drawn=count();elements.get('clear').onclick();assert.equal(count(),0,'Clear removes all notes');elements.get('undo').onclick();assert.equal(count(),drawn,'Undo restores cleared canvas');elements.get('rewind').onclick();assert.equal(vm.runInContext('playing',context),true,'Restart begins playback');console.log('PASS: clear, undo clear, restart');
elements.get('clear').onclick();for(let [voice,color] of [['keys','#42ceff'],['harp','#ffbf49'],['glass','#a58aff'],['analog','#f66cba'],['bass','#57e4cd']]){elements.get('instrument').value=voice;elements.get('instrument').onchange();canvas.onpointerdown(ev(60+count()*30,180));canvas.onpointerup(ev(60+(count()-1)*30,180));let latest=JSON.parse(vm.runInContext('JSON.stringify(p.strokes.at(-1))',context));assert.equal(latest.color,color,'Correct color for '+voice);assert.equal(latest.voice,voice);assert.equal(elements.get('drawColor').style.backgroundColor,color)}
assert.equal(vm.runInContext("normalized({cols:32,strokes:[{color:'#ff0000',voice:'harp',notes:[{col:0,row:1}]}]}).strokes[0].color",context),'#ffbf49','Old drawings use mapped color');console.log('PASS: instrument colors, swatches, saved drawing migration');
vm.runInContext("clips=[{id:9,bars:1,strokes:[{color:'#ffffff',voice:'bass',notes:[{col:0,row:2}]}]}]",context);document.getElementById('clipList').value='9';document.getElementById('destination').value='1';elements.get('pasteClip').onclick();assert.equal(vm.runInContext('p.strokes.at(-1).color',context),'#57e4cd','Old clips are recolored at paste');console.log('PASS: saved clip color migration');
elements.get('clear').onclick();for(let [voice,color] of [['piano','#f8e8be'],['guitar','#ff805e']]){elements.get('instrument').value=voice;elements.get('instrument').onchange();let x=60+count()*50;canvas.onpointerdown(ev(x,190));canvas.onpointerup(ev(x,190));assert.equal(vm.runInContext('p.strokes.at(-1).voice',context),voice);assert.equal(vm.runInContext('p.strokes.at(-1).color',context),color);assert.equal(elements.get('drawColor').style.backgroundColor,color);assert.equal(vm.runInContext("normalized({cols:32,strokes:[{voice:'"+voice+"',notes:[{col:0,row:1}]}]}).strokes[0].voice",context),voice)}
assert.notEqual(vm.runInContext("JSON.stringify(voiceParts('piano'))",context),vm.runInContext("JSON.stringify(voiceParts('keys'))",context));assert.notEqual(vm.runInContext("JSON.stringify(voiceParts('guitar'))",context),vm.runInContext("JSON.stringify(voiceParts('harp'))",context));console.log('PASS: acoustic piano and guitar drawing, color, import, unique synthesis');

// Regression tests for bugs that lost people's work. Each boots its own copy of the app with working storage, timers, classes, events and dialogs.
function boot({hash='',storage={},answers=[]}={}){
 let now=1000,timers=new Map(),timerId=0,nodes=new Map(),windowEvents={},asked=[];
 class Node extends Element{
  constructor(id){super(id);let names=new Set();this.events={};this.open=false;this.classList={add:c=>names.add(c),remove:c=>names.delete(c),contains:c=>names.has(c),toggle(c,on=!names.has(c)){on?names.add(c):names.delete(c)}}}
  append(...args){for(let x of args)if(x instanceof Node){if(x.parent)x.parent.children=x.parent.children.filter(y=>y!==x);x.parent=this}super.append(...args)}
  addEventListener(type,fn){(this.events[type]??=[]).push(fn)} dispatch(type,target=this){for(let fn of this.events[type]||[])fn({type,target,preventDefault(){}})}
  showModal(){this.open=true} close(){this.open=false;this.dispatch('close')} select(){}
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,new Node(id));return nodes.get(id)},dialogs=['library','share','clips'].map(get),body=new Node('body');body.append(get('toast'));
 const location={hash,origin:'https://example.test',pathname:'/',search:''};
 const context=vm.createContext({document:{body,getElementById:get,createElement:x=>new Node(x),querySelectorAll:q=>q==='dialog'?dialogs:[],querySelector:q=>q==='dialog[open]'?dialogs.find(d=>d.open)||null:null},window:{addEventListener(type,fn){windowEvents[type]=fn},history:{replaceState(a,b,url){location.hash=url.includes('#')?url.slice(url.indexOf('#')):''}}},location,localStorage:{getItem:k=>storage[k]??null,setItem(k,v){storage[k]=String(v)}},navigator:{clipboard:{async writeText(){}}},confirm(q){asked.push(q);return answers.shift()??false},ResizeObserver:class{observe(){}},innerWidth:400,performance:{now:()=>now},requestAnimationFrame(){},setTimeout(fn){timers.set(++timerId,fn);return timerId},clearTimeout(id){timers.delete(id)},atob,btoa,TextEncoder,TextDecoder,console});
 vm.runInContext(fs.readFileSync('app.js','utf8'),context);vm.runInContext('muted=true',context);
 const run=code=>vm.runInContext(code,context),app={get,run,storage,location,asked,body,
  json:code=>JSON.parse(run('JSON.stringify('+code+')')),notes:()=>run('p.strokes.reduce((a,s)=>a+s.notes.length,0)'),
  tap(x,y=180){get('canvas').onpointerdown(ev(x,y));get('canvas').onpointerup(ev(x,y))},
  settle(){let due=[...timers.values()];timers.clear();due.forEach(fn=>fn())},leave(){windowEvents.pagehide?.()},
  wait(seconds){now+=seconds*1000;run('tick(0)')},set(id,value){let e=get(id);e.value=value;(e.oninput||e.onchange)()},
  save(title){get('title').value=title;get('save').onclick()},library:()=>JSON.parse(storage['soundscape.library.v2']||'[]')};
 return app;
}
function check(name,fn){try{fn();console.log('PASS: '+name)}catch(e){process.exitCode=1;console.error('FAIL: '+name+'\n  '+e.message.split('\n').join('\n  '))}}
const linkTo=(...xs)=>{let a=boot();xs.forEach(x=>a.tap(x));return '#s='+a.run('pack(p)')};
const DRAFT='soundscape.draft.v2';

check('shared link leaves the visitor\'s own draft alone',()=>{
 let storage={},mine=boot({storage});mine.tap(100);mine.tap(200);mine.tap(300);mine.settle();let draft=storage[DRAFT];
 let shared=boot({hash:linkTo(150),storage});assert.equal(shared.notes(),1);shared.tap(250);shared.settle();
 assert.equal(storage[DRAFT],draft,'Own draft is untouched');assert.equal(boot({storage}).notes(),3,'Own draft returns without the link');
});
check('edits to a shared piece survive a reload',()=>{
 let storage={},one=linkTo(150),two=linkTo(100,200,300),a=boot({hash:one,storage});a.tap(250);a.settle();
 assert.equal(boot({hash:one,storage}).notes(),2,'Edited copy is restored');
 let b=boot({hash:two,storage});assert.equal(b.notes(),3,'Another link opens its own piece');b.tap(350);b.settle();
 assert.equal(boot({hash:two,storage}).notes(),4);assert.equal(boot({hash:one,storage}).notes(),2,'Each link keeps its own edits');
});
check('an edit made just before closing the page is kept',()=>{
 let storage={},a=boot({storage});a.tap(100);a.leave();assert.equal(boot({storage}).notes(),1);
});
check('shared edits are found again without the link when there is no own draft',()=>{
 let storage={},a=boot({hash:linkTo(150),storage});a.tap(250);a.settle();assert.equal(boot({storage}).notes(),2);
});
check('a broken shared link opens the own draft instead of replacing it',()=>{
 let storage={},mine=boot({storage});mine.tap(100);mine.tap(200);mine.settle();
 let b=boot({hash:'#s=broken',storage});assert.equal(b.notes(),2);b.tap(300);b.settle();assert.equal(boot({storage}).notes(),3);
});
check('starting a new piece from a shared link keeps the own draft in the library',()=>{
 let storage={},mine=boot({storage});mine.tap(100);mine.tap(200);mine.settle();
 let link=linkTo(150),s=boot({hash:link,storage,answers:[true]});s.tap(250);s.get('new').onclick();s.settle();
 assert.equal(s.location.hash,'');assert.equal(s.library().length,1);assert.equal(s.library()[0].strokes.length,2);
 assert.equal(boot({hash:link,storage}).notes(),2,'Shared edits are still there');
 s.tap(100);s.settle();assert.equal(boot({storage}).notes(),1,'New piece is now the draft');
});
check('saving two pieces with the same name never replaces one silently',()=>{
 let a=boot({answers:[true,false]});a.tap(100);a.save('');a.tap(200);a.save('');
 assert.equal(a.library().length,1,'Saving the same piece again updates it');assert.equal(a.library()[0].strokes.length,2);assert.equal(a.asked.length,0);
 a.get('new').onclick();a.tap(300);a.save('');
 assert.deepEqual(a.library().map(x=>[x.title,x.strokes.length]),[['Untitled',2],['Untitled 2',1]],'Declining to replace keeps both');assert.equal(a.asked.length,2);
 a.tap(350);a.save('Untitled 2');assert.equal(a.library().length,2);assert.equal(a.asked.length,2,'The renamed copy keeps updating itself');
});
check('replacing a saved piece needs a yes, also after Clear',()=>{
 let a=boot({answers:[true]});a.tap(100);a.save('Song');a.get('clear').onclick();a.tap(200);a.tap(300);a.save('Song');
 assert.equal(a.asked.length,1);assert.equal(a.library().length,1);assert.equal(a.library()[0].strokes.length,2);
});
check('undo restores notes and keeps later instrument, scale and tempo changes',()=>{
 let a=boot();a.tap(100);a.tap(200);a.set('instrument','harp');a.set('scale','minor');a.set('tempo',140);a.get('undo').onclick();
 assert.equal(a.notes(),1);assert.deepEqual(a.json('[p.instrument,p.scale,p.tempo]'),['harp','minor',140]);
 a.get('right').onclick();assert.equal(a.run('p.cols'),48);a.set('space',10);a.get('undo').onclick();assert.deepEqual(a.json('[p.cols,p.space]'),[32,10],'Undo still removes an added bar');
});
check('adding a bar before the first Play still starts at the beginning',()=>{
 for(let side of ['right','left']){let a=boot();a.tap(100);a.get(side).onclick();assert.equal(a.get('position').textContent,'01 / 03');a.get('play').onclick();a.run('tick(.1)');assert.ok(a.run('mod(positions[0],p.cols)')<2,side+' starts at bar 1')}
 let b=boot();b.tap(100);b.get('play').onclick();b.run('positions[0]=20');b.get('right').onclick();assert.equal(b.run('positions[0]'),20,'A playhead already moving stays put');
});
check('controls stay visible during playback while they are in use',()=>{
 let a=boot(),app=a.get('app'),quiet=()=>app.classList.contains('quiet');a.tap(100);a.get('play').onclick();
 for(let type of ['pointerdown','pointermove','keydown','input','wheel']){a.run('activity()');a.wait(15);app.dispatch(type,a.get('tempo'));a.wait(15);assert.equal(quiet(),false,type+' on a control counts as use')}
 a.get('libraryBtn').onclick();a.wait(60);a.get('library').close();a.wait(1);assert.equal(quiet(),false,'Closing a dialog does not hide controls at once');
 a.wait(15);app.dispatch('pointermove',a.get('canvas'));a.wait(6);assert.equal(quiet(),true,'Idle controls still hide');
});
check('confirmations appear inside the open dialog',()=>{
 let a=boot(),toast=a.get('toast');a.tap(100);a.get('libraryBtn').onclick();a.save('Song');
 assert.equal(toast.textContent,'Saved on this device.');assert.equal(toast.parent.id,'library');
 a.get('library').close();assert.equal(toast.parent.id,'body','The message outlives the dialog');
});

check('opening a library piece asks before replacing an unsaved drawing',()=>{
 let a=boot({answers:[false,true]}),open=i=>{a.get('libraryBtn').onclick();a.get('savedList').children[i].children[1].onclick()};
 a.tap(100);a.save('Song');open(0);assert.equal(a.asked.length,0,'A saved piece can be reopened without asking');
 a.tap(200);a.tap(300);open(0);assert.equal(a.asked.length,1);assert.equal(a.notes(),3,'Declining keeps the drawing');
 open(0);assert.equal(a.asked.length,2);assert.equal(a.notes(),1,'Accepting opens the saved piece');
 a.get('clear').onclick();open(0);assert.equal(a.asked.length,2,'An empty canvas needs no question');
});
check('two open tabs keep each other\'s saves, deletions and clips',()=>{
 let storage={},a=boot({storage}),b=boot({storage,answers:[false,true]}),titles=()=>a.library().map(x=>x.title);
 a.tap(100);b.tap(200);b.tap(300);a.save('A');b.save('B');a.save('A');assert.deepEqual(titles(),['A','B']);
 b.save('A');assert.equal(b.asked.length,1,'A name taken in the other tab asks first');assert.deepEqual(titles(),['A','B','A 2']);
 a.get('libraryBtn').onclick();assert.equal(a.get('savedList').children.length,3,'The list shows saves from the other tab');
 b.get('libraryBtn').onclick();a.tap(350);a.save('A');b.get('savedList').children[1].children[2].onclick();
 assert.deepEqual(titles(),['A','A 2']);assert.equal(a.library()[0].strokes.length,2,'Deleting one piece leaves newer saves alone');
 for(let t of [a,b]){t.get('from').value=1;t.get('to').value=2;t.get('copyClip').onclick()}assert.equal(JSON.parse(storage['soundscape.clips.v2']).length,2,'Both clips are kept');
});
check('on a phone, tapping beside a note adds one and tapping the note deletes it',()=>{
 let a=boot(),canvas=a.get('canvas'),at=col=>a.json(`positionOf({col:${col},row:7})`),tap=(q,jitter=0)=>{let e=x=>({...ev(x,q.y),pointerType:'touch'});canvas.onpointerdown(e(q.x));if(jitter)canvas.onpointermove(e(q.x+jitter));canvas.onpointerup(e(q.x+jitter))};
 assert.equal(a.run('base'),11,'Columns are 11px apart on this width');
 tap(at(10));tap(at(11));assert.equal(a.notes(),2,'The neighbouring column gets its own note');tap(at(11));assert.equal(a.notes(),1);
 tap(at(20),7);assert.equal(a.notes(),2,'A slightly shaky tap is still one note');
});
check('notes blocked before sound starts do not all play at once',()=>{
 let a=boot();a.run("muted=false;played=[];synth=(c,b,m)=>played.push(m);ac={state:'suspended',currentTime:0,resume(){}};rig={}");
 for(let m of [60,64,67]){a.run(`sound(${m},'keys',.1)`);a.wait(.1)}
 assert.equal(a.run('played.length'),0);a.run("ac.state='running';playMissed()");assert.equal(a.run('played.join()'),'67','Only the newest note is heard');
 a.run("sound(72,'keys',.1)");assert.equal(a.run('played.join()'),'67,72');
});
(async()=>{
 let a=boot({answers:[false,true]}),file=a.get('file'),pick=()=>{file.files=[{size:100,text:async()=>'{"cols":32,"strokes":[{"voice":"harp","notes":[{"col":0,"row":1}]}]}'}];return file.onchange()};
 a.tap(100);a.tap(200);await pick();let kept=a.notes();await pick();
 check('importing a file asks before replacing an unsaved drawing',()=>{assert.equal(kept,2,'Declining keeps the drawing');assert.equal(a.asked.length,2);assert.equal(a.notes(),1)});
})();
