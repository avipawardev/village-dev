import { NextRequest,NextResponse } from 'next/server';
export function proxy(req:NextRequest){
 const base=(process.env.BASE_DOMAIN||'localhost').toLowerCase().replace(/^\./,'');
 const host=(req.headers.get('host')||'').toLowerCase().replace(/:\d+$/,'');
 const pathname=req.nextUrl.pathname;
 if(base&&base!=='localhost'&&(host===base||host==='www.'+base)&&(req.method==='GET'||req.method==='HEAD')){
  const match=pathname.match(/^\/v\/([a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?)(\/.*)?$/);
  if(match){
   const target=new URL('https://'+match[1]+'.'+base+(match[2]||'/'));
   target.search=req.nextUrl.search;
   return NextResponse.redirect(target,308);
  }
 }
 if(!host.endsWith('.'+base)||host===base||host==='www.'+base)return NextResponse.next();
 const slug=host.slice(0,-base.length-1);
 if(!/^[a-z0-9][a-z0-9-]{0,47}$/.test(slug)||pathname.startsWith('/v/'))return NextResponse.next();
 const url=req.nextUrl.clone();url.pathname='/v/'+slug+(pathname==='/'?'':pathname);return NextResponse.rewrite(url);
}
export const config={matcher:['/((?!api/|_next/|favicon.ico|.*\\..*).*)']};
