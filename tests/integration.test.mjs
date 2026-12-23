// Run against a LOCAL TEST instance: npm run dev -- --port 3100
// Use an isolated GP_DEMO_FILE. The tests create synthetic villages and records.
import test from 'node:test';
import assert from 'node:assert/strict';
const origin=process.env.TEST_ORIGIN||'http://127.0.0.1:3100';
async function call(path,{method='GET',data,cookie,headers={}}={}){
 const h={...headers};if(cookie)h.cookie=cookie;
 if(data!==undefined&&!(data instanceof FormData))h['content-type']='application/json';
 const res=await fetch(origin+path,{method,headers:h,body:data instanceof FormData?data:data===undefined?undefined:JSON.stringify(data),redirect:'manual'});
 const type=res.headers.get('content-type')||'';
 return {res,status:res.status,body:type.includes('application/json')?await res.json():await res.text()};
}
async function signIn(username,password,slug=undefined){const r=await call('/api/auth/login',{method:'POST',data:{username,password,slug}});assert.equal(r.status,200,JSON.stringify(r.body));return r.res.headers.get('set-cookie').split(';')[0];}
const pages=['','about','administration','history','awards','funds','beneficiaries','charter','schemes','upcoming-schemes','events','gallery','notices','panchayat-raj','vasundhara','swachh-bharat','water','waste','accounts','works','rti','tax','facilities','contact','grievance','pay-tax','online-pay-tax','declarations','weather','links'];
test('Tenant creation, public routes, role checks, records, media, complaints, credential reset and suspension',async()=>{
 const root=await call('/');assert.equal(root.status,200);assert.match(root.body,/Khadki/);
 const denied=await call('/api/villages');assert.equal(denied.status,401);
 const superCookie=await signIn('superadmin','DemoSuper@2026');
 const existing=await call('/api/villages',{cookie:superCookie});assert.equal(existing.status,200);assert(existing.body.villages.some(v=>v.slug==='khadki'));
 for(const p of pages){const r=await call('/v/khadki'+(p?'/'+p:''));assert.equal(r.status,200,'Route '+p);}
 const slug='test-'+Date.now();
 let r=await call('/api/villages',{method:'POST',cookie:superCookie,data:{slug,nameEn:'Test Village',nameMr:'चाचणी गाव',district:'Test',taluka:'Test',username:slug+'_admin',password:'TestVillage@1234'}});
 assert.equal(r.status,201,JSON.stringify(r.body));
 const login=await call('/v/'+slug+'/login');
 assert.equal(login.status,200);
 assert.match(login.body,/Test Village Admin Login/);
 assert.doesNotMatch(login.body,/DemoSuper|DemoVillage|superadmin|Super admin/i);
 for(const [username,password] of [['superadmin','DemoSuper@2026'],['khadki_admin','DemoVillage@2026']]){
   const denied=await call('/api/auth/login',{method:'POST',data:{username,password,slug}});
   assert.equal(denied.status,401);
   assert.equal(denied.res.headers.get('set-cookie'),null);
 }
 const adminCookie=await signIn(slug+'_admin','TestVillage@1234',slug);
 assert.equal((await call('/api/villages',{cookie:adminCookie})).status,403);
 assert.equal((await call('/api/village/khadki/settings',{cookie:adminCookie})).status,403);
 assert.equal((await call('/api/village/khadki/records/notices',{cookie:adminCookie})).status,403);
 assert.equal((await call('/api/village/'+slug+'/credentials',{cookie:adminCookie})).status,403);
 const {MODULES}=await import('../src/lib/catalog.ts');
 assert.equal(MODULES.length,28);
 for(const {key} of MODULES){
  assert.equal((await call('/api/village/'+slug+'/records/'+key,{cookie:adminCookie})).status,200,key);
 }
 const draft={titleEn:'Tenant isolation test',titleMr:'चाचणी सूचना',bodyEn:'Synthetic test record',published:true,fields:{}};
 r=await call('/api/village/'+slug+'/records/notices',{method:'POST',cookie:adminCookie,data:draft});assert.equal(r.status,201,JSON.stringify(r.body));const recordId=r.body.record.id;
 assert.match((await call('/v/'+slug+'/notices')).body,/Tenant isolation test/);
 assert.doesNotMatch((await call('/v/khadki/notices')).body,/Tenant isolation test/);
 const khadkiCookie=await signIn('khadki_admin','DemoVillage@2026','khadki');
 assert.equal((await call('/api/village/khadki/records/notices/'+recordId,{method:'PATCH',cookie:khadkiCookie,data:draft})).status,404);
 const draft2={...draft,titleEn:'Unpublished private test',published:false};
 r=await call('/api/village/'+slug+'/records/notices',{method:'POST',cookie:adminCookie,data:draft2});assert.equal(r.status,201);
 assert.doesNotMatch((await call('/v/'+slug+'/notices')).body,/Unpublished private test/);
 const settings=await call('/api/village/'+slug+'/settings',{method:'PATCH',cookie:adminCookie,data:{population:'123',station:'Test station',descriptionEn:'Synthetic village'}});
 assert.equal(settings.status,200);assert.equal(settings.body.village.population,'123');
 assert.equal(settings.body.village.station,'Test station');
 assert.match((await call('/v/'+slug+'/about')).body,/Test station/);
 assert.doesNotMatch((await call('/v/khadki/about')).body,/Test station/);
 const upload=new FormData();upload.set('file',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+Vr5EAAAAASUVORK5CYII=','base64')],{type:'image/png'}),'test.png');
 r=await call('/api/village/'+slug+'/media',{method:'POST',cookie:adminCookie,data:upload});assert.equal(r.status,201,JSON.stringify(r.body));
 assert.equal((await fetch(origin+r.body.url)).status,200);
 assert.equal((await call('/api/village/khadki/settings',{method:'PATCH',cookie:khadkiCookie,data:{heroImage:r.body.url}})).status,403);
 const pdf=new FormData();
 const bytes='%PDF-1.4\n%%EOF';
 pdf.set('file',new Blob([bytes],{type:'application/pdf'}),'test.pdf');
 const document=await call('/api/village/'+slug+'/media',{method:'POST',cookie:adminCookie,data:pdf});
 assert.equal(document.status,201);
 const download=await fetch(origin+document.body.url);
 assert.equal(download.headers.get('content-type'),'application/pdf');
 assert.equal(await download.text(),bytes);
 const complaint=new FormData();complaint.set('name','Synthetic resident');complaint.set('phone','9999999999');complaint.set('message','Synthetic integration test complaint');complaint.set('attachment',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+Vr5EAAAAASUVORK5CYII=','base64')],{type:'image/png'}),'private.png');
 r=await call('/api/public/'+slug+'/complaint',{method:'POST',data:complaint});assert.equal(r.status,201,JSON.stringify(r.body));
 r=await call('/api/village/'+slug+'/complaints',{cookie:adminCookie});assert.equal(r.status,200);assert.equal(r.body.complaints.length,1);
 const privateUrl=r.body.complaints[0].attachment;
 assert.equal((await fetch(origin+privateUrl)).status,404);
 assert.equal((await fetch(origin+privateUrl,{headers:{cookie:khadkiCookie}})).status,404);
 assert.equal((await fetch(origin+privateUrl,{headers:{cookie:adminCookie}})).status,200);
 assert.equal((await call('/api/village/'+slug+'/complaints/'+r.body.complaints[0].id,{method:'PATCH',cookie:adminCookie,data:{status:'resolved',response:'Test resolution'}})).status,200);
 assert.equal((await call('/api/village/'+slug+'/analytics',{cookie:adminCookie})).status,200);
 assert.equal((await call('/api/village/'+slug+'/credentials',{method:'PATCH',cookie:superCookie,data:{username:slug+'_new',password:'NewPassword@1234'}})).status,200);
 assert.equal((await call('/api/village/'+slug+'/settings',{cookie:adminCookie})).status,401);
 const newCookie=await signIn(slug+'_new','NewPassword@1234',slug);
 assert.equal((await call('/api/village/'+slug+'/settings',{cookie:newCookie})).status,200);
 assert.equal((await call('/api/village/'+slug+'/status',{method:'PATCH',cookie:superCookie,data:{status:'suspended'}})).status,200);
 assert.equal((await call('/v/'+slug)).status,404);
 assert.equal((await call('/api/village/'+slug+'/settings',{cookie:newCookie})).status,401);
 console.log('Verified all '+pages.length+' public routes and tenant isolation.');
});
