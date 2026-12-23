import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Landmark} from 'lucide-react';
import LoginForm from '@/components/LoginForm';
import {getVillage} from '@/lib/service';
import {villageBase} from '@/lib/paths';

export default async function VillageLogin({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  const village=await getVillage(slug);
  if(!village) notFound();
  const home=(await villageBase(slug))||'/';
  const {nameMr,nameEn,taluka,district,logo,heroImage}=village;
  return <main className="login-shell village-login">
    <div className="login-background">
      {heroImage && <img className="login-landscape" src={heroImage} alt=""/>}
      <Link href={home} className="brand">
        {logo?<img src={logo} width="42" height="42" alt=""/>:<Landmark/>}
        ग्रामपंचायत {nameMr}
      </Link>
      <div>
        <h1>{nameEn} Gram Panchayat</h1>
        <p>{[taluka,district].filter(Boolean).join(' · ')}</p>
      </div>
      <p>ग्रामपंचायत प्रशासक प्रवेश</p>
    </div>
    <div className="login-right">
      <LoginForm village={{slug,nameEn,home}}/>
    </div>
  </main>;
}
