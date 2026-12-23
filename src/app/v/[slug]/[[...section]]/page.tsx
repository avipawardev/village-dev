import {notFound} from 'next/navigation';
import {getVillage,publicRecords} from '@/lib/service';
import {PAGES} from '@/lib/catalog';
import {villageBase} from '@/lib/paths';
import PublicVillage from '@/components/PublicVillage';
export const dynamic='force-dynamic';
export default async function VillagePage({params}:{params:Promise<{slug:string;section?:string[]}>}){
 const {slug,section}=await params;const page=section?.join('/')||'';
 if(!PAGES.some(p=>p.path===page))notFound();
 const village=await getVillage(slug);if(!village)notFound();
 const records=await publicRecords(village);
 return <PublicVillage village={village} records={records} page={page} base={await villageBase(slug)}/>;
}
