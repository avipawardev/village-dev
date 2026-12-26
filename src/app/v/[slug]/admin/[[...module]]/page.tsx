import {redirect,notFound} from 'next/navigation';
import {currentUser,safeUser} from '@/lib/auth';
import {initialize,getVillage} from '@/lib/service';
import {demoMode} from '@/lib/store';
import {villageBase,publicBaseDomain} from '@/lib/paths';
import VillageAdmin from '@/components/VillageAdmin';
export const dynamic='force-dynamic';
export default async function VillageAdminPage({params}:{params:Promise<{slug:string;module?:string[]}>}){
 await initialize();const user=await currentUser();
 const {slug,module}=await params;const v=await getVillage(slug,false);if(!v)notFound();
 if(v.status!=='active')notFound();
 if(!user||user.role!=='village'||user.villageId!==v.id)redirect((await villageBase(slug))+'/login');
 const base=(await villageBase(slug))+'/admin';
 return <VillageAdmin village={v} user={safeUser(user)} current={module?.[0]||'dashboard'} base={base} baseDomain={publicBaseDomain()} demo={demoMode}/>;
}
