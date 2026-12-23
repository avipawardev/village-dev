'use client';
import {useState} from 'react';
import Link from 'next/link';
import {Building2,ChevronDown,ExternalLink,LogOut,Menu,X,PanelLeftClose,Save,Upload} from 'lucide-react';
import type {User} from '@/lib/types';
export type PublicUser=Omit<User,'passwordHash'>;
export async function api<T=any>(path:string,method='GET',body?:unknown):Promise<T>{
 const init:RequestInit={method,cache:'no-store'};
 if(body instanceof FormData)init.body=body;
 else if(body!==undefined){init.headers={'Content-Type':'application/json'};init.body=JSON.stringify(body);}
 const res=await fetch('/api/'+path,init);let payload:any;try{payload=await res.json();}catch{throw new Error('Server returned an invalid response.');}
 if(!res.ok)throw new Error(payload.error||'Request failed.');return payload as T;
}
export function Flash({notice}:{notice:{text:string;error?:boolean}|null}){return notice?<div className={notice.error?'error':'success'} role="status">{notice.text}</div>:null}
export function AdminShell({user,title,subtitle,links,children,publicUrl,demo}:{user:PublicUser;title:string;subtitle:string;links:{label:string;href:string;icon:React.ReactNode;active?:boolean}[];children:React.ReactNode;publicUrl?:string;demo:boolean}){
 const [open,setOpen]=useState(false);
 async function logout(){await api('auth/logout','POST');window.location.replace(user.role==='village'&&publicUrl?(publicUrl==='/'?'':publicUrl)+'/login':'/');}
 return <div className="admin-shell"><aside className={'admin-sidebar '+(open?'open':'')}><Link href={user.role==='super'?'/admin':'#'} className="admin-brand"><span className="brand-mark"><Building2 size={21}/></span><div>GramSetu<small>{user.role==='super'?'PLATFORM ADMIN':'VILLAGE ADMIN'}</small></div></Link><div className="admin-nav-caption">WORKSPACE</div><nav>{links.map(l=><Link key={l.href} href={l.href} className={l.active?'active':''} onClick={()=>setOpen(false)}>{l.icon}<span>{l.label}</span></Link>)}</nav><div className="sidebar-bottom"><small>{demo?'LOCAL DEMO MODE':'ADMINISTRATION'}</small><button onClick={logout} className="logout"><LogOut size={17}/> Sign out</button></div></aside>{open&&<button className="sidebar-overlay" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}
 <div className="admin-main"><header className="admin-top"><button className="menu-button" onClick={()=>setOpen(!open)} aria-label="Toggle sidebar">{open?<X/>:<Menu/>}</button><div className="admin-top-title">{title}</div><div className="admin-top-right">{publicUrl&&<Link href={publicUrl} className="button secondary" target="_blank">View website <ExternalLink size={15}/></Link>}<div className="avatar">{user.username.slice(0,2).toUpperCase()}</div><div className="user-name">{user.username}<small>{user.role==='super'?'Super admin':'Village admin'}</small></div></div></header><main className="admin-content"><div className="admin-page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{demo&&<span className="status-pill demo">Demo data</span>}</div>{children}</main></div></div>
}
export function Modal({title,children,onClose}:{title:string;children:React.ReactNode;onClose:()=>void}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><section className="modal" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button className="icon-btn" aria-label="Close" onClick={onClose}><X/></button></header><div className="modal-body">{children}</div></section></div>}
export function UploadField({slug,value,onChange,label,accept='image/png,image/jpeg,image/webp,image/gif,application/pdf'}:{slug:string;value:string;onChange:(s:string)=>void;label:string;accept?:string}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function upload(file:File){setBusy(true);setError('');try{const form=new FormData();form.set('file',file);const res=await api<{url:string}>('village/'+slug+'/media','POST',form);onChange(res.url);}catch(e){setError(e instanceof Error?e.message:'Upload failed.');}finally{setBusy(false);}}
 return <div className="field"><label>{label}<input value={value} onChange={e=>onChange(e.target.value)} placeholder="Upload or paste an HTTPS URL"/></label><div className="upload-row"><label className="button secondary upload-label"><Upload size={15}/>{busy?'Uploading…':'Upload file'}<input type="file" accept={accept} disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)void upload(f);e.currentTarget.value='';}}/></label>{value&&<a href={value} target="_blank" rel="noreferrer" className="text-link">Preview <ExternalLink size={14}/></a>}<span className="muted small">Max 5 MB</span></div>{error&&<small className="error">{error}</small>}</div>
}
