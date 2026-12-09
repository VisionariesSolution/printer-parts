import seed from './seed.json' with {type:'json'};
import {apply,error} from './catalog.mjs';
const publicOrigin='https://visionariessolution.github.io';
const publicURL=publicOrigin+'/printer-parts/';
const noStore={'cache-control':'no-store','x-content-type-options':'nosniff'};
const tokenCookie='__Host-parts-admin';
const ttl=60*60*8;
const maxBody=750000;
const encoder=new TextEncoder();
const hex=arr=>Array.from(new Uint8Array(arr),x=>x.toString(16).padStart(2,'0')).join('');
const hash=async value=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(value)));
const random=(length=32)=>hex(crypto.getRandomValues(new Uint8Array(length)));
const eq=(a,b)=>{ if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false; let out=0;for(let i=0;i<a.length;i++)out|=a.charCodeAt(i)^b.charCodeAt(i);return out===0; };
const security={"content-security-policy":"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'","referrer-policy":"no-referrer","x-frame-options":"DENY",...noStore};
function reply(body,status=200,extra={}){return Response.json(body,{status,headers:{...noStore,...extra}});}
function cookie(value,age){return tokenCookie+'='+value+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict';}
function key(request){return request.headers.get('cookie')?.match(/(?:^|;\s*)__Host-parts-admin=([0-9a-f]{64})(?:;|$)/)?.[1];}
async function signedIn(db,request){
  const k=key(request);
  return k&&await db.prepare('SELECT id FROM owner_session WHERE id=? AND expires>?').bind(await hash(k),Date.now()).first();
}
async function passwordHash(password,salt){
  const secret=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:encoder.encode(salt),iterations:100000,hash:'SHA-256'},secret,256));
}
async function parse(request,limit=6000){
  if(!/^application\/json(?:\s*;.*)?$/i.test(request.headers.get('Content-Type')||''))throw error('JSON required.',415);
  if(Number(request.headers.get('Content-Length'))>limit)throw error('Request too large.',413);
  const text=await request.text();
  if(text.length>limit)throw error('Request too large.',413);
  try{const x=JSON.parse(text);if(!x||typeof x!=='object'||Array.isArray(x))throw Error();return x;}
  catch{throw error('Invalid request.');}
}
async function throttle(db,request){
  const window=Math.floor(Date.now()/900000);
  const ip=await hash(request.headers.get('CF-Connecting-IP')||'local');
  const stmt=db.prepare('INSERT INTO login_limit(scope,window,attempts) VALUES(?,?,1) ON CONFLICT(scope) DO UPDATE SET attempts=CASE WHEN window=excluded.window THEN MIN(attempts+1,10000) ELSE 1 END, window=excluded.window RETURNING attempts');
  const [a,b]=await db.batch([stmt.bind('global',window),stmt.bind(ip,window),db.prepare('DELETE FROM login_limit WHERE window < ?').bind(window-8)]);
  if(a.results[0].attempts>50||b.results[0].attempts>8)throw error('Too many attempts. Try again in about 15 minutes.',429);
}
async function setSession(db){
  const k=random();
  await db.batch([db.prepare('DELETE FROM owner_session WHERE expires < ?').bind(Date.now()),
    db.prepare('INSERT INTO owner_session(id,expires) VALUES(?,?)').bind(await hash(k),Date.now()+ttl*1000)]);
  return reply({signedIn:true},200,{'set-cookie':cookie(k,ttl)});
}
async function readCatalog(db){
  const row=await db.prepare('SELECT rev,body FROM catalog_data WHERE id=1').first();
  return row?{rev:row.rev,data:JSON.parse(row.body)}:{rev:0,data:seed};
}
async function handle(request,env){
  const u=new URL(request.url),p=u.pathname,method=request.method,db=env.DB;
  if(p==='/')return Response.redirect(publicURL,302);
  if(p==='/api/catalog'&&method==='GET'){
    const {rev,data}=await readCatalog(db);
    const {extraBrands,...publicData}=data;
    return reply({rev,data:publicData},200,{'access-control-allow-origin':publicOrigin,'vary':'Origin'});
  }
  if(p.startsWith('/api/')){
    if(method==='POST'&&request.headers.get('origin')!==u.origin)throw error('Open the editor directly and try again.',403);
    if(p==='/api/session'&&method==='GET'){
      const owner=await db.prepare('SELECT id FROM owner_auth WHERE id=1').first();
      return reply({signedIn:!!(await signedIn(db,request)),setupRequired:!owner,setupEnabled:!!env.SETUP_HASH});
    }
    if(p==='/api/activate'&&method==='POST'){
      if(!env.SETUP_HASH)throw error('Owner setup is not enabled.',403);
      if(await db.prepare('SELECT id FROM owner_auth WHERE id=1').first())throw error('Owner is already set up.',409);
      const {activation,password}=await parse(request);
      await throttle(db,request);
      const provided=typeof activation==='string'&&/^[a-f0-9]{48}$/.test(activation)?activation:'';
      if(!eq(await hash(provided),env.SETUP_HASH))throw error('That setup code is not valid.',401);
      if(typeof password!=='string'||password.length<16||password.length>128||password.trim()!==password)throw error('Use 16–128 characters with no spaces at the beginning or end.');
      const salt=random(24);
      const saved=await db.prepare('INSERT OR IGNORE INTO owner_auth(id,salt,pass_hash) VALUES(1,?,?)')
        .bind(salt,await passwordHash(password,salt)).run();
      if(!saved.meta.changes)throw error('Owner is already set up.',409);
      return setSession(db);
    }
    if(p==='/api/login'&&method==='POST'){
      const {password}=await parse(request);
      if(typeof password!=='string'||password.length>128)throw error('Check your password.',401);
      await throttle(db,request);
      const owner=await db.prepare('SELECT salt,pass_hash FROM owner_auth WHERE id=1').first();
      if(!owner||!eq(await passwordHash(password,owner.salt),owner.pass_hash))throw error('Check your password.',401);
      return setSession(db);
    }
    if(p==='/api/logout'&&method==='POST'){
      const k=key(request);
      if(k)await db.prepare('DELETE FROM owner_session WHERE id=?').bind(await hash(k)).run();
      return reply({signedIn:false},200,{'set-cookie':cookie('',0)});
    }
    if(!await signedIn(db,request))throw error('Sign in to edit the catalog.',401);
    if(p==='/api/editor'&&method==='GET')return reply(await readCatalog(db));
    if(p==='/api/editor'&&method==='POST'){
      const input=await parse(request);
      const {rev,data}=await readCatalog(db);
      if(input.rev!==rev)throw error('The catalog changed since you opened it. Reload before saving.',409);
      const next=apply(structuredClone(data),input);
      next.updated=new Intl.DateTimeFormat('en-CA',{dateStyle:'short',timeZone:'Asia/Manila'}).format(new Date());
      const body=JSON.stringify(next);
      if(encoder.encode(body).byteLength>maxBody)throw error('Catalog storage limit reached.',413);
      const changed=rev===0
        ? await db.prepare('INSERT OR IGNORE INTO catalog_data(id,rev,body) VALUES(1,1,?)').bind(body).run()
        : await db.prepare('UPDATE catalog_data SET rev=rev+1,body=? WHERE id=1 AND rev=?').bind(body,rev).run();
      if(!changed.meta.changes)throw error('Another edit was saved first. Reload before saving.',409);
      return reply({rev:rev+1,data:next});
    }
    throw error('Not found.',404);
  }
  if(method==='GET'&&['/admin','/admin.css','/admin.mjs'].includes(p)){
    const asset=new URL(request.url);
    if(p==='/admin')asset.pathname='/admin.html';
    const upstream=await env.ASSETS.fetch(new Request(asset,request));
    const headers=new Headers(upstream.headers);
    for(const [k,v] of Object.entries(security))headers.set(k,v);
    return new Response(upstream.body,{status:upstream.status,headers});
  }
  throw error('Not found.',404);
}
export default {async fetch(request,env){
  try{return await handle(request,env);}
  catch(e){
    if(!e.status)console.error('Catalog request failed',e.name);
    return reply({error:e.status?e.message:'Catalog temporarily unavailable. Try again.'},e.status||503);
  }
}};
