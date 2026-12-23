'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import "./village.css";
import MaharashtraOfficials from "./MaharashtraOfficials";
import {House,Grid3X3,SquarePen,Map as MapIcon,Megaphone,UserRound,User,ArrowRight,ArrowUpRight,Building2,CalendarDays,ChevronDown,CircleHelp,ClipboardList,FileText,Globe2,Image as ImageIcon,Landmark,MapPin,Menu,Phone,Search,ShieldCheck,Users,Wallet,X,Sun,Mail,ChevronRight,Laptop} from 'lucide-react';
import type {Village,ContentRecord} from '@/lib/types';
import {NAV,PAGES,MODULES,type Module} from '@/lib/catalog';
const urlFor=(base:string,path='')=>(base+(path?'/'+path:''))||'/';
type Lang='mr'|'en';
const tr=(lang:Lang,mr:string,en:string)=>lang==='mr'?mr:en;
const title=(r:ContentRecord,l:Lang)=>(l==='mr'?r.titleMr:r.titleEn)||r.titleEn||r.titleMr;
const desc=(r:ContentRecord,l:Lang)=>(l==='mr'?r.bodyMr:r.bodyEn)||r.bodyEn||r.bodyMr;
const fmt=(v:string)=>v||'—';
function Empty({lang}: {lang:Lang}){return <div className="public-empty"><ClipboardList size={28}/><p>{tr(lang,'सध्या कोणतीही माहिती उपलब्ध नाही.','No information has been published yet.')}</p></div>}
function RecordCard({r,lang}:{r:ContentRecord;lang:Lang}){return <article className="record-card">{r.imageUrl&&<img className="record-image" src={r.imageUrl} alt={title(r,lang)}/>}<div className="record-body">{r.date&&<small className="muted"><CalendarDays size={13}/> {r.date}</small>}<h3>{title(r,lang)}</h3>{r.fields.position&&<span className="muted">{r.fields.position}</span>}<p className="preline">{desc(r,lang)}</p>{r.fileUrl&&<a className="text-link" href={r.fileUrl} target="_blank" rel="noreferrer"><FileText size={15}/> {tr(lang,'दस्तऐवज डाउनलोड','Download document')}</a>}{r.link&&<a className="text-link" href={r.link} target="_blank" rel="noreferrer">{tr(lang,'अधिक माहिती','More information')} <ArrowUpRight size={15}/></a>}</div></article>}
function Records({mod,rows,lang}:{mod:Module;rows:ContentRecord[];lang:Lang}){
 if(!rows.length)return <Empty lang={lang}/>;
 if(mod.kind==='table')return <div className="table-wrap"><table className="data-table"><thead><tr><th>{tr(lang,'अ.क्र.','No.')}</th><th>{tr(lang,'नाव','Name')}</th>{mod.fields?.map(f=><th key={f.key}>{f.key==='responsibility'?tr(lang,'जबाबदारी',f.label):f.label}</th>)}<th>{tr(lang,'माहिती','Details')}</th></tr></thead><tbody>{rows.map((r,i)=><tr key={r.id}><td>{i+1}</td><td><strong>{title(r,lang)}</strong></td>{mod.fields?.map(f=><td key={f.key}>{fmt(r.fields[f.key])}</td>)}<td>{desc(r,lang)} {r.imageUrl&&<a href={r.imageUrl} target="_blank" rel="noreferrer">{tr(lang,'फोटो','Photo')}</a>} {r.fileUrl&&<a href={r.fileUrl} target="_blank" rel="noreferrer">PDF</a>}</td></tr>)}</tbody></table></div>;
 return <div className="record-grid">{rows.map(r=><RecordCard key={r.id} r={r} lang={lang}/>)}</div>
}
function ComplaintForm({v,lang}:{v:Village;lang:Lang}){const [state,setState]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setState('');setError(false);const form=e.currentTarget;try{const r=await fetch('/api/public/'+v.slug+'/complaint',{method:'POST',body:new FormData(form)});const b=await r.json();if(!r.ok)throw new Error(b.error);setState(tr(lang,'तक्रार नोंदवली. संदर्भ क्रमांक: ','Complaint received. Reference: ')+b.reference);form.reset();}catch(e){setError(true);setState(e instanceof Error?e.message:'Unable to submit.');}finally{setBusy(false);}}
 return <form onSubmit={submit} className="public-form"><h2>{tr(lang,'तक्रार किंवा सूचना पाठवा','Send a complaint or suggestion')}</h2>{v.demo&&<p className="demo-bar">{tr(lang,'ही प्रात्यक्षिक वेबसाइट आहे. खाजगी माहिती वापरू नका.','Demo website — do not enter real personal information.')}</p>}<label>{tr(lang,'पूर्ण नाव','Full name')}<input name="name" autoComplete="name" maxLength={120} required /></label><label>{tr(lang,'मोबाईल नंबर','Phone number')}<input name="phone" type="tel" autoComplete="tel" required maxLength={25}/></label><label>{tr(lang,'तुमचा संदेश','Your message')}<textarea name="message" required minLength={5} maxLength={4000} rows={4}/></label><label>{tr(lang,'फोटो (ऐच्छिक)','Photo (optional)')}<input name="attachment" type="file" accept="image/png,image/jpeg,image/webp,image/gif"/></label><p className="muted small">{tr(lang,'तुमची संपर्क माहिती अधिकृत प्रशासकाला तक्रार हाताळण्यासाठी दिसेल.','Your contact information will be visible to authorized administrators handling the complaint.')}</p>{state&&<div role="status" className={error?'error':'success'}>{state}</div>}<button className="button primary" disabled={busy}>{busy?tr(lang,'पाठवत आहे…','Sending…'):tr(lang,'तक्रार पाठवा','Submit complaint')} <ArrowRight size={17}/></button></form>
}
export default function PublicVillage({village:v,records,page,base}:{village:Village;records:ContentRecord[];page:string;base:string}){
 const [lang,setLang]=useState<Lang>('mr'),[menu,setMenu]=useState(false),[query,setQuery]=useState(''),[filter,setFilter]=useState('All');
 useEffect(()=>{const l=localStorage.getItem('gp_language');if(l==='en'||l==='mr')setLang(l);},[]);
 useEffect(()=>{let id=localStorage.getItem('gp_visitor');if(!id){id=crypto.randomUUID();localStorage.setItem('gp_visitor',id);}const key=v.slug+':'+page; if(sessionStorage.getItem('gp_view')===key)return;sessionStorage.setItem('gp_view',key);fetch('/api/public/'+v.slug+'/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitor:id,path:'/'+page})}).catch(()=>{});},[v.slug,page]);
 const name=tr(lang,v.nameMr,v.nameEn),go=(p='')=>urlFor(base,p),all=(category:string)=>records.filter(r=>r.category===category);
 const current=PAGES.find(p=>p.path===page)!;
 const navTitle=(n:{mr:string;en:string})=>tr(lang,n.mr,n.en);
 const switchLang=()=>{const next=lang==='mr'?'en':'mr';setLang(next);localStorage.setItem('gp_language',next);};
 const modules=MODULES.filter(m=>m.pages.includes(page));
 function filtered(m:Module){let rs=all(m.key);if(query)rs=rs.filter(r=>(title(r,lang)+' '+desc(r,lang)).toLowerCase().includes(query.toLowerCase()));if(page==='gallery'&&filter!=='All')rs=rs.filter(r=>(r.fields.mediaType||'Photo')===filter);if(page==='works'&&filter!=='All')rs=rs.filter(r=>r.fields.workStatus===filter);return rs;}
 const isTax=['tax','pay-tax','online-pay-tax'].includes(page);
 const t=(mr:string,en:string)=>tr(lang,mr,en);
 const [index,setIndex]=useState(0);
 const sample=v.demo && v.slug==='khadki' && (!v.heroImage||v.heroImage==='/village-hero.png');
 const photos=[...new Set([...(sample?['/maharashtra/family.webp','/maharashtra/meeting.webp']:[v.heroImage||'/village-hero.png']),...all('gallery').map(r=>r.imageUrl).filter(Boolean)])];
 const photo=photos[index%photos.length];
 const village=t('ग्रामपंचायत','Gram Panchayat');
 const place=[v.taluka&&t('ता. ','Taluka ')+(v.taluka.split(' / ')[lang==='mr'?1:0]||v.taluka),v.district&&t('जि. ','District ')+(v.district.split(' / ')[lang==='mr'?1:0]||v.district)].filter(Boolean).join(', ');
 const intro=t(v.descriptionMr,v.descriptionEn);
 const more=(path:string)=><Link className="gp-more" href={go(path)}>{t('अधिक पहा','View more')} <ArrowRight size={15}/></Link>;
 const pictures=<div className="gp-pics"><img src={photos[0]} alt={name}/>{photos.length>1&&<img src={photos[1]} alt={name}/>}</div>;
 function band(key:string,mr:string,en:string,path?:string){
 const rows=all(key);
 return <section className={'gp-band gp-'+key}><h2>{t(mr,en)}</h2>
 {key==='gallery'&&<p>{t('गावातील निसर्ग, सण आणि कार्यक्रमांची छायाचित्रे','Village life, landscapes and community events')}</p>}
 {key==='officials'&&<MaharashtraOfficials district={v.district} lang={lang}/>}
 {rows.length?<div className="gp-items">{rows.slice(0,path?6:undefined).map(r=><RecordCard key={r.id} r={r} lang={lang}/>)}</div>:key==='officials'?null:<p>{t('सध्या माहिती उपलब्ध नाही.','No information published yet.')}</p>}
 {path&&more(path)}</section>
 }
 const stats=[
 [House,t('मिळकत संख्या','Properties'),v.properties],
 [Grid3X3,t('वॉर्ड संख्या','Wards'),v.wards],
 [Users,t('एकूण मतदार','Total voters'),v.voters],
 [User,t('पुरुष मतदार','Male voters'),v.maleVoters],
 [UserRound,t('स्त्री मतदार','Female voters'),v.femaleVoters]
 ] as const;
 const facts=[[t('स्थापना वर्ष','Established'),v.established],[t('गाव','Village'),name],[t('तालुका','Taluka'),v.taluka],[t('जिल्हा','District'),v.district],[t('लोकसंख्या','Population'),v.population],[t('क्षेत्रफळ','Area'),v.area],[t('मिळकती','Properties'),v.properties]];
 const tax=<Link className="gp-pay" href={go('tax')}><Wallet size={15}/>{t('कर भरणा','Pay tax')}</Link>;
 const subtitle=page==='funds'?t('मंजूर निधी, प्राप्त अनुदान आणि खर्चाचा तपशील','Sanctioned funds, receipts and expenditure'):village+' '+name+' · '+place;
 return <div className="civic gp">
 <header className="civic-header">
 <div className="gp-bar"><Link href={go()}><span className="mh-logos"><img src="/maharashtra/seal.webp" alt="महाराष्ट्र शासन"/><img src={v.logo||'/maharashtra/panchayat.webp'} alt={name}/></span><span>Government of Maharashtra | महाराष्ट्र शासन</span></Link>
 <small className="mh-label">{v.demo?t('प्रात्यक्षिक · अनधिकृत संकेतस्थळ','Demo · Unofficial site'):village+' '+name}</small>
 {v.phone&&<a href={'tel:'+v.phone}><Phone size={16}/>{v.phone}</a>}
 <div><Link href={go('login')} aria-label={t('प्रशासक','Admin')}><ShieldCheck size={18}/></Link><button onClick={switchLang} aria-label={t('English','मराठी')}>{t('Eng','मरा')}</button></div></div>
 <div className="gp-mobile"><Link href={go()}>{name}</Link><button onClick={()=>setMenu(!menu)} aria-label="Toggle navigation" aria-expanded={menu}>{menu?<X/>:<Menu/>}</button></div>
 <nav className={'civic-nav '+(menu?'open':'')}>{NAV.map(n=>'children' in n?<details key={n.en} className="nav-dropdown" name="village-navigation"><summary>{navTitle(n)} <ChevronDown size={14}/></summary><div className="nav-menu">{n.children.map(x=><Link href={go(x.path)} key={x.path}>{navTitle(x)}</Link>)}</div></details>:<Link key={n.en} className={page===n.path?'active':''} href={go(n.path)}>{n.path==="contact"&&<SquarePen size={15}/>}{navTitle(n)}</Link>)}</nav></header>
 {page===''?<main>
 <section className="gp-cover"><img src={photo} alt=""/><div>{tax}
 <strong>{village}</strong><h1>{name}</h1><h3>{place}</h3><p>{intro}</p>
 <div className="mh-stats"><Link href={go('events')}><b>{all('events').length} +</b>{t('एकूण गाव कार्यक्रम','Village events')}</Link><span><b>{fmt(v.population)}</b>{t('गावाची लोकसंख्या','Population')}</span></div>
 <div className="gp-links"><Link href={go('about')}><ArrowRight size={18}/>{t('गावाची ओळख','About us')}</Link><Link href={go('facilities')}><Laptop size={18}/>{t('सोई-सुविधा','Services')}</Link></div>
 </div>
 {photos.length>1&&<div className="gp-dots">{photos.map((src,i)=><button key={src} aria-label={t('छायाचित्र ','Photo ')+(i+1)} aria-pressed={photo===src} onClick={()=>setIndex(i)}/>)}</div>}
 </section>
 <div className="gp-thought"><b><Megaphone size={20}/>{t('आजचा सुविचार','Daily thought')}</b><div><span>🌸 {t(v.quoteMr,v.quoteEn)}</span></div></div>
 {band('officials','माननीय मंत्री व पदाधिकारी','Ministers and officials')}
 {band('members','ग्रामपंचायतीचे माननीय सदस्य','Panchayat members','administration')}
 <section className="gp-intro"><div><small>{t('आमच्याबद्दल जाणून घ्या','About our village')}</small><h2>{village} {name}</h2><p>{intro}</p>{more('about')}</div>{pictures}</section>
 <section className="gp-counts"><div>{stats.map(([Icon,label,value])=><div key={label}><Icon/><strong>{fmt(value)}</strong>{label}</div>)}</div></section>
 {band('highlights','विशेष आकर्षणे','Village highlights')}
 {band('events','गावातील कार्यक्रम व उपक्रम','Community events and initiatives','events')}
 {band('notices','ग्रामपंचायतीच्या सूचना','Panchayat notices','notices')}
 {band('gallery','फोटो गॅलरी','Photo gallery','gallery')}
 <section className="gp-call"><img src={photos[0]} alt=""/><h2>{t('आपल्या गावाच्या विकासासाठी आपल्या सूचना कळवा','Share your ideas for our village')}</h2><Link href={go('contact')}><Phone size={18}/>{t('संपर्क करा','Contact us')}</Link></section>
 </main>:
 <>{page!=='about'&&<section className="page-heading"><Landmark/><h1>{navTitle(current)}</h1><p>{subtitle}</p></section>}<main className="public-container content-page">
 {page==='about'&&<>
 <section className="gp-intro"><div><h1>{t('आमच्या बाबत','About us')}</h1><p className="preline">{intro}</p></div>{pictures}</section>
 <div className="gp-facts"><MapIcon/><dl>{facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||'—'}</dd></div>)}</dl></div>
 <section className="gp-intro"><div><h2>{t('स्थान आणि दळणवळण','Location and transport')}</h2><p>{v.address||place}</p>
 {[[t('जवळचे रेल्वे स्थानक','Nearest station'),v.station],[t('जवळचे विमानतळ','Nearest airport'),v.airport],[t('जवळचे शहर','Nearest town'),v.town]].map(([label,value])=><p key={label}><b>{label}</b> · {value||'—'}</p>)}</div><img src={photos[2]||photos[0]} alt={name}/></section></>}
 {(page==='contact'||page==='grievance')&&<div className="contact-grid"><div className="contact-card"><h2>{tr(lang,'संपर्क माहिती','Contact information')}</h2><p><MapPin size={18}/>{v.address||name+' · '+v.taluka+' · '+v.district}</p><p><Phone size={18}/>{v.phone||tr(lang,'फोन नोंदवलेला नाही','Phone not configured')}</p><p><Mail size={18}/>{v.email||tr(lang,'ईमेल नोंदवलेला नाही','Email not configured')}</p><p>{v.officeHours}</p></div><ComplaintForm v={v} lang={lang}/></div>}
 {page==='facilities'&&<div className="service-grid">{[{path:'pay-tax',mr:'कर भरणा',en:'Tax & bills',icon:Wallet},{path:'declarations',mr:'स्वयंघोषणापत्रे',en:'Self-declarations',icon:FileText},{path:'weather',mr:'हवामान',en:'Weather',icon:Sun},{path:'links',mr:'जनसुविधा लिंक्स',en:'Useful links',icon:Globe2}].map(({icon:Icon,...x})=><Link href={go(x.path)} className="service-card" key={x.path}><Icon size={28}/><h3>{navTitle(x)}</h3><ArrowRight size={18}/></Link>)}</div>}
 {isTax&&<div className="tax-card"><Wallet size={38}/><h2>{tr(lang,'घरपट्टी / पाणीपट्टी','Property tax / water bills')}</h2>{v.demo?<p className="demo-bar">{tr(lang,'प्रात्यक्षिक मोडमध्ये वास्तविक देयके स्वीकारली जात नाहीत.','Real payments are not accepted on this demo.')}</p>:<>{v.qrImage&&<img className="qr" src={v.qrImage} alt="Configured payment QR"/>}{v.paymentUrl?<a className="button primary" href={v.paymentUrl} target="_blank" rel="noreferrer">{tr(lang,'अधिकृत पोर्टलवर भरणा करा','Pay on configured official portal')} <ArrowUpRight size={17}/></a>:<p>{tr(lang,'कर भरणा सेवा अद्याप जोडलेली नाही.','Payment integration has not been configured.')}</p>}</>}{page==='tax'&&<Link className="text-link" href={go('pay-tax')}>{tr(lang,'कर व बिले','Tax & bills')} <ArrowRight size={14}/></Link>}{page==='pay-tax'&&<Link className="text-link" href={go('online-pay-tax')}>{tr(lang,'ऑनलाइन कर भरणा','Online tax payment')} <ArrowRight size={14}/></Link>}</div>}
 {page==='weather'&&<div className="tax-card"><Sun size={43}/><h2>{name} — {tr(lang,'हवामान','Weather')}</h2><p>{v.weatherUrl?tr(lang,'स्थानिक हवामान माहिती पाहा.','View local weather information.'):tr(lang,'हवामान सेवा जोडलेली नाही.','Weather service has not been configured.')}</p>{v.weatherUrl&&<a className="button primary" href={v.weatherUrl} target="_blank" rel="noreferrer">{tr(lang,'हवामान पहा','View weather')}</a>}</div>}
 {page==='charter'&&<Link className="button secondary" href={go('grievance')}>{tr(lang,'तक्रार निवारण','Grievance desk')} <ArrowRight size={16}/></Link>}
 {page==='notices'&&<div className="search-field"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr(lang,'सूचना शोधा…','Search notices…')}/></div>}
 {(page==='gallery'||page==='works')&&<div className="filter-tabs">{(page==='gallery'?['All','Photo','Video']:['All','Planned','In progress','Completed']).map(f=><button key={f} className={f===filter?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>}
 {modules.map(m=><section className="public-section" key={m.key}>{modules.length>1&&<h2>{navTitle({mr:m.mr,en:m.name})}</h2>}<Records mod={m} rows={filtered(m)} lang={lang}/></section>)}
 </main></>}
 <footer className="civic-footer"><div><div className="village-brand"><Landmark size={29}/><strong>{tr(lang,'ग्रामपंचायत','Gram Panchayat')} {name}</strong></div><p>{v.taluka} · {v.district}</p></div><div><Link href={go('contact')}>{tr(lang,'संपर्क','Contact')}</Link><Link href={go('facilities')}>{tr(lang,'सेवा','Services')}</Link><Link href={go('login')}>{tr(lang,'प्रशासक लॉगिन','Admin login')}</Link></div><small>{v.demo?'GramSetu demonstration · illustrative imagery':'GramSetu village information platform'}</small></footer></div>
}
