"use client";
import { usePathname, useRouter } from 'next/navigation';
import React from 'react';
import Image from 'next/image';
import { UserButton } from '@clerk/nextjs';

function Header() {
    const path = usePathname();
    const router = useRouter();

    function getRoutLink(destPath) {
       router.push(destPath);
    }

  return (
    <div className='flex p-4 items-center justify-between bg-slate-900 border-b border-slate-800 shadow-sm'>
        <div className="cursor-pointer" onClick={() => getRoutLink('/dashboard')}>
            <Image src={'/logo.svg'} width={180} height={42} alt='logo' style={{ width: '180px', height: '42px' }} priority />
        </div>
      <ul className='hidden md:flex gap-6 text-sm text-slate-200 font-medium'>
        <li onClick={() => getRoutLink('/dashboard')} className={`hover:text-primary transition-all cursor-pointer ${path == '/dashboard' && 'text-primary font-bold'}`}>Dashboard</li>
        <li onClick={() => getRoutLink('/dashboard/resume')} className={`hover:text-primary transition-all cursor-pointer ${path == '/dashboard/resume' && 'text-primary font-bold'}`}>Resume Analyzer</li>
        <li onClick={() => getRoutLink('/dashboard/analytics')} className={`hover:text-primary transition-all cursor-pointer ${path == '/dashboard/analytics' && 'text-primary font-bold'}`}>Analytics</li>
        <li onClick={() => getRoutLink('/dashboard/leaderboard')} className={`hover:text-primary transition-all cursor-pointer ${path == '/dashboard/leaderboard' && 'text-primary font-bold'}`}>Leaderboard</li>
        <li onClick={() => getRoutLink('/dashboard/profile')} className={`hover:text-primary transition-all cursor-pointer ${path == '/dashboard/profile' && 'text-primary font-bold'}`}>Profile</li>
      </ul>
      <UserButton afterSignOutUrl="/" />
    </div>
  );
}

export default Header;