import {randomUUID} from 'node:crypto';
import {one,find,insert,update,remove,demoMode} from './store';
import {hashPassword} from './auth';
import {defaultVillage,getModule} from './catalog';
import type {Village,User,ContentRecord} from './types';
export const now=()=>new Date().toISOString();
export function fail(message:string,status=400):never {throw new ApiError(message,status);}
export class ApiError extends Error{constructor(message:string,public status:number){super(message);}}
export function str(x:unknown,max=250){return typeof x==='string'?x.trim().slice(0,max):'';}
export function slugify(s:string){return s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
const reserved=new Set(['www','admin','api','login','v','app','mail','static','assets','support','superadmin']);
export function validSlug(s:string){return /^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/.test(s)&&!reserved.has(s);}
export function validUsername(s:string){return /^[a-z0-9][a-z0-9_.-]{2,48}$/.test(s);}
export function validatePassword(s:string){if(s.length<12||s.length>128)fail('Password must be 12–128 characters.');}
export function safeUrl(x:unknown){const s=str(x,1000);if(!s)return '';if(/^\/api\/media\/[a-f0-9-]{36}(?:$)/i.test(s)||s==='/village-hero.png')return s;try{const u=new URL(s);if(u.protocol==='https:')return u.toString();}catch{}fail('Use an HTTPS URL or an uploaded file.');}
export async function scopedVillage(user:User|null,slug:string){if(!user)fail('Sign in required.',401);const v=await one('villages',{slug});if(!v)fail('Village not found.',404);if(user.role!=='super'&&(user.villageId!==v.id||v.status!=='active'))fail('Access denied.',403);return v;}
export async function createVillage(body:Record<string,unknown>,demo=false){
 const slug=str(body.slug,48);if(!validSlug(slug))fail('Choose a unique lowercase subdomain (letters, numbers, hyphens).');
 const nameEn=str(body.nameEn),nameMr=str(body.nameMr)||nameEn;
 if(!nameEn)fail('Village name is required.');
 if(await one('villages',{slug}))fail('This village route already exists.',409);
 const timestamp=now();const v:Village={...defaultVillage,id:randomUUID(),slug,nameMr,nameEn,district:str(body.district),taluka:str(body.taluka),status:'active',demo,heroImage:demo?defaultVillage.heroImage:'',createdAt:timestamp,updatedAt:timestamp};
 const username=str(body.username,49).toLowerCase(),password=str(body.password,129);
 if(!username||!validUsername(username))fail('A unique admin username is required (3–49 letters, numbers, ., _, -).');
 validatePassword(password);
 if(await one('users',{username}))fail('Username is already in use.',409);
 const u:User={id:randomUUID(),username,passwordHash:hashPassword(password),role:'village',villageId:v.id,active:true,createdAt:timestamp,updatedAt:timestamp};
 await insert('villages',v);
 try{await insert('users',u);}catch(e){await remove('villages',{id:v.id});throw e;}
 return v;
}
const globalInit=globalThis as typeof globalThis & {gpInit?:Promise<void>};
export async function initialize(){
 if(!globalInit.gpInit)globalInit.gpInit=(async()=>{
 if(demoMode&&process.env.NODE_ENV==='production'&&process.env.ALLOW_DEMO_MODE!=='true')throw new Error('Production requires MONGODB_URI. Set ALLOW_DEMO_MODE=true only for local testing.');
 const username=(process.env.SUPER_ADMIN_USERNAME||'superadmin').toLowerCase();
 if(!await one('users',{role:'super'})){
  const password=process.env.SUPER_ADMIN_PASSWORD||(demoMode?'DemoSuper@2026':'');
  if(!password)throw new Error('Configure SUPER_ADMIN_PASSWORD before first MongoDB startup.');
  validatePassword(password);if(!validUsername(username))throw new Error('Invalid super admin username');
  const t=now();
  try{await insert('users',{id:randomUUID(),username,passwordHash:hashPassword(password),role:'super',active:true,createdAt:t,updatedAt:t});}catch(e){if(!await one('users',{role:'super'}))throw e;}
 }
 if((demoMode||process.env.SEED_DEMO_VILLAGE==='true')&&!await one('villages',{slug:'khadki'})){
  try{
   const v=await createVillage({slug:'khadki',nameMr:'खडकी',nameEn:'Khadki',district:'Dharashiv / धाराशिव',taluka:'Kalamb / कळंब',username:'khadki_admin',password:demoMode?'DemoVillage@2026':randomUUID()+'Aa1!'},true);
   const samples=[
    {category:'notices',titleMr:'नमुना सूचना — ग्रामसभा',titleEn:'Sample notice — village meeting',bodyMr:'ही केवळ प्रात्यक्षिक नोंद आहे. प्रत्यक्ष ग्रामसभेची सूचना प्रशासक प्रकाशित करू शकतात.',bodyEn:'Illustrative record only. A village admin can replace this with an approved meeting notice.'},
    {category:'highlights',titleMr:'ग्रामविकास',titleEn:'Village development',bodyMr:'गावातील विकास उपक्रमांची माहिती प्रकाशित करण्यासाठी नमुना विभाग.',bodyEn:'Example section for publishing approved village development updates.'},
    {category:'events',titleMr:'नमुना कार्यक्रम',titleEn:'Sample community program',bodyMr:'प्रात्यक्षिक कार्यक्रमाची नोंद. वास्तविक कार्यक्रम नाही.',bodyEn:'A sample event record, not an actual scheduled event.'},
    {category:'gallery',titleMr:'प्रातिनिधिक ग्रामीण दृश्य',titleEn:'Illustrative rural landscape',bodyMr:'एआय निर्मित प्रातिनिधिक प्रतिमा; खडकीचे वास्तविक छायाचित्र नाही.',bodyEn:'AI-generated illustrative image; not an actual photograph of Khadki.',imageUrl:'/village-hero.png',fields:{mediaType:'Photo'}},
    {category:'schemes',titleMr:'शासकीय योजनांची माहिती',titleEn:'Government scheme information',bodyMr:'अधिकृत योजना, पात्रता व लिंक प्रशासक जोडू शकतात.',bodyEn:'Administrators can publish approved scheme information, eligibility and official links.'}
   ];
   for(const sample of samples){const timestamp=now();await insert('records',{...recordInput(sample.category,{...sample,published:true}),id:randomUUID(),villageId:v.id,createdAt:timestamp,updatedAt:timestamp});}
  }catch(e){if(!await one('villages',{slug:'khadki'}))throw e;}
 }
 })().catch(e=>{globalInit.gpInit=undefined;throw e;});
 return globalInit.gpInit;
}
export async function getVillage(slug:string,publicOnly=true){await initialize();const v=await one('villages',{slug});return v&&(!publicOnly||v.status==='active')?v:null;}
export async function assertScopedMedia(v:Village,urls:(string|undefined)[]){
 for(const url of urls){if(!url?.startsWith('/api/media/'))continue;
 const media=await one('media',{id:url.slice('/api/media/'.length),villageId:v.id,private:false});
 if(!media)fail('Uploaded file does not belong to this village.',403);
 }
}
export async function saveSettings(v:Village,body:Record<string,unknown>){
 const patch:Partial<Village>={updatedAt:now()};
 for(const key of ['nameMr','nameEn','district','taluka','phone','email','address','officeHours','quoteMr','quoteEn','established','area','town','station','airport','population','wards','voters','maleVoters','femaleVoters','properties','descriptionMr','descriptionEn'] as const)
 if(key in body)patch[key]=str(body[key],key.startsWith('description')?6000:500);
 for(const key of ['heroImage','logo','qrImage','paymentUrl','weatherUrl'] as const)if(key in body)patch[key]=safeUrl(body[key]);
 if(patch.nameEn===''||patch.nameMr==='')fail('Village names cannot be empty.');
 await assertScopedMedia(v,[patch.heroImage,patch.logo,patch.qrImage,patch.paymentUrl,patch.weatherUrl]);
 return update('villages',{id:v.id},patch);
}
export function recordInput(category:string,body:Record<string,unknown>):Omit<ContentRecord,'id'|'villageId'|'createdAt'|'updatedAt'>{
 const mod=getModule(category);if(!mod)fail('Unknown content module.',404);
 const titleMr=str(body.titleMr,250),titleEn=str(body.titleEn,250);if(!titleMr&&!titleEn)fail('A title is required.');
 const fields:Record<string,string>={};const source=(body.fields&&typeof body.fields==='object'?body.fields:{}) as Record<string,unknown>;
 for(const f of mod.fields||[]){let val=str(source[f.key],600);if(f.type==='number'&&val&&(!Number.isFinite(Number(val))||Number(val)<0))fail(f.label+' must be a non-negative number.');if(f.options&&val&&!f.options.includes(val))fail('Invalid '+f.label);fields[f.key]=val;}
 return {category,titleMr:titleMr||titleEn,titleEn:titleEn||titleMr,bodyMr:str(body.bodyMr,10000),bodyEn:str(body.bodyEn,10000),date:str(body.date,35),imageUrl:safeUrl(body.imageUrl),fileUrl:safeUrl(body.fileUrl),link:safeUrl(body.link),published:body.published===true,status:str(body.status)||'active',fields};
}
export const publicRecords=async(v:Village)=> (await find('records',{villageId:v.id,published:true})).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
