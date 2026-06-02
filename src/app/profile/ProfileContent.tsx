'use client';
import React, { useEffect, useState } from 'react';
import { User, Star, Zap, Flame, Target, BookOpen, Trophy, Edit2, Settings, Mail, LogOut, ChevronRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';

interface UserProfile {
  display_name: string;
  email: string;
  rank: string;
  lp: number;
  daily_streak: number;
  longest_streak: number;
  overall_accuracy: number;
  total_questions_answered: number;
  total_correct: number;
  total_sessions: number;
  total_ranked_sessions: number;
  total_practice_sessions: number;
  avg_answer_speed_seconds: number;
  auth_method: string;
  created_at?: string;
}

const DEFAULT_PROFILE: UserProfile = {
  display_name: 'User',
  email: '',
  rank: 'Silver',
  lp: 0,
  daily_streak: 0,
  longest_streak: 0,
  overall_accuracy: 0,
  total_questions_answered: 0,
  total_correct: 0,
  total_sessions: 0,
  total_ranked_sessions: 0,
  total_practice_sessions: 0,
  avg_answer_speed_seconds: 0,
  auth_method: 'email_otp',
};

const RANK_ORDER = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Grandmaster'];
const LP_TO_NEXT: Record<string, number> = {
  Bronze: 1000,
  Silver: 1000,
  Gold: 1000,
  Platinum: 1000,
  Diamond: 1000,
  Grandmaster: 0,
};

function getRankColor(rank: string) {
  switch (rank) {
    case 'Gold': return 'text-rank-gold';
    case 'Silver': return 'text-rank-silver';
    case 'Bronze': return 'text-rank-bronze';
    case 'Grandmaster': return 'text-danger';
    default: return 'text-rank-silver';
  }
}

function getRankBadgeVariant(rank: string): 'silver' | 'warning' | 'danger' | 'success' | 'info' {
  switch (rank) {
    case 'Gold': return 'warning';
    case 'Silver': return 'silver';
    case 'Bronze': return 'warning';
    case 'Grandmaster': return 'danger';
    default: return 'silver';
  }
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    const supabase = createClient();
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { setLoading(false); return; }
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      if (data) {
        setProfile({
          ...DEFAULT_PROFILE,
          ...data,
          email: data.email || user.email || '',
          display_name: data.display_name || user.email?.split('@')[0] || 'User',
        });
      }
      setLoading(false);
    });
  }, []);

  const rankIdx = RANK_ORDER.indexOf(profile.rank);
  const nextRank = rankIdx >= 0 && rankIdx < RANK_ORDER.length - 1 ? RANK_ORDER[rankIdx + 1] : null;
  const lpToNext = LP_TO_NEXT[profile.rank] || 1000;
  const lpProgress = Math.min((profile.lp / lpToNext) * 100, 100);
  const rankColor = getRankColor(profile.rank);
  const rankBadgeVariant = getRankBadgeVariant(profile.rank);

  const stats = [
    { id: 'st-rank', label: 'Current Rank', value: mounted ? profile.rank : '—', color: rankColor, icon: Trophy },
    { id: 'st-lp', label: 'League Points', value: mounted ? `${profile.lp} LP` : '—', color: 'text-accent', icon: Zap },
    { id: 'st-streak', label: 'Daily Streak', value: mounted ? `${profile.daily_streak} days` : '—', color: 'text-warning', icon: Flame },
    { id: 'st-accuracy', label: 'Overall Accuracy', value: mounted ? `${profile.overall_accuracy.toFixed(1)}%` : '—', color: 'text-success', icon: Target },
    { id: 'st-questions', label: 'Questions Answered', value: mounted ? `${profile.total_questions_answered}` : '—', color: 'text-foreground', icon: BookOpen },
    { id: 'st-sessions', label: 'Total Sessions', value: mounted ? `${profile.total_sessions}` : '—', color: 'text-info', icon: Star },
  ];

  const accountOptions = [
    {
      id: 'opt-edit',
      icon: Edit2,
      label: 'Edit Profile',
      description: 'Update your display name and avatar',
      color: 'text-primary',
    },
    {
      id: 'opt-settings',
      icon: Settings,
      label: 'Profile Settings',
      description: 'Manage notifications and preferences',
      color: 'text-info',
    },
    {
      id: 'opt-account',
      icon: Mail,
      label: 'Account Details',
      description: `Signed in via ${profile.auth_method === 'google' ? 'Google' : 'Email OTP'}`,
      color: 'text-muted-foreground',
    },
  ];

  return (
    <div className="w-full px-4 py-4 lg:p-6 lg:max-w-screen-2xl lg:mx-auto">
      {/* Profile Hero */}
      <div className="card-elevated p-6 mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-full opacity-5 pointer-events-none">
          <div className="absolute top-4 right-8 w-32 h-32 rounded-full bg-primary blur-3xl" />
        </div>
        <div className="relative flex items-start gap-5">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-2xl font-bold text-white">
              {mounted ? profile.display_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full rank-badge-silver flex items-center justify-center">
              <Star size={10} />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-xl font-bold text-foreground">
                {mounted ? profile.display_name : '—'}
              </h1>
              <Badge variant={rankBadgeVariant} size="sm">
                {mounted ? profile.rank : 'Silver'}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              {mounted ? profile.email : '—'}
            </p>

            {/* Rank Progress */}
            {nextRank && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">
                    Progress to <span className={`font-semibold ${getRankColor(nextRank)}`}>{nextRank}</span>
                  </span>
                  <span className="text-xs font-mono-data text-accent">
                    {mounted ? profile.lp : 0} / {lpToNext} LP
                  </span>
                </div>
                <div className="w-full h-2 progress-bar-bg">
                  <div
                    className="progress-bar-fill transition-all duration-700"
                    style={{ width: `${mounted ? lpProgress : 0}%`, height: '8px' }}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {mounted ? Math.max(0, lpToNext - profile.lp) : lpToNext} LP to {nextRank}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {stats.map((stat) => {
          const StatIcon = stat.icon;
          return (
            <div key={stat.id} className="card-elevated p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <StatIcon size={14} className={stat.color} />
              </div>
              <p className={`text-xl font-bold font-mono-data ${stat.color}`}>{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Account Options */}
      <div className="card-elevated p-5 mb-6">
        <h2 className="text-sm font-semibold text-foreground mb-4">Account & Settings</h2>
        <div className="flex flex-col gap-1">
          {accountOptions.map((opt) => {
            const OptIcon = opt.icon;
            return (
              <button
                key={opt.id}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/60 transition-colors text-left w-full group"
              >
                <div className={`w-9 h-9 rounded-lg bg-muted flex items-center justify-center ${opt.color}`}>
                  <OptIcon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{opt.label}</p>
                  <p className="text-xs text-muted-foreground">{opt.description}</p>
                </div>
                <ChevronRight size={16} className="text-muted-foreground group-hover:text-foreground transition-colors" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Sign Out */}
      <Link
        href="/sign-up-login-screen"
        className="flex items-center gap-3 px-4 py-3 rounded-xl border border-danger/30 bg-danger/5 text-danger hover:bg-danger/10 transition-colors w-full"
      >
        <LogOut size={16} />
        <span className="text-sm font-semibold">Sign Out</span>
      </Link>
    </div>
  );
}
