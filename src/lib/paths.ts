import {headers} from 'next/headers';
export function publicBaseDomain(){
 const base=(process.env.BASE_DOMAIN||'').toLowerCase().trim().replace(/^\./,'');
 return base&&base!=='localhost'?base:'';
}
export function villagePublicUrl(slug:string,path=''){
 const base=publicBaseDomain();
 const suffix=path?'/'+path.replace(/^\/+/,''):'';
 return base?'https://'+slug+'.'+base+suffix:'/v/'+slug+suffix;
}
export async function villageBase(slug:string){
 const host=(await headers()).get('host')?.toLowerCase().replace(/:\d+$/,'')||'';
 const base=(process.env.BASE_DOMAIN||'localhost').toLowerCase().replace(/^\./,'');
 return host===slug+'.'+base?'':'/v/'+slug;
}
export function urlFor(base:string,path=''){return (base+(path?'/'+path:''))||'/';}
