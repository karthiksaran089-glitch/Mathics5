'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy, BookOpen, BarChart3, User } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';



const mobileNavItems = [
  { key: 'mob-ranked', href: '/ranked-mode-screen', icon: Trophy, label: 'Ranked' },
  { key: 'mob-practice', href: '/practice', icon: BookOpen, label: 'Practice' },
  { key: 'mob-analytics', href: '/analytics', icon: BarChart3, label: 'Analytics' },
  { key: 'mob-profile', href: '/profile', icon: User, label: 'Profile' },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-card border-t border-border md:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {mobileNavItems?.map((item) => {
          const Icon = item?.icon;
          const isActive =
            pathname === item?.href ||
            (item?.href === '/ranked-mode-screen' && pathname === '/') ||
            pathname?.startsWith(item?.href);
          return (
            <Link
              key={item?.key}
              href={item?.href}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-2 transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
              <span className={`text-[10px] font-semibold ${isActive ? 'text-primary' : ''}`}>
                {item?.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
