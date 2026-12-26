import {redirect,notFound} from 'next/navigation';
import {currentUser,safeUser} from '@/lib/auth';
import {initialize,getVillage} from '@/lib/service';
import {demoMode} from '@/lib/store';
import {publicBaseDomain} from '@/lib/paths';
import SuperAdmin from '@/components/SuperAdmin';
import VillageAdmin from '@/components/VillageAdmin';
export const dynamic='force-dynamic';
export default async function AdminPage({params}:{params:Promise<{module?:string[]}>}){
 await initialize();const user=await currentUser();if(!user)redirect('/admin/login');if(user.role!=='super')redirect('/');
 const baseDomain=publicBaseDomain();
 const {module}=await params;const parts=module||[];
 if(parts[0]==='villages'&&parts[1]){const v=await getVillage(parts[1],false);if(!v)notFound();return <VillageAdmin village={v} user={safeUser(user)} current={parts[2]||'dashboard'} base={'/admin/villages/'+v.slug} baseDomain={baseDomain} demo={demoMode}/>;}
 if(parts.length&&parts[0]!=='villages')notFound();
 return <SuperAdmin user={safeUser(user)} demo={demoMode} current={parts[0]||'dashboard'} baseDomain={baseDomain}/>;
}
