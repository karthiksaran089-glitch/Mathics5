'use client';
import React, { useState, useMemo, useEffect } from 'react';
import { TrendingUp, TrendingDown, Target, Zap, Flame, Trophy, Brain, Clock, BarChart3, Calendar, ChevronUp, ChevronDown, Minus, Star, BookOpen, Activity } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Badge from '@/components/ui/Badge';

// ─── Static Data ──────────────────────────────────────────────────────────────

const LP_TREND_DATA = [
  { day: 'Mon', lp: 620 }, { day: 'Tue', lp: 655 }, { day: 'Wed', lp: 640 },
  { day: 'Thu', lp: 710 }, { day: 'Fri', lp: 695 }, { day: 'Sat', lp: 780 },
  { day: 'Sun', lp: 847 },
];

const SPEED_BY_SESSION = [
  { session: 'S1', avg: 38 }, { session: 'S2', avg: 42 }, { session: 'S3', avg: 35 },
  { session: 'S4', avg: 29 }, { session: 'S5', avg: 33 }, { session: 'S6', avg: 27 },
  { session: 'S7', avg: 31 },
];

const TOPIC_MASTERY = [
  { topic: 'Algorithms', mastery: 82, questions: 48 },
  { topic: 'Data Structures', mastery: 76, questions: 36 },
  { topic: 'DBMS', mastery: 68, questions: 29 },
  { topic: 'Operating Systems', mastery: 61, questions: 41 },
  { topic: 'Computer Networks', mastery: 55, questions: 22 },
  { topic: 'Theory of Computation', mastery: 48, questions: 18 },
  { topic: 'Compiler Design', mastery: 43, questions: 14 },
  { topic: 'Discrete Mathematics', mastery: 71, questions: 25 },
];

const SESSION_HISTORY = [
  { id: 'sh-1', date: '2026-06-01', mode: 'Ranked', questions: 10, correct: 8, accuracy: 80, avgSpeed: 31, lpChange: +42 },
  { id: 'sh-2', date: '2026-05-31', mode: 'Practice', questions: 15, correct: 11, accuracy: 73, avgSpeed: 38, lpChange: 0 },
  { id: 'sh-3', date: '2026-05-30', mode: 'Ranked', questions: 10, correct: 6, accuracy: 60, avgSpeed: 44, lpChange: -18 },
  { id: 'sh-4', date: '2026-05-29', mode: 'Practice', questions: 20, correct: 16, accuracy: 80, avgSpeed: 29, lpChange: 0 },
  { id: 'sh-5', date: '2026-05-28', mode: 'Ranked', questions: 10, correct: 9, accuracy: 90, avgSpeed: 27, lpChange: +55 },
  { id: 'sh-6', date: '2026-05-27', mode: 'Practice', questions: 10, correct: 7, accuracy: 70, avgSpeed: 35, lpChange: 0 },
  { id: 'sh-7', date: '2026-05-26', mode: 'Ranked', questions: 10, correct: 7, accuracy: 70, avgSpeed: 41, lpChange: +21 },
];

const AI_INSIGHTS = [
  { id: 'ai-1', type: 'strength', icon: '🔥', text: 'Your Algorithms accuracy jumped 12% this week — keep up the momentum!' },
  { id: 'ai-2', type: 'weakness', icon: '⚠️', text: "Theory of Computation needs attention. You\'re timing out on 40% of TOC questions." },
  { id: 'ai-3', type: 'tip', icon: '💡', text: 'Your fastest answers come in the first 10 minutes of a session. Consider shorter, focused sessions.' },
  { id: 'ai-4', type: 'goal', icon: '🎯', text: "You're 153 LP away from Gold rank. At your current pace, you'll reach it in ~4 days." },
];

// Deterministic activity data — counts seeded by index to avoid Math.random() on SSR
const STATIC_ACTIVITY_COUNTS = [
  3, 1, 2, 0, 4, 2, 1,
  0, 3, 2, 1, 4, 0, 2,
  1, 3, 0, 2, 4, 1, 3,
  2, 0, 1, 3, 2, 4, 1,
  0, 2, 3, 1, 4, 2, 1,
];

function generateActivityData(): { date: string; count: number }[] {
  const data: { date: string; count: number }[] = [];
  // Use a fixed reference date to avoid SSR/client mismatch
  const baseDate = new Date('2026-06-02T00:00:00.000Z');
  for (let i = 34; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setUTCDate(baseDate.getUTCDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    data.push({ date: dateStr, count: STATIC_ACTIVITY_COUNTS[34 - i] ?? 0 });
  }
  return data;
}

const ACTIVITY_DATA = generateActivityData();

const RANK_TIERS = [
  { name: 'Bronze', min: 0, max: 499, color: '#CD7F32', badgeClass: 'rank-badge-bronze' },
  { name: 'Silver', min: 500, max: 999, color: '#A8B8C8', badgeClass: 'rank-badge-silver' },
  { name: 'Gold', min: 1000, max: 1499, color: '#F59E0B', badgeClass: 'rank-badge-gold' },
  { name: 'Platinum', min: 1500, max: 1999, color: '#06B6D4', badgeClass: 'rank-badge-platinum' },
  { name: 'Diamond', min: 2000, max: 2499, color: '#818CF8', badgeClass: 'rank-badge-diamond' },
  { name: 'Grandmaster', min: 2500, max: Infinity, color: '#EC4899', badgeClass: 'rank-badge-grandmaster' },
];

function getRankForLP(lp: number) {
  return RANK_TIERS.find((r) => lp >= r.min && lp <= r.max) || RANK_TIERS[0];
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (active && payload && payload.length) {
    return (
      <div className="card-elevated px-3 py-2 text-xs">
        <p className="text-muted-foreground mb-0.5">{label}</p>
        <p className="font-mono-data font-bold text-foreground">{payload[0].value}</p>
      </div>
    );
  }
  return null;
}

// ─── Activity Cell ────────────────────────────────────────────────────────────

function ActivityCell({ count }: { count: number }) {
  const bg =
    count === 0 ? 'bg-muted/40' :
    count === 1 ? 'bg-primary/30' :
    count === 2 ? 'bg-primary/55' :
    count === 3 ? 'bg-primary/75' : 'bg-primary';
  return <div className={`w-4 h-4 rounded-sm ${bg} transition-colors`} title={`${count} session${count !== 1 ? 's' : ''}`} />;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AnalyticsScreen() {
  const [sessionFilter, setSessionFilter] = useState<'All' | 'Ranked' | 'Practice'>('All');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalLP = 847;
  const rank = getRankForLP(totalLP);
  const nextRank = RANK_TIERS[RANK_TIERS.indexOf(rank) + 1];
  const lpToNext = nextRank ? nextRank.min - totalLP : 0;
  const rankProgress = nextRank
    ? Math.round(((totalLP - rank.min) / (nextRank.min - rank.min)) * 100)
    : 100;

  const overallAccuracy = 74;
  const avgAnswerSpeed = 33;
  const dailyStreak = 12;

  const filteredSessions = useMemo(() =>
    sessionFilter === 'All' ? SESSION_HISTORY : SESSION_HISTORY.filter((s) => s.mode === sessionFilter),
    [sessionFilter]
  );

  const activityWeeks: { date: string; count: number }[][] = [];
  for (let i = 0; i < ACTIVITY_DATA.length; i += 7) {
    activityWeeks.push(ACTIVITY_DATA.slice(i, i + 7));
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-card/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-screen-xl mx-auto px-4 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 size={18} className="text-primary" />
            <span className="text-sm font-bold text-foreground">Analytics</span>
          </div>
          <span className="text-xs text-muted-foreground">Last 30 days</span>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 lg:px-8 py-6 space-y-6">

        {/* ── Row 1: 5 Stat Cards ─────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Total LP */}
          <div className="card-elevated p-4 lg:col-span-1">
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <Star size={15} className="text-primary" />
              </div>
              <span className="text-[10px] font-semibold text-success flex items-center gap-0.5">
                <TrendingUp size={10} /> +227
              </span>
            </div>
            <p className="font-mono-data text-3xl font-extrabold text-foreground">{totalLP}</p>
            <p className="text-xs text-muted-foreground mt-1">Total LP</p>
          </div>

          {/* Current Rank */}
          <div className="card-elevated p-4 lg:col-span-1">
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${rank.color}22` }}>
                <Trophy size={15} style={{ color: rank.color }} />
              </div>
              {nextRank && (
                <span className="text-[10px] text-muted-foreground">{lpToNext} LP to {nextRank.name}</span>
              )}
            </div>
            <p className="text-2xl font-extrabold" style={{ color: rank.color }}>{rank.name}</p>
            <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${rankProgress}%`, background: rank.color }} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Current Rank</p>
          </div>

          {/* Overall Accuracy */}
          <div className="card-elevated p-4 lg:col-span-1">
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg bg-success/20 flex items-center justify-center">
                <Target size={15} className="text-success" />
              </div>
              <span className="text-[10px] font-semibold text-success flex items-center gap-0.5">
                <TrendingUp size={10} /> +4%
              </span>
            </div>
            <p className="font-mono-data text-3xl font-extrabold text-success">{overallAccuracy}%</p>
            <p className="text-xs text-muted-foreground mt-1">Overall Accuracy</p>
          </div>

          {/* Avg Answer Speed */}
          <div className="card-elevated p-4 lg:col-span-1">
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg bg-info/20 flex items-center justify-center">
                <Zap size={15} className="text-info" />
              </div>
              <span className="text-[10px] font-semibold text-success flex items-center gap-0.5">
                <TrendingDown size={10} /> -5s
              </span>
            </div>
            <p className="font-mono-data text-3xl font-extrabold text-info">{avgAnswerSpeed}s</p>
            <p className="text-xs text-muted-foreground mt-1">Avg Answer Speed</p>
          </div>

          {/* Daily Streak */}
          <div className="card-elevated p-4 lg:col-span-1">
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
                <Flame size={15} className="text-accent streak-flame" />
              </div>
              <span className="text-[10px] text-muted-foreground">Best: 18</span>
            </div>
            <p className="font-mono-data text-3xl font-extrabold text-accent">{dailyStreak}</p>
            <p className="text-xs text-muted-foreground mt-1">Day Streak 🔥</p>
          </div>
        </div>

        {/* ── Row 2: LP Trend + Answer Speed ──────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* LP Trend Chart */}
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp size={15} className="text-primary" />
                <h2 className="text-sm font-semibold text-foreground">LP Trend</h2>
              </div>
              <span className="text-xs text-muted-foreground">Last 7 days</span>
            </div>
            {mounted && (
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={LP_TREND_DATA} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="lpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="lp" stroke="#7C3AED" strokeWidth={2} fill="url(#lpGrad)" dot={{ fill: '#7C3AED', r: 3 }} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
            {!mounted && <div className="h-[180px] bg-muted/20 rounded-lg animate-pulse" />}
          </div>

          {/* Answer Speed by Session */}
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock size={15} className="text-info" />
                <h2 className="text-sm font-semibold text-foreground">Answer Speed by Session</h2>
              </div>
              <span className="text-xs text-muted-foreground">Avg seconds/Q</span>
            </div>
            {mounted && (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={SPEED_BY_SESSION} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="session" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avg" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
            {!mounted && <div className="h-[180px] bg-muted/20 rounded-lg animate-pulse" />}
          </div>
        </div>

        {/* ── Row 3: Topic Mastery + AI Coach ─────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Topic Mastery */}
          <div className="card-elevated p-5">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={15} className="text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Topic Mastery</h2>
            </div>
            <div className="flex flex-col gap-3">
              {TOPIC_MASTERY.map((t) => (
                <div key={`tm-${t.topic}`} className="flex items-center gap-3">
                  <div className="w-36 text-xs text-foreground font-medium truncate flex-shrink-0">{t.topic}</div>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${t.mastery}%`,
                        background: t.mastery >= 75 ? 'var(--success)' : t.mastery >= 55 ? 'var(--warning)' : 'var(--danger)',
                      }}
                    />
                  </div>
                  <span className={`font-mono-data text-xs font-bold w-9 text-right flex-shrink-0 ${
                    t.mastery >= 75 ? 'text-success' : t.mastery >= 55 ? 'text-warning' : 'text-danger'
                  }`}>{t.mastery}%</span>
                  <span className="text-[10px] text-muted-foreground w-10 text-right flex-shrink-0">{t.questions}Q</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Coach Insights */}
          <div className="card-elevated p-5">
            <div className="flex items-center gap-2 mb-4">
              <Brain size={15} className="text-accent" />
              <h2 className="text-sm font-semibold text-foreground">AI Coach Insights</h2>
            </div>
            <div className="flex flex-col gap-3">
              {AI_INSIGHTS.map((insight) => (
                <div
                  key={insight.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border ${
                    insight.type === 'strength' ? 'bg-success/8 border-success/20' :
                    insight.type === 'weakness' ? 'bg-warning/8 border-warning/20' :
                    insight.type === 'goal' ? 'bg-primary/8 border-primary/20' : 'bg-muted/40 border-border'
                  }`}
                >
                  <span className="text-base flex-shrink-0 mt-0.5">{insight.icon}</span>
                  <p className="text-xs text-foreground leading-relaxed">{insight.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Row 4: Session History + Activity Calendar ───────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Session History Table */}
          <div className="card-elevated p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity size={15} className="text-primary" />
                <h2 className="text-sm font-semibold text-foreground">Session History</h2>
              </div>
              <div className="flex items-center gap-1.5">
                {(['All', 'Ranked', 'Practice'] as const).map((f) => (
                  <button
                    key={`sf-${f}`}
                    onClick={() => setSessionFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      sessionFilter === f
                        ? 'bg-primary/20 text-primary border border-primary/30' :'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {['Date', 'Mode', 'Q', 'Correct', 'Accuracy', 'Avg Speed', 'LP'].map((h) => (
                      <th key={`sh-h-${h}`} className="text-left text-[11px] font-semibold text-muted-foreground pb-2 pr-3 last:pr-0">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredSessions.map((s) => (
                    <tr key={s.id} className="border-b border-border/40 hover:bg-muted/30 transition-colors">
                      <td className="py-2.5 pr-3 text-xs text-muted-foreground font-mono-data">{s.date.slice(5)}</td>
                      <td className="py-2.5 pr-3">
                        <Badge variant={s.mode === 'Ranked' ? 'primary' : 'default'} size="sm">{s.mode}</Badge>
                      </td>
                      <td className="py-2.5 pr-3 font-mono-data text-xs text-foreground">{s.questions}</td>
                      <td className="py-2.5 pr-3 font-mono-data text-xs text-success">{s.correct}</td>
                      <td className="py-2.5 pr-3">
                        <span className={`font-mono-data text-xs font-bold ${
                          s.accuracy >= 80 ? 'text-success' : s.accuracy >= 60 ? 'text-warning' : 'text-danger'
                        }`}>{s.accuracy}%</span>
                      </td>
                      <td className="py-2.5 pr-3 font-mono-data text-xs text-info">{s.avgSpeed}s</td>
                      <td className="py-2.5">
                        {s.lpChange === 0 ? (
                          <span className="text-xs text-muted-foreground flex items-center gap-0.5"><Minus size={10} />—</span>
                        ) : s.lpChange > 0 ? (
                          <span className="text-xs text-success font-mono-data font-bold flex items-center gap-0.5">
                            <ChevronUp size={12} />+{s.lpChange}
                          </span>
                        ) : (
                          <span className="text-xs text-danger font-mono-data font-bold flex items-center gap-0.5">
                            <ChevronDown size={12} />{s.lpChange}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity Streak Calendar */}
          <div className="card-elevated p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar size={15} className="text-accent" />
              <h2 className="text-sm font-semibold text-foreground">Activity Streak</h2>
            </div>
            <div className="flex flex-col gap-1.5">
              {activityWeeks.map((week, wi) => (
                <div key={`week-${wi}`} className="flex gap-1.5">
                  {week.map((day, di) => (
                    <ActivityCell key={`day-${wi}-${di}`} count={day.count} />
                  ))}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border">
              <span className="text-[10px] text-muted-foreground">Less</span>
              {[0, 1, 2, 3, 4].map((c) => (
                <ActivityCell key={`legend-${c}`} count={c} />
              ))}
              <span className="text-[10px] text-muted-foreground">More</span>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Current streak</span>
                <span className="font-mono-data font-bold text-accent">{dailyStreak} days 🔥</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Total sessions</span>
                <span className="font-mono-data font-bold text-foreground">47</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Active days</span>
                <span className="font-mono-data font-bold text-foreground">28 / 35</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
