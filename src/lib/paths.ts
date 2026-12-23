import {headers} from 'next/headers';
export async function villageBase(slug:string){
 const host=(await headers()).get('host')?.toLowerCase().replace(/:\d+$/,'')||'';
 const base=(process.env.BASE_DOMAIN||'localhost').toLowerCase();
 return host===slug+'.'+base?'':'/v/'+slug;
}
export function urlFor(base:string,path=''){return (base+(path?'/'+path:''))||'/';}
