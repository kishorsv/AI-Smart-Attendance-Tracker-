import React, { useState } from 'react';
import { User } from '../types';
import {
  Flame,
  Trophy,
  Award,
  Medal,
  Star,
  Zap,
  CheckCircle2,
  Lock,
  ChevronRight,
  TrendingUp,
  Sparkles
} from 'lucide-react';

interface GamificationWidgetProps {
  user: User;
}

export const GamificationWidget: React.FC<GamificationWidgetProps> = ({ user }) => {
  const [streakDays, setStreakDays] = useState(14);
  const [points, setPoints] = useState(1280);
  const [claimedBadges, setClaimedBadges] = useState<string[]>(['early_bird', 'perfect_week', 'geo_master']);

  const badges = [
    {
      id: 'early_bird',
      title: 'Early Bird',
      description: 'Check in within 5 minutes of class start 10 times',
      icon: Zap,
      category: 'Punctuality',
      color: 'text-amber-400 border-amber-400/30 bg-amber-400/10'
    },
    {
      id: 'perfect_week',
      title: 'Perfect Week',
      description: '100% attendance recorded for 7 consecutive days',
      icon: Star,
      category: 'Consistency',
      color: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10'
    },
    {
      id: 'geo_master',
      title: 'Geofence Master',
      description: 'Successfully verify GPS presence 15 times',
      icon: Award,
      category: 'Location',
      color: 'text-blue-400 border-blue-400/30 bg-blue-400/10'
    },
    {
      id: 'ai_pioneer',
      title: 'AI Pioneer',
      description: 'Used AI Assistant or Attendance Predictor 5 times',
      icon: Sparkles,
      category: 'AI Tech',
      color: 'text-purple-400 border-purple-400/30 bg-purple-400/10'
    },
    {
      id: 'monthly_legend',
      title: 'Monthly Legend',
      description: 'Maintain >95% attendance for a full calendar month',
      icon: Trophy,
      category: 'Mastery',
      color: 'text-white border-zinc-700 bg-zinc-800'
    }
  ];

  const leaderboard = [
    { rank: 1, name: 'Alex Rivera', class: 'CS-3A', streak: 28, rate: 99, points: 2450, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80' },
    { rank: 2, name: 'Kishan Kumar', class: 'CS-3A', streak: 14, rate: 91, points: 1280, avatar: user.avatar, isCurrentUser: true },
    { rank: 3, name: 'Elena Rostova', class: 'CS-3B', streak: 21, rate: 96, points: 1940, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80' },
    { rank: 4, name: 'David Chen', class: 'CS-3A', streak: 12, rate: 89, points: 1120, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80' },
    { rank: 5, name: 'Sarah Jenkins', class: 'EC-2B', streak: 9, rate: 84, points: 890, avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=80' }
  ];

  const handleClaimBadge = (badgeId: string) => {
    if (!claimedBadges.includes(badgeId)) {
      setClaimedBadges([...claimedBadges, badgeId]);
      setPoints(prev => prev + 150);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Active Streak</div>
            <div className="text-3xl font-light font-mono text-white mt-1 flex items-center gap-2">
              <Flame className="w-6 h-6 text-amber-500 fill-amber-500 animate-pulse" />
              {streakDays} Days
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">Keep checking in daily</div>
          </div>
          <div className="text-right">
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono uppercase font-bold">
              🔥 On Fire
            </span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Attendance Points</div>
            <div className="text-3xl font-light font-mono text-white mt-1 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-400" />
              {points} pts
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">Rank #2 in CS-3A</div>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Badges Unlocked</div>
            <div className="text-3xl font-light font-mono text-white mt-1 flex items-center gap-2">
              <Medal className="w-6 h-6 text-purple-400" />
              {claimedBadges.length} / {badges.length}
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">Next unlock in 2 days</div>
          </div>
        </div>

      </div>

      {/* Badges Grid & Campus Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Badges Collection */}
        <div className="lg:col-span-2 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Award className="w-4 h-4 text-white" /> Achievement Medals & Milestones
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono">REWARD SYSTEM</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {badges.map((b) => {
              const Icon = b.icon;
              const isUnlocked = claimedBadges.includes(b.id);

              return (
                <div
                  key={b.id}
                  className={`p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                    isUnlocked
                      ? 'bg-[#020203] border-zinc-800 text-white'
                      : 'bg-[#020203]/50 border-zinc-800/40 text-zinc-600 opacity-60'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${b.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white">{b.title}</h4>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 uppercase font-mono">
                        {b.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-1 leading-snug">{b.description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-zinc-400">+150 PTS</span>
                      {isUnlocked ? (
                        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                        </span>
                      ) : (
                        <button
                          onClick={() => handleClaimBadge(b.id)}
                          className="px-2.5 py-1 rounded-lg bg-white text-black text-[10px] font-bold uppercase tracking-tight hover:bg-zinc-200 transition-colors"
                        >
                          Claim Badge
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="lg:col-span-1 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Trophy className="w-4 h-4 text-white" /> Class Leaderboard
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono">TOP ACTIVE</span>
          </div>

          <div className="space-y-3">
            {leaderboard.map((item) => (
              <div
                key={item.rank}
                className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                  item.isCurrentUser
                    ? 'bg-zinc-900 border-zinc-700 shadow-sm'
                    : 'bg-[#020203] border-zinc-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 text-center font-mono text-xs font-bold ${
                    item.rank === 1 ? 'text-amber-400' : item.rank === 2 ? 'text-zinc-300' : 'text-zinc-500'
                  }`}>
                    #{item.rank}
                  </span>
                  <img src={item.avatar} alt={item.name} className="w-9 h-9 rounded-full object-cover border border-zinc-700" />
                  <div>
                    <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                      {item.name}
                      {item.isCurrentUser && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-white text-black font-bold uppercase">
                          YOU
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-zinc-500 font-mono">
                      {item.class} • {item.streak}d streak
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <div className="text-xs font-bold text-white">{item.rate}%</div>
                  <div className="text-[9px] text-zinc-500">{item.points} pts</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
