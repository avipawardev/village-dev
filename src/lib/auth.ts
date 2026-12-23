import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { find,one,insert,remove } from './store';
import type { User } from './types';
export const COOKIE='gp_session';
export const SESSION_SECONDS=60*60*24*7;
export function hashPassword(password:string){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex');}
export function verifyPassword(password:string,hash:string){try{const [salt,key]=hash.split(':');const expected=Buffer.from(key,'hex');return expected.length===64&&timingSafeEqual(expected,scryptSync(password,salt,64));}catch{return false;}}
const digest=(token:string)=>createHash('sha256').update(token).digest('hex');
export async function loginToken(user:User){const token=randomBytes(32).toString('hex');const now=new Date();await insert('sessions',{id:digest(token),userId:user.id,createdAt:now.toISOString(),expiresAt:new Date(now.getTime()+SESSION_SECONDS*1000).toISOString()});return token;}
export async function currentUser():Promise<User|null>{
 const token=(await cookies()).get(COOKIE)?.value;if(!token)return null;
 const sess=await one('sessions',{id:digest(token)});if(!sess||new Date(sess.expiresAt)<=new Date())return null;
 const user=await one('users',{id:sess.userId,active:true});return user||null;
}
export async function logoutToken(){const token=(await cookies()).get(COOKIE)?.value;if(token)await remove('sessions',{id:digest(token)});}
export async function revokeUser(id:string){await remove('sessions',{userId:id});}
export function safeUser(u:User){const {passwordHash:_,...rest}=u;return rest;}
export const cookieOptions={httpOnly:true,sameSite:'lax' as const,path:'/',secure:process.env.SECURE_COOKIES==='true',maxAge:SESSION_SECONDS};
