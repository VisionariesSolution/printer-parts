export const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g,'');
export const brands = db => [...new Set([...db.models.map(x=>x.brand),...(db.extraBrands||[])])].sort();
export const slots = ['Tray 1 Pickup Roller','Tray 1 Separation Roller / Pad','Tray 2 Pickup Roller','Tray 2 Separation Roller / Pad','MP Tray Pickup Roller','MP Tray Separation Roller / Pad','Fuser Assembly','ADF Roller','ADF Separation','Rollers','Imaging Drum','Developer','Transfer Belt','TCU','Maintenance Box','Toner','Other'];
export function error(message,status=400){ return Object.assign(new Error(message),{status}); }
export function field(value,label,max=120,required=false){
  if(typeof value!=='string'){
    if(value==null&&!required)return '';
    throw error('Enter a valid '+label+'.');
  }
  const result=value.trim();
  if(result.length>max || (required&&!result) || /[\u0000-\u001f\u007f]/u.test(result))throw error('Check the '+label+' field (max '+max+' characters).');
  return result;
}
export function url(value){
  const s=field(value,'source link',900);
  if(!s)return '';
  try{const u=new URL(s);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error();return u.href;}
  catch{throw error('Use an http:// or https:// source link.');}
}
export function apply(db,input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw error('Invalid edit.');
  const {kind,index}=input;
  const getBrand=()=>brands(db).find(x=>norm(x)===norm(field(input.brand,'brand',60,true)));
  if(kind==='addBrand'){
    const brand=field(input.brand,'brand',60,true);
    if(!norm(brand))throw error('Brand needs at least one letter or number.');
    if(getBrand())throw error('This brand already exists.',409);
    if(brands(db).length>=200)throw error('Brand limit reached.');
    (db.extraBrands??=[]).push(brand);return db;
  }
  if(kind==='saveModel'){
    const name=field(input.model,'model',64,true),brand=getBrand(),size=input.size;
    if(!brand)throw error('Select an existing brand or add it first.');
    if(!['A4','A3'].includes(size)||!norm(name))throw error('Enter a model and select A4 or A3.');
    const old=index==null?null:db.models[index];
    if(index!=null&&(!Number.isInteger(index)||!old))throw error('Model not found.',404);
    if(db.models.some((m,i)=>i!==index&&norm(m.brand)===norm(brand)&&norm(m.model)===norm(name)))throw error('That brand and model already exist.',409);
    if(!old&&db.models.length>=1000)throw error('Model limit reached.');
    const family=field(input.family,'series',120)||name,notes=field(input.notes,'model notes',450);
    const entry={...(old||{statuses:{}}),brand,model:name,size,family,notes};
    if(old){
      db.models[index]=entry;
      for(const p of db.parts)if(p.brand===old.brand&&p.model===old.model){
        if(p.compatible_models===old.model)p.compatible_models=name;
        p.brand=brand;p.model=name;p.family=family;
      }
    }else db.models.push(entry);
    return db;
  }
  if(kind==='savePart'){
    const model=db.models[input.modelIndex], old=index==null?null:db.parts[index];
    if(!model||!Number.isInteger(input.modelIndex))throw error('Select a model.');
    if(index!=null&&(!Number.isInteger(index)||!old))throw error('Part not found.',404);
    const category=field(input.category,'slot',90,true),code=field(input.code,'part code',110,true),name=field(input.name,'part name',150)||category;
    if(['__proto__','prototype','constructor'].includes(category))throw error('Choose a different slot name.');
    if(!['OEM','Compatible'].includes(input.type))throw error('Select OEM or Compatible.');
    const source=field(input.source,'source link',900)===old?.source ? old.source : url(input.source);
    const allowed=['Verified','Source-checked','Not Yet Verified'];
    const status=allowed.includes(input.status)?input.status:'Not Yet Verified';
    if(status!=='Not Yet Verified'&&!source)throw error('Add a source link or leave the part as Not Yet Verified.');
    if(db.parts.some((p,i)=>i!==index && p.brand===model.brand && p.model===model.model && p.category.toLowerCase()===category.toLowerCase() && p.code.toLowerCase()===code.toLowerCase() && p.type===input.type))throw error('This code is already listed in that slot.',409);
    if(!old&&db.parts.length>=5000)throw error('Part limit reached.');
    const changedModel=old&&(old.brand!==model.brand||old.model!==model.model);
    const entry={...(old||{}),brand:model.brand,model:model.model,family:model.family,category,name,code,type:input.type,
      manufacturer:field(input.manufacturer,'manufacturer',90),
      status,source,source_type:field(input.source_type,'source label',140)||(source?'Reference':''),
      notes:field(input.notes,'part notes',450),oem_reference:field(input.oem_reference,'OEM reference',140),
      compatible_models:field(input.compatible_models,'also listed models',300)||(changedModel?model.model:old?.compatible_models||model.model)};
    if(old)db.parts[index]=entry;
    else db.parts.push(entry);
    return db;
  }
  throw error('Unknown edit.');
}
