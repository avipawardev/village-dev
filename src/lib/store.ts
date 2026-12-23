import { MongoClient, type Db } from 'mongodb';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Tables,Table } from './types';
import { randomUUID } from 'node:crypto';
export const demoMode=!process.env.MONGODB_URI;
const names:Table[]=['villages','users','sessions','records','complaints','media','visits'];
type FileData={ [K in Table]:Tables[K][] };
const globalStore=globalThis as typeof globalThis & {gpMongo?:Promise<Db>;gpQueue?:Promise<unknown>};
const file=path.resolve(/*turbopackIgnore: true*/ process.env.GP_DEMO_FILE || 'data/demo.json');
const empty=()=>Object.fromEntries(names.map(k=>[k,[]])) as unknown as FileData;
async function readFile():Promise<FileData>{try{return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ file,'utf8'));}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return empty();throw e;}}
async function locked<T>(op:(data:FileData)=>Promise<T>|T):Promise<T>{
 const task=(globalStore.gpQueue||Promise.resolve()).catch(()=>{}).then(async()=>{
  const data=await readFile();const result=await op(data);
  await fs.mkdir(path.dirname(file),{recursive:true});
  const temp=file+'.'+randomUUID()+'.tmp';
  await fs.writeFile(temp,JSON.stringify(data,null,2),{mode:0o600});await fs.rename(temp,file);
  return result;
 });globalStore.gpQueue=task;return task;
}
function matches<T>(x:T,q:Partial<T>){return Object.entries(q).every(([k,v])=>(x as Record<string,unknown>)[k]===v);}
async function db():Promise<Db>{
 if(!process.env.MONGODB_URI)throw new Error('MongoDB URI missing.');
 if(!globalStore.gpMongo)globalStore.gpMongo=(async()=>{
   const client=new MongoClient(process.env.MONGODB_URI!,{serverSelectionTimeoutMS:8000});await client.connect();
   const database=client.db(process.env.MONGODB_DB||'grampanchayat');
   await Promise.all(names.map(n=>database.collection(n).createIndex({id:1},{unique:true})));
   await database.collection('villages').createIndex({slug:1},{unique:true});
   await database.collection('users').createIndex({username:1},{unique:true});
   await database.collection('records').createIndex({villageId:1,category:1,published:1});
   await database.collection('visits').createIndex({villageId:1,createdAt:-1});
   await database.collection('sessions').createIndex({userId:1});
   return database;
 })().catch(e=>{globalStore.gpMongo=undefined;throw e;});
 return globalStore.gpMongo;
}
export async function find<K extends Table>(table:K,q:Partial<Tables[K]>={},limit=10000):Promise<Tables[K][]>{
 if(demoMode)return (await readFile())[table].filter(x=>matches(x,q)).slice(0,limit);
 return (await (await db()).collection(table).find(q as object,{projection:{_id:0}}).limit(limit).toArray()) as unknown as Tables[K][];
}
export async function one<K extends Table>(table:K,q:Partial<Tables[K]>):Promise<Tables[K]|null>{return (await find(table,q,1))[0]||null;}
export async function insert<K extends Table>(table:K,doc:Tables[K]):Promise<Tables[K]>{
 if(demoMode)return locked(data=>{
 const list=data[table] as Tables[K][];
 if(list.some(x=>x.id===doc.id || (table==='villages'&&(x as Tables['villages']).slug===(doc as Tables['villages']).slug) || (table==='users'&&(x as Tables['users']).username===(doc as Tables['users']).username)))throw new Error('Record already exists.');
 list.push(doc);return doc;
 });
 await (await db()).collection(table).insertOne(doc as unknown as Record<string,unknown>);return doc;
}
export async function update<K extends Table>(table:K,q:Partial<Tables[K]>,patch:Partial<Tables[K]>):Promise<Tables[K]|null>{
 if(demoMode)return locked(data=>{const list=data[table] as Tables[K][];const i=list.findIndex(x=>matches(x,q));if(i<0)return null;
 const merged={...list[i],...patch};if(table==='users'&&list.some((x,j)=>j!==i&&(x as Tables['users']).username===(merged as Tables['users']).username))throw new Error('Username already exists.');
 list[i]=merged;return merged;});
 return await (await db()).collection(table).findOneAndUpdate(q as object,{$set:patch as object},{returnDocument:'after',projection:{_id:0}}) as unknown as Tables[K]|null;
}
export async function remove<K extends Table>(table:K,q:Partial<Tables[K]>):Promise<number>{
 if(demoMode)return locked(data=>{const list=data[table] as Tables[K][];const before=list.length;const keep=list.filter(x=>!matches(x,q));list.splice(0,list.length,...keep);return before-keep.length;});
 return (await (await db()).collection(table).deleteMany(q as object)).deletedCount;
}
