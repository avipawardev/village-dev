import { NextRequest,NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { currentUser,COOKIE,cookieOptions,loginToken,logoutToken,verifyPassword,hashPassword,revokeUser,safeUser } from '@/lib/auth';
import { find,one,insert,update,remove,demoMode } from '@/lib/store';
import { initialize,ApiError,fail,str,now,scopedVillage,createVillage,saveSettings,recordInput,validatePassword,validUsername,assertScopedMedia } from '@/lib/service';
import type { Village,User,Complaint } from '@/lib/types';
import { getModule } from '@/lib/catalog';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
const attempts=new Map<string,{count:number;until:number}>();
function rate(key:string,max:number,ms:number){const t=Date.now();const a=attempts.get(key);if(!a||a.until<t)attempts.set(key,{count:1,until:t+ms});else if(a.count>=max)fail('Too many attempts. Please try again later.',429);else a.count++;if(attempts.size>10000)for(const [k,v] of attempts)if(v.until<t)attempts.delete(k);}
function superOnly(user:User|null){if(!user)fail('Sign in required.',401);if(user.role!=='super')fail('Super admin access required.',403);return user;}
async function body(req:NextRequest){try{const b=await req.json();if(!b||typeof b!=='object'||Array.isArray(b))fail('Invalid request.');return b as Record<string,unknown>;}catch(e){if(e instanceof ApiError)throw e;fail('Invalid JSON.');}}
async function mediaUpload(v:Village,file:unknown,isPrivate:boolean){
 if(!(file instanceof File)||!file.size)fail('Choose a file first.');
 if(file.size>5*1024*1024)fail('Payload limit: 5 MB per file.',413);
 const bytes=Buffer.from(await file.arrayBuffer());
 let mime='';
 if(bytes.subarray(0,3).equals(Buffer.from([255,216,255])))mime='image/jpeg';
 else if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))mime='image/png';
 else if(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP')mime='image/webp';
 else if(bytes.subarray(0,6).toString().startsWith('GIF8'))mime='image/gif';
 else if(bytes.subarray(0,5).toString()==='%PDF-')mime='application/pdf';
 if(!mime||(isPrivate&&!mime.startsWith('image/')))fail('Allowed files: JPEG, PNG, WebP, GIF'+(isPrivate?'':', PDF')+'.');
 const id=randomUUID();
 await insert('media',{id,villageId:v.id,name:str(file.name,180)||'file',mime,data:bytes.toString('base64'),size:bytes.length,private:isPrivate,createdAt:now()});
 return '/api/media/'+id;
}
const METHOD=async(req:NextRequest,{params}:{params:Promise<{path:string[]}>})=>{
 try{
 await initialize();
 const p=(await params).path,method=req.method;
 if(method!=='GET'&&method!=='HEAD'){
  const origin=req.headers.get('origin');
  if(origin){let host='';try{host=new URL(origin).host;}catch{fail('Invalid origin.',403);}if(host!==req.headers.get('host'))fail('Cross-origin operation blocked.',403);}
 }
 if(p[0]==='auth'&&p[1]==='login'&&method==='POST'){
  const b=await body(req),username=str(b.username,49).toLowerCase(),password=str(b.password,129);
  rate('login:'+username,10,15*60*1000);
  const u=await one('users',{username,active:true});
  if(!u||!verifyPassword(password,u.passwordHash))fail('Invalid username or password.',401);
  const v=u.role==='village'?await one('villages',{id:u.villageId, status:'active'}):null;
  if(u.role==='village'&&!v)fail('Village access is suspended.',403);
  const host=req.headers.get('host')?.toLowerCase().split(':')[0]||'';
  const domain=(process.env.BASE_DOMAIN||'localhost').toLowerCase().replace(/^\./,'');
  const tenantHost=host.endsWith('.'+domain)&&host!=='www.'+domain;
  const matches=v?b.slug===v.slug&&(!tenantHost||host===v.slug+'.'+domain):b.slug===undefined&&!tenantHost;
  if(!matches)fail('Invalid username or password.',401);
  const token=await loginToken(u);
  const response=json({user:safeUser(u),redirect:tenantHost||u.role==='super'?'/admin':'/v/'+v!.slug+'/admin'});
  response.cookies.set(COOKIE,token,cookieOptions);return response;
 }
 if(p[0]==='auth'&&p[1]==='logout'&&method==='POST'){await logoutToken();const response=json({ok:true});response.cookies.set(COOKIE,'',{...cookieOptions,maxAge:0});return response;}
 if(p[0]==='media'&&p.length===2&&method==='GET'){
  const m=await one('media',{id:p[1]});if(!m)fail('File not found.',404);
  const v=await one('villages',{id:m.villageId});const u=await currentUser();
  if(!v||((m.private||v.status!=='active')&&(!u||(u.role!=='super'&&(u.villageId!==m.villageId||v.status!=='active')))))fail('File not found.',404);
  return new NextResponse(new Uint8Array(Buffer.from(m.data,'base64')),{headers:{'Content-Type':m.mime,'Content-Length':String(m.size),'X-Content-Type-Options':'nosniff','Cache-Control':m.private?'private, no-store':'public, max-age=300','Content-Disposition':m.mime==='application/pdf'?'attachment; filename="document.pdf"':'inline'}});
 }
 if(p[0]==='public'&&p.length===3&&method==='POST'){
  const v=await one('villages',{slug:p[1],status:'active'});if(!v)fail('Village not found.',404);
  if(p[2]==='complaint'){
   const data=await req.formData();const name=str(data.get('name'),120),phone=str(data.get('phone'),30),message=str(data.get('message'),4000);
   if(!name||!phone||message.length<5)fail('Enter name, phone and a message (at least 5 characters).');
   if(!/^[+\d\s()-]{7,25}$/.test(phone))fail('Enter a valid phone number.');
   rate('complaint:'+v.id+':'+phone,3,60*60*1000);
   const f=data.get('attachment');const attachment=f instanceof File&&f.size?await mediaUpload(v,f,true):'';
   const t=now(),c:Complaint={id:randomUUID(),villageId:v.id,name,phone,message,attachment,status:'new',response:'',createdAt:t,updatedAt:t};
   await insert('complaints',c);return json({ok:true,reference:c.id},201);
  }
  if(p[2]==='visit'){
   const b=await body(req),visitor=str(b.visitor,64),path=str(b.path,160);if(!/^[a-zA-Z0-9-]{8,64}$/.test(visitor)||!path)return json({ok:false},400);
   rate('visit:'+v.id+':'+visitor,120,60*60*1000);await insert('visits',{id:randomUUID(),villageId:v.id,visitor,path,createdAt:now()});return json({ok:true});
  }
 }
 const user=await currentUser();
 if(p[0]==='auth'&&p[1]==='me'&&method==='GET')return json({user:user?safeUser(user):null,demoMode});
 if(p[0]==='villages'&&p.length===1){
  superOnly(user);
  if(method==='GET'){
   const villages=await find('villages');const users=await find('users',{role:'village'});
   return json({villages:villages.map(v=>({...v,admin:users.find(u=>u.villageId===v.id)?.username||''})),demoMode});
  }
  if(method==='POST'){const v=await createVillage(await body(req),demoMode);return json({village:v},201);}
 }
 if(p[0]==='village'&&p.length>=2){
  const v=await scopedVillage(user,p[1]);const action=p[2]||'settings';
  if(!user)fail('Sign in required.',401);
  if(action==='settings'){
   if(method==='GET')return json({village:v,demoMode});
   if(method==='PATCH')return json({village:await saveSettings(v,await body(req))});
  }
  if(action==='status'&&method==='PATCH'){
   superOnly(user);const b=await body(req),status=b.status;
   if(status!=='active'&&status!=='suspended')fail('Invalid status.');
   const village=await update('villages',{id:v.id},{status,updatedAt:now()});
   if(status==='suspended'){const users=await find('users',{villageId:v.id});for(const u of users)await revokeUser(u.id);}
   return json({village});
  }
  if(action==='credentials'){
   superOnly(user);const u=await one('users',{villageId:v.id,role:'village'});if(!u)fail('Village admin not found.',404);
   if(method==='GET')return json({user:safeUser(u)});
   if(method==='PATCH'){
    const b=await body(req),username=str(b.username,49).toLowerCase()||u.username,password=str(b.password,129);
    if(!validUsername(username))fail('Invalid username.');
    const collision=await one('users',{username});if(collision&&collision.id!==u.id)fail('Username already exists.',409);
    const patch:Partial<User>={username,updatedAt:now()};
    if(password){validatePassword(password);patch.passwordHash=hashPassword(password);}
    if(typeof b.active==='boolean')patch.active=b.active;
    const saved=await update('users',{id:u.id,villageId:v.id},patch);
    await revokeUser(u.id);return json({user:saved?safeUser(saved):null});
   }
  }
  if(action==='records'&&p[3]){
   const category=p[3];if(!getModule(category))fail('Unknown module.',404);
   if(method==='GET')return json({records:(await find('records',{villageId:v.id,category})).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))});
   if(method==='POST'&&p.length===4){const t=now();const input=recordInput(category,await body(req));await assertScopedMedia(v,[input.imageUrl,input.fileUrl,input.link]);const record=await insert('records',{...input,id:randomUUID(),villageId:v.id,createdAt:t,updatedAt:t});return json({record},201);}
   if(method==='PATCH'&&p[4]){const input=recordInput(category,await body(req));await assertScopedMedia(v,[input.imageUrl,input.fileUrl,input.link]);const record=await update('records',{id:p[4],villageId:v.id,category},{...input,updatedAt:now()});if(!record)fail('Record not found.',404);return json({record});}
   if(method==='DELETE'&&p[4]){const deleted=await remove('records',{id:p[4],villageId:v.id,category});if(!deleted)fail('Record not found.',404);return json({ok:true});}
  }
  if(action==='media'&&method==='POST'){
   const form=await req.formData();return json({url:await mediaUpload(v,form.get('file'),false)},201);
  }
  if(action==='complaints'){
   if(method==='GET')return json({complaints:(await find('complaints',{villageId:v.id})).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))});
   if(method==='PATCH'&&p[3]){
    const b=await body(req);const status=b.status;
    if(status!=='new'&&status!=='in-progress'&&status!=='resolved')fail('Invalid complaint status.');
    const complaint=await update('complaints',{id:p[3],villageId:v.id},{status,response:str(b.response,4000),updatedAt:now()});
    if(!complaint)fail('Complaint not found.',404);return json({complaint});
   }
  }
  if(action==='analytics'&&method==='GET'){
   const requested=Number(req.nextUrl.searchParams.get('days')||7);const days=[7,30,90].includes(requested)?requested:7;
   const since=new Date(Date.now()-days*86400000).toISOString();
   const visits=(await find('visits',{villageId:v.id})).filter(x=>x.createdAt>=since);
   const complaints=await find('complaints',{villageId:v.id});
   const byDay=Array.from({length:days},(_,i)=>{const d=new Date(Date.now()-(days-1-i)*86400000).toISOString().slice(0,10);return {date:d,views:visits.filter(x=>x.createdAt.startsWith(d)).length};});
   if(p[3]==='csv'){
    const csv='Date,Page views\n'+byDay.map(x=>x.date+','+x.views).join('\n');
    return new NextResponse(csv,{headers:{'Content-Type':'text/csv','Content-Disposition':'attachment; filename="analytics.csv"','Cache-Control':'no-store'}});
   }
   return json({pageViews:visits.length,visitors:new Set(visits.map(x=>x.visitor)).size,complaints:complaints.filter(x=>x.status==='new').length,records:(await find('records',{villageId:v.id,published:true})).length,byDay,recentComplaints:complaints.slice(-5).reverse()});
  }
 }
 fail('Route not found.',404);
 }catch(e){if(e instanceof ApiError)return json({error:e.message},e.status);console.error('API request error:',e instanceof Error?e.message:'Unknown');return json({error:'Operation failed. Check server configuration or try again.'},500);}
}
export {METHOD as GET,METHOD as POST,METHOD as PATCH,METHOD as DELETE};
