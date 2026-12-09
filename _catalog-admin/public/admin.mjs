const $=id=>document.getElementById(id),brand=$('brand'),model=$('model'),slot=$('slot'),mf=$('model-form'),pf=$('part-form');
const fields=(form,values)=>{for(const [k,v] of Object.entries(values))if(form.elements.namedItem(k))form.elements.namedItem(k).value=v??'';};
const values=form=>Object.fromEntries(new FormData(form));
const option=(value,text)=>new Option(text,value);
const commonSlots=['Tray 1 Pickup Roller','Tray 1 Separation Roller / Pad','Tray 2 Pickup Roller','Tray 2 Separation Roller / Pad','MP Tray Pickup Roller','MP Tray Separation Roller / Pad','Fuser Assembly','ADF Roller','ADF Separation','Rollers','Imaging Drum','Developer','Transfer Belt','TCU','Maintenance Box','Toner','Other'];
let snapshot, modelEdit=null,partEdit=null,busy=false,needsSetup=false;
const show=(id,v)=>$(id).hidden=!v;
function notice(text='',bad=false){$('notice').textContent=text;$('notice').className=bad?'err':'';}
async function api(route,body){
  const res=await fetch('/api/'+route,{...(body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{}),credentials:'same-origin',cache:'no-store'});
  const value=await res.json();
  if(!res.ok)throw Object.assign(new Error(value.error||'Could not complete the request.'),{status:res.status});
  return value;
}
function run(button,work){return async e=>{e?.preventDefault();if(busy)return;busy=true;if(button)button.disabled=true;
  try{await work();}catch(e){notice(e.message||'Could not connect. Please try again.',true);}
  finally{busy=false;if(button)button.disabled=false;}
};}
const selected=()=>model.value===''?null:Number(model.value);
function closeForms(){mf.hidden=pf.hidden=true;}
function draw(chosenBrand=brand.value,wantedModel=selected()){
  const {models,parts,extraBrands=[]}=snapshot.data;
  const brands=[...new Set([...extraBrands,...models.map(m=>m.brand)])].sort();
  brand.replaceChildren(...brands.map(b=>option(b,b)));
  if(brands.includes(chosenBrand))brand.value=chosenBrand;
  const choices=models.map((m,i)=>[m,i]).filter(([m])=>m.brand===brand.value).sort(([a],[b])=>a.model.localeCompare(b.model));
  model.replaceChildren(option('','Select a model'),...choices.map(([m,i])=>option(String(i),m.model+' · '+m.size)));
  if(choices.some(([,i])=>i===wantedModel))model.value=String(wantedModel);
  $('counts').textContent=brands.length+' brands · '+models.length+' models · '+parts.length+' part records';
  drawParts();
}
function drawParts(){
  const m=snapshot.data.models[selected()];
  $('new-part').disabled=$('edit-model').disabled=!m;
  $('new-model').disabled=!brand.value;
  $('parts').replaceChildren();
  const list=m?snapshot.data.parts.map((p,i)=>({p,i})).filter(({p})=>p.brand===m.brand&&p.model===m.model):[];
  $('part-caption').textContent=m?m.brand+' '+m.model+' · '+list.length+' part records':'Select or add a model to manage its parts.';
  const groups=[...new Set(list.map(({p})=>p.category))].sort();
  for(const name of groups){
    const section=document.createElement('section');section.className='slotgroup';
    const h=document.createElement('h3');h.textContent=name;section.append(h);
    for(const {p,i} of list.filter(({p})=>p.category===name)){
      const row=document.createElement('div');row.className='partline';
      const label=document.createElement('span'),b=document.createElement('strong'),sub=document.createElement('small');
      b.textContent=p.code;sub.textContent=p.name+' · '+p.type+' · '+p.status;label.append(b,sub);
      const button=document.createElement('button');button.type='button';button.textContent='Edit';button.setAttribute('aria-label','Edit '+p.code+' in '+name);button.onclick=()=>openPart(i);
      row.append(label,button);section.append(row);
    }$('parts').append(section);
  }
}
function custom(){const use=slot.value==='custom';show('custom-label',use);$('custom-slot').required=use;}
function openPart(index=null){
  const p=snapshot.data.parts[index];
  mf.hidden=true;pf.reset();pf.hidden=false;partEdit=index;
  $('part-title').textContent=p?'Edit part':'New part';
  const options=[...new Set([...commonSlots,...snapshot.data.parts.map(x=>x.category)])];
  slot.replaceChildren(option('','Choose a slot'),...options.map(c=>option('slot:'+c,c)),option('custom','Custom slot…'));
  if(p){fields(pf,p);slot.value='slot:'+p.category;}
  custom();pf.elements.code.focus();
}
function openModel(index=null){
  const m=snapshot.data.models[index];
  pf.hidden=true;mf.reset();mf.hidden=false;modelEdit=index;
  $('model-title').textContent=m?'Edit '+m.model:'New model for '+brand.value;
  if(m)fields(mf,m);
  mf.elements.model.focus();
}
function gate(session){
  needsSetup=session.setupRequired;
  show('gate',!session.signedIn);show('editor',session.signedIn);
  $('gate-title').textContent=needsSetup?'Set up admin access':'Admin sign-in';
  $('signin').textContent=needsSetup?'Create admin password':'Sign in';
  $('signin').disabled=needsSetup&&!session.setupEnabled;
  $('activation').required=needsSetup;$('password').minLength=needsSetup?16:0;
  $('password').autocomplete=needsSetup?'new-password':'current-password';
  show('activation-label',needsSetup);
  notice(needsSetup?(session.setupEnabled?'Enter your one-time setup code and choose a password of at least 16 characters.':'Owner setup has not been enabled yet.'):'');
}
async function start(){
  const state=await api('session');
  gate(state);
  if(state.signedIn){snapshot=await api('editor');draw();}
}
async function save(edit){
  try{snapshot=await api('editor',{rev:snapshot.rev,...edit});}
  catch(e){if(e.status===401){snapshot=null;closeForms();await start();}throw e;}
}
$('login').onsubmit=run(null,async()=>{
  const password=$('password').value,activation=$('activation').value.trim();
  await api(needsSetup?'activate':'login',{password,activation});
  $('login').reset();await start();
});
$('signout').onclick=run($('signout'),async()=>{await api('logout',{});closeForms();snapshot=null;$('parts').replaceChildren();await start();notice('Signed out.');});
$('reload').onclick=run($('reload'),async()=>{snapshot=await api('editor');closeForms();draw();notice('Catalog reloaded.');});
brand.onchange=()=>{closeForms();draw(brand.value,null);};
model.onchange=()=>{closeForms();drawParts();};
slot.onchange=custom;
$('new-model').onclick=()=>openModel();
$('edit-model').onclick=()=>openModel(selected());
$('new-part').onclick=()=>openPart();
$('cancel-part').onclick=$('cancel-model').onclick=closeForms;
$('brand-form').onsubmit=run(null,async()=>{
  const {brand:newBrand}=values($('brand-form'));
  await save({kind:'addBrand',brand:newBrand});$('brand-form').reset();draw(newBrand.trim(),null);openModel();notice('Brand added. You can add its first model now.');
});
mf.onsubmit=run(null,async()=>{
  const index=modelEdit;
  await save({kind:'saveModel',brand:brand.value,index,...values(mf)});
  closeForms();draw(brand.value,index??snapshot.data.models.length-1);notice('Model saved to the public catalog.');
});
pf.onsubmit=run(null,async()=>{
  const category=slot.value==='custom'?$('custom-slot').value:slot.value.slice(5);
  await save({kind:'savePart',index:partEdit,modelIndex:selected(),category,...values(pf)});
  closeForms();draw();notice('Part saved to the public catalog.');
});
start().catch(e=>notice(e.message,true));
