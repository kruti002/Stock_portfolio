'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Briefcase, 
  History, 
  LineChart, 
  Download, 
  Settings,
  Wallet,
  Eye
} from 'lucide-react';
import styles from './Sidebar.module.css';

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { name: 'Portfolio', icon: Briefcase, href: '/portfolio' },
  { name: 'Watchlist', icon: Eye, href: '/watchlist' },
  { name: 'Transactions', icon: History, href: '/transactions' },
  { name: 'Analysis', icon: LineChart, href: '/analysis' },
  { name: 'Imports', icon: Download, href: '/imports' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Wallet className="text-accent-primary" size={32} />
        <span className="gradient-text">QuantTrack</span>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div className={`${styles.navItem} ${isActive ? styles.active : ''}`}>
                <item.icon size={20} />
                <span>{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.navItem}>
          <Settings size={20} />
          <span>Settings</span>
        </div>
      </div>
    </aside>
  );
}
