'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import Badge from '@/components/ui/Badge';
import {
  Trophy,
  BookOpen,
  BarChart3,
  User,
  HelpCircle,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Flame,
  Star,
  LogOut,
} from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  theme: 'dark' | 'light';
  onThemeToggle: () => void;
}

const navItems = [
  {
    key: 'nav-ranked',
    href: '/ranked-mode-screen',
    icon: Trophy,
    label: 'Ranked Mode',
    badge: null,
    badgeVariant: null as 'warning' | 'danger' | null,
    description: 'Compete for LP',
  },
  {
    key: 'nav-practice',
    href: '/practice',
    icon: BookOpen,
    label: 'Practice Mode',
    badge: null,
    badgeVariant: null as 'warning' | 'danger' | null,
    description: 'Structured study',
  },
  {
    key: 'nav-analytics',
    href: '/analytics',
    icon: BarChart3,
    label: 'Analytics',
    badge: null,
    badgeVariant: null as 'warning' | 'danger' | null,
    description: 'Performance insights',
  },
];

const bottomItems = [
  { key: 'nav-profile', href: '/profile', icon: User, label: 'Profile' },
  { key: 'nav-help', href: '/help', icon: HelpCircle, label: 'Help Center' },
];

export default function AppSidebar({ collapsed, onToggle, theme, onThemeToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`flex flex-col h-screen bg-card border-r border-border transition-all duration-300 ease-in-out relative z-20 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors z-30"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Logo */}
      <div className={`flex items-center gap-2.5 px-4 py-5 border-b border-border ${collapsed ? 'justify-center' : ''}`}>
        <AppLogo size={32} />
        {!collapsed && (
          <span className="font-extrabold text-lg tracking-tight text-gradient-primary">
            GateMathics
          </span>
        )}
      </div>

      {/* User Profile Section */}
      <div className={`px-3 py-4 border-b border-border ${collapsed ? 'flex flex-col items-center' : ''}`}>
        {collapsed ? (
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-sm font-bold text-white">
              A
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full rank-badge-silver flex items-center justify-center">
              <Star size={8} />
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <div className="relative flex-shrink-0">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-base font-bold text-white">
                A
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full rank-badge-silver flex items-center justify-center">
                <Star size={9} />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">Arjun Mehta</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Badge variant="silver" size="sm">Silver</Badge>
                <span className="font-mono-data text-xs text-accent font-semibold">847 LP</span>
              </div>
            </div>
          </div>
        )}

        {/* Streak */}
        {!collapsed && (
          <div className="mt-3 flex items-center gap-2 px-2.5 py-2 rounded-lg bg-muted">
            <Flame size={16} className="text-accent streak-flame animate-streak-bounce" />
            <span className="text-xs font-semibold text-foreground">12-day streak</span>
            <span className="ml-auto text-[10px] text-muted-foreground">🔥 Keep it up!</span>
          </div>
        )}
        {collapsed && (
          <div className="mt-2 flex flex-col items-center gap-0.5">
            <Flame size={14} className="text-accent streak-flame" />
            <span className="font-mono-data text-[10px] text-accent font-bold">12</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto scrollbar-thin">
        {!collapsed && (
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-2 mb-2">
            Play
          </p>
        )}
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href === '/' && pathname === '/home-dashboard');
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group relative ${
                    isActive
                      ? 'sidebar-item-active' :'text-muted-foreground hover:text-foreground hover:bg-muted'
                  } ${collapsed ? 'justify-center' : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} className={isActive ? 'text-primary' : 'group-hover:text-foreground'} />
                  {!collapsed && (
                    <>
                      <span className="text-sm font-medium flex-1">{item.label}</span>
                      {item.badge && item.badgeVariant && (
                        <Badge variant={item.badgeVariant} size="sm">{item.badge}</Badge>
                      )}
                    </>
                  )}
                  {collapsed && isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {!collapsed && (
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-2 mb-2 mt-5">
            Account
          </p>
        )}
        {!collapsed && <div className="h-px bg-border mb-3 mt-1" />}
        <ul className="flex flex-col gap-1">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group ${
                    isActive
                      ? 'sidebar-item-active' :'text-muted-foreground hover:text-foreground hover:bg-muted'
                  } ${collapsed ? 'justify-center' : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} />
                  {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Actions */}
      <div className={`px-2 py-3 border-t border-border flex flex-col gap-1`}>
        {/* Theme Toggle */}
        <button
          onClick={onThemeToggle}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-150 w-full ${
            collapsed ? 'justify-center' : ''
          }`}
          title={collapsed ? (theme === 'dark' ? 'Switch to Light' : 'Switch to Dark') : undefined}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          {!collapsed && (
            <span className="text-sm font-medium">
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          )}
        </button>

        {/* Sign Out */}
        <Link
          href="/sign-up-login-screen"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/10 transition-all duration-150 ${
            collapsed ? 'justify-center' : ''
          }`}
          title={collapsed ? 'Sign Out' : undefined}
        >
          <LogOut size={18} />
          {!collapsed && <span className="text-sm font-medium">Sign Out</span>}
        </Link>
      </div>
    </aside>
  );
}