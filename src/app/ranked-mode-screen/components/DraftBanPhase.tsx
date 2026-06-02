'use client';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Trophy, Ban, CheckCircle2, Info, Swords } from 'lucide-react';

const ALL_TOPICS = [
  { id: 'topic-os', name: 'Operating Systems', short: 'OS', completion: 78, weight: 'High' },
  { id: 'topic-dbms', name: 'DBMS', short: 'DBMS', completion: 82, weight: 'Medium' },
  { id: 'topic-algo', name: 'Algorithms', short: 'Algo', completion: 71, weight: 'High' },
  { id: 'topic-ds', name: 'Data Structures', short: 'DS', completion: 85, weight: 'High' },
  { id: 'topic-cn', name: 'Computer Networks', short: 'CN', completion: 67, weight: 'High' },
  { id: 'topic-toc', name: 'Theory of Computation', short: 'TOC', completion: 61, weight: 'High' },
  { id: 'topic-co', name: 'Computer Organisation', short: 'CO', completion: 74, weight: 'Medium' },
  { id: 'topic-dm', name: 'Discrete Mathematics', short: 'DM', completion: 69, weight: 'Medium' },
  { id: 'topic-pl', name: 'Programming Languages', short: 'PL', completion: 80, weight: 'Low' },
  { id: 'topic-cd', name: 'Compiler Design', short: 'CD', completion: 55, weight: 'Medium' },
  { id: 'topic-se', name: 'Software Engineering', short: 'SE', completion: 88, weight: 'Low' },
  { id: 'topic-ai', name: 'Artificial Intelligence', short: 'AI', completion: 73, weight: 'Low' },
];

const LP_WAGERS = [
  { key: 'wager-50', value: 50, label: '50 LP', difficulty: 'Easy', desc: 'Fundamental concepts, lower risk', color: 'text-success border-success/30 bg-success/10' },
  { key: 'wager-100', value: 100, label: '100 LP', difficulty: 'Medium', desc: 'Application problems, balanced', color: 'text-info border-info/30 bg-info/10' },
  { key: 'wager-200', value: 200, label: '200 LP', difficulty: 'Hard', desc: 'GATE-level analysis, high risk', color: 'text-warning border-warning/30 bg-warning/10' },
  { key: 'wager-500', value: 500, label: '500 LP', difficulty: 'Expert', desc: 'Grandmaster questions, maximum stakes', color: 'text-danger border-danger/30 bg-danger/10' },
];

interface DraftBanPhaseProps {
  onStart: (lpWager: number, selectedTopics: string[], bannedTopics: string[]) => void;
}

export default function DraftBanPhase({ onStart }: DraftBanPhaseProps) {
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [bannedTopics, setBannedTopics] = useState<string[]>([]);
  const [lpWager, setLpWager] = useState(100);
  const [mode, setMode] = useState<'select' | 'ban'>('select');

  const toggleTopic = (topicId: string) => {
    if (mode === 'select') {
      if (bannedTopics.includes(topicId)) return;
      setSelectedTopics((prev) =>
        prev.includes(topicId) ? prev.filter((t) => t !== topicId) : [...prev, topicId]
      );
    } else {
      if (selectedTopics.includes(topicId)) {
        toast.error('Cannot ban a selected topic. Deselect it first.');
        return;
      }
      setBannedTopics((prev) =>
        prev.includes(topicId) ? prev.filter((t) => t !== topicId) : [...prev, topicId]
      );
    }
  };

  const handleStart = () => {
    if (selectedTopics.length === 0 && bannedTopics.length === ALL_TOPICS.length) {
      toast.error('You must leave at least one topic available.');
      return;
    }
    onStart(lpWager, selectedTopics, bannedTopics);
  };

  const getTopicState = (topicId: string) => {
    if (bannedTopics.includes(topicId)) return 'banned';
    if (selectedTopics.includes(topicId)) return 'selected';
    return 'idle';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
            <Swords size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Ranked Match Setup</h1>
            <p className="text-sm text-muted-foreground">Configure your match — choose topics and set your LP wager</p>
          </div>
        </div>
      </div>

      {/* Topic Pool */}
      <div className="card-elevated p-5 mb-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Topic Pool</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Select topics to focus on, or ban topics to exclude them
            </p>
          </div>
          {/* Select / Ban toggle */}
          <div className="flex rounded-lg border border-border overflow-hidden">
            <button
              onClick={() => setMode('select')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'select' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <CheckCircle2 size={12} />
              Select
            </button>
            <button
              onClick={() => setMode('ban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'ban' ? 'bg-danger text-white' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Ban size={12} />
              Ban
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ALL_TOPICS.map((topic) => {
            const state = getTopicState(topic.id);
            return (
              <button
                key={topic.id}
                onClick={() => toggleTopic(topic.id)}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-150 ${
                  state === 'selected' ?'border-primary/60 bg-primary/10'
                    : state === 'banned' ?'border-danger/40 bg-danger/10 opacity-60' :'border-border bg-muted/30 hover:border-border/80 hover:bg-muted/60'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`text-xs font-bold ${
                      state === 'selected' ? 'text-primary' : state === 'banned' ? 'text-danger line-through' : 'text-foreground'
                    }`}>
                      {topic.name}
                    </span>
                    {state === 'banned' && <Ban size={10} className="text-danger flex-shrink-0" />}
                    {state === 'selected' && <CheckCircle2 size={10} className="text-primary flex-shrink-0" />}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 progress-bar-bg">
                      <div
                        className={`h-1 rounded-full ${
                          topic.completion >= 80 ? 'bg-success' : topic.completion >= 65 ? 'bg-accent' : 'bg-danger'
                        }`}
                        style={{ width: `${topic.completion}%` }}
                      />
                    </div>
                    <span className={`text-[10px] font-mono-data font-semibold flex-shrink-0 ${
                      topic.completion >= 80 ? 'text-success' : topic.completion >= 65 ? 'text-accent' : 'text-danger'
                    }`}>
                      {topic.completion}%
                    </span>
                  </div>
                </div>
                <div className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${
                  topic.weight === 'High' ? 'bg-danger/20 text-danger' :
                  topic.weight === 'Medium'? 'bg-accent/20 text-accent' : 'bg-muted text-muted-foreground'
                }`}>
                  {topic.weight}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-primary" />
            {selectedTopics.length} selected
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-danger" />
            {bannedTopics.length} banned
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground ml-auto">
            <Info size={11} />
            {selectedTopics.length === 0 ? 'All available topics in pool' : `${selectedTopics.length} topic${selectedTopics.length > 1 ? 's' : ''} in pool`}
          </div>
        </div>
      </div>

      {/* LP Wager */}
      <div className="card-elevated p-5 mb-5">
        <h2 className="text-sm font-semibold text-foreground mb-1">LP Wager</h2>
        <p className="text-xs text-muted-foreground mb-4">
          Higher wager = harder questions, bigger LP gain or loss per answer
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {LP_WAGERS.map((wager) => (
            <button
              key={wager.key}
              onClick={() => setLpWager(wager.value)}
              className={`p-4 rounded-xl border text-left transition-all duration-150 ${
                lpWager === wager.value
                  ? wager.color + 'ring-2 ring-current ring-opacity-30' :'border-border bg-muted/30 hover:bg-muted/60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`font-mono-data text-lg font-bold ${lpWager === wager.value ? '' : 'text-foreground'}`}>
                  {wager.label}
                </span>
                {lpWager === wager.value && (
                  <CheckCircle2 size={14} />
                )}
              </div>
              <p className={`text-[11px] font-semibold mb-1 ${lpWager === wager.value ? '' : 'text-muted-foreground'}`}>
                {wager.difficulty}
              </p>
              <p className={`text-[10px] leading-relaxed ${lpWager === wager.value ? 'opacity-80' : 'text-muted-foreground'}`}>
                {wager.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Start Button */}
      <div className="flex items-center justify-between p-5 card-elevated">
        <div>
          <p className="text-sm font-semibold text-foreground">Ready to compete?</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            10 questions · {lpWager} LP per question · {selectedTopics.length === 0 ? 'All topics' : `${selectedTopics.length} topic${selectedTopics.length > 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          onClick={handleStart}
          className="btn-primary flex items-center gap-2 px-8 py-3 text-sm glow-primary"
        >
          <Trophy size={16} />
          Start Ranked Match
        </button>
      </div>
    </div>
  );
}