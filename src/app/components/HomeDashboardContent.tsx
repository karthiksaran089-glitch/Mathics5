import React from 'react';
import WelcomeHero from './WelcomeHero';
import ModesGrid from './ModesGrid';
import RecentSessionsFeed from './RecentSessionsFeed';
import TopicHealthGrid from './TopicHealthGrid';

export default function HomeDashboardContent() {
  return (
    <div className="p-6 max-w-screen-2xl mx-auto">
      <WelcomeHero />
      <ModesGrid />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Sessions - takes 2/3 width */}
        <div className="xl:col-span-2">
          <RecentSessionsFeed />
        </div>

        {/* Quick Stats - takes 1/3 width */}
        <div className="xl:col-span-1">
          <div className="card-elevated p-5 mb-6">
            <h2 className="text-base font-semibold text-foreground mb-4">Quick Stats</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'qs-solved', label: 'Questions Solved', value: '1,247', color: 'text-foreground' },
                { id: 'qs-accuracy', label: 'Overall Accuracy', value: '74.2%', color: 'text-success' },
                { id: 'qs-streak', label: 'Current Streak', value: '12 days', color: 'text-accent' },
                { id: 'qs-best', label: 'Best Streak', value: '19 days', color: 'text-primary' },
                { id: 'qs-rank', label: 'Current Rank', value: 'Silver', color: 'text-rank-silver' },
                { id: 'qs-hours', label: 'Hours Practiced', value: '48.3h', color: 'text-info' },
              ]?.map((stat) => (
                <div key={stat?.id} className="p-3 rounded-lg bg-muted/50">
                  <p className="text-[10px] text-muted-foreground mb-1">{stat?.label}</p>
                  <p className={`text-sm font-bold font-mono-data ${stat?.color}`}>{stat?.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Topic Health - full width */}
      <TopicHealthGrid />
    </div>
  );
}