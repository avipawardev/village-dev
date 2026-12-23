import { NextRequest,NextResponse } from 'next/server';
export function proxy(req:NextRequest){
 const base=(process.env.BASE_DOMAIN||'localhost').toLowerCase().replace(/^\./,'');
 const host=(req.headers.get('host')||'').toLowerCase().replace(/:\d+$/,'');
 const pathname=req.nextUrl.pathname;
 if(!host.endsWith('.'+base)||host===base||host==='www.'+base)return NextResponse.next();
 const slug=host.slice(0,-base.length-1);
 if(!/^[a-z0-9][a-z0-9-]{0,47}$/.test(slug)||pathname.startsWith('/v/'))return NextResponse.next();
 const url=req.nextUrl.clone();url.pathname='/v/'+slug+(pathname==='/'?'':pathname);return NextResponse.rewrite(url);
}
export const config={matcher:['/((?!api/|_next/|favicon.ico|.*\\..*).*)']};
