import Link from 'next/link';
import {Building2} from 'lucide-react';
import LoginForm from '@/components/LoginForm';

export const dynamic='force-dynamic';
export default function Login(){return <main className="login-shell"><div className="login-background"><Link href="/" className="brand"><span className="brand-mark"><Building2/></span>GramSetu</Link><div><h1>GramSetu administration</h1><p>Secure administration for village content, public services and resident enquiries.</p></div><p className="muted">Gram Panchayat digital platform</p></div><div className="login-right"><LoginForm/></div></main>}
