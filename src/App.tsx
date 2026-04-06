import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, CalendarDays, ChevronRight, Dices } from 'lucide-react';
import { runFullSimulation } from './simulation';
import { TournamentState, Match, TeamStanding } from './types';
import { initialGroups } from './data';

export default function App() {
  const [tournament, setTournament] = useState<TournamentState | null>(null);
  const [mainView, setMainView] = useState<'groups' | 'knockout' | 'matches'>('groups');
  const [koTab, setKoTab] = useState<'ro32' | 'ro16' | 'qf' | 'sf' | 'final'>('ro32');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  
  const [isShuffling, setIsShuffling] = useState(false);
  const [shuffleText, setShuffleText] = useState('');

  const allTeams = Object.values(initialGroups).flat().map(t => t.name);

  useEffect(() => {
    setTournament(runFullSimulation());
  }, []);

  const handleSimulate = () => {
    setIsShuffling(true);
    setMainView('groups');
    setSelectedGroup(null);
    setSelectedTeam(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let shuffleInterval = setInterval(() => {
      const randomTeam1 = allTeams[Math.floor(Math.random() * allTeams.length)];
      const randomTeam2 = allTeams[Math.floor(Math.random() * allTeams.length)];
      const randomTeam3 = allTeams[Math.floor(Math.random() * allTeams.length)];
      setShuffleText(`${randomTeam1} - ${randomTeam2} - ${randomTeam3}`);
    }, 100);

    setTimeout(() => {
      clearInterval(shuffleInterval);
      setTournament(runFullSimulation());
      setIsShuffling(false);
    }, 3000);
  };

  const showGroupMatches = (group: string) => {
    setSelectedGroup(group);
    setSelectedTeam(null);
    setMainView('matches');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showTeamMatches = (group: string, teamName: string) => {
    setSelectedGroup(group);
    setSelectedTeam(teamName);
    setMainView('matches');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!tournament && !isShuffling) return null;

  return (
    <div className="min-h-screen pb-12 font-sans flex flex-col">
      {/* Header & Controls */}
      <div className="flex flex-col items-center py-8 px-4 gap-6">
        <button 
          onClick={handleSimulate}
          disabled={isShuffling}
          className={`flex items-center gap-2 bg-[var(--color-wc-btn)] text-white px-8 py-4 rounded-full text-xl font-bold shadow-lg transition-all border-2 border-white/10 ${isShuffling ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-1 hover:brightness-110 active:scale-95'}`}
        >
          <Dices size={24} className={isShuffling ? 'animate-spin' : ''} />
          قرعة عشوائية للمحاكاة
        </button>

        {!isShuffling && (
          <div className="flex gap-4 justify-center">
            <button 
              onClick={() => setMainView('groups')}
              className={`px-8 py-2 rounded-full font-bold transition-all ${mainView === 'groups' ? 'bg-[var(--color-wc-btn)] border border-[var(--color-wc-gold)] opacity-100' : 'bg-[var(--color-wc-btn)] opacity-60 hover:opacity-80'}`}
            >
              المجموعات
            </button>
            <button 
              onClick={() => setMainView('knockout')}
              className={`px-8 py-2 rounded-full font-bold transition-all ${mainView === 'knockout' ? 'bg-[var(--color-wc-btn)] border border-[var(--color-wc-gold)] opacity-100' : 'bg-[var(--color-wc-btn)] opacity-60 hover:opacity-80'}`}
            >
              الأدوار الإقصائية
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-grow">
        <AnimatePresence mode="wait">
          {isShuffling ? (
            <motion.div
              key="shuffling"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex flex-col items-center justify-center py-20 min-h-[40vh]"
            >
              <Dices size={80} className="text-[var(--color-wc-gold)] animate-spin mb-8 drop-shadow-lg" />
              <h2 className="text-4xl font-black text-white mb-8 drop-shadow-md">جاري سحب القرعة...</h2>
              <div className="text-3xl md:text-5xl font-black text-[var(--color-wc-text-gold)] tracking-wider text-center px-4 leading-relaxed">
                {shuffleText}
              </div>
            </motion.div>
          ) : (
            <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {mainView === 'groups' && tournament && (
                <motion.div 
                  key="groups"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto px-4"
                >
                  {Object.entries(tournament.groups).map(([groupName, teams]) => (
                    <GroupCard 
                      key={groupName} 
                      groupName={groupName} 
                      teams={teams} 
                      onHeaderClick={() => showGroupMatches(groupName)}
                      onTeamClick={(teamName) => showTeamMatches(groupName, teamName)}
                    />
                  ))}
                </motion.div>
              )}

              {mainView === 'matches' && selectedGroup && tournament && (
                <motion.div 
                  key="matches"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="max-w-3xl mx-auto px-4"
                >
                  <button 
                    onClick={() => setMainView('groups')}
                    className="flex items-center gap-2 bg-[var(--color-wc-dark-red)] text-white px-6 py-2 rounded-full font-bold border border-[var(--color-wc-gold)] mb-6 hover:brightness-110 transition-all"
                  >
                    <ChevronRight size={20} />
                    العودة للمجموعات
                  </button>
                  
                  <h2 className="text-center mb-8 text-[var(--color-wc-text-gold)] font-black text-3xl drop-shadow-md">
                    {selectedTeam ? `مباريات ${selectedTeam}` : `مباريات المجموعة ${selectedGroup}`}
                  </h2>

                  <div className="flex flex-col gap-4">
                    {tournament.groupMatches[selectedGroup]
                      .filter(m => !selectedTeam || m.teamA.name === selectedTeam || m.teamB.name === selectedTeam)
                      .map((match, idx) => (
                        <MatchCard key={match.id} match={match} delay={idx * 0.05} />
                    ))}
                  </div>
                </motion.div>
              )}

              {mainView === 'knockout' && tournament && (
                <motion.div 
                  key="knockout"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="max-w-4xl mx-auto px-4"
                >
                  {/* Knockout Tabs */}
                  <div className="flex flex-wrap justify-center gap-2 mb-8">
                    {[
                      { id: 'ro32', label: 'دور الـ 32' },
                      { id: 'ro16', label: 'دور الـ 16' },
                      { id: 'qf', label: 'ربع النهائي' },
                      { id: 'sf', label: 'نصف النهائي' },
                      { id: 'final', label: 'النهائي' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setKoTab(tab.id as any)}
                        className={`px-4 py-2 rounded-full font-bold text-sm transition-all ${koTab === tab.id ? 'bg-[var(--color-wc-gold)] text-[var(--color-wc-dark-red)]' : 'bg-white/10 text-white hover:bg-white/20'}`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={koTab}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex flex-col gap-4"
                    >
                      {koTab === 'final' && tournament.knockout.champion && (
                        <div className="bg-gradient-to-b from-[var(--color-wc-gold)] to-[#a67c00] rounded-2xl p-8 text-center mb-8 shadow-2xl border-2 border-white/20 transform hover:scale-105 transition-transform">
                          <Trophy size={64} className="mx-auto text-white mb-4 drop-shadow-lg" />
                          <h2 className="text-2xl font-bold text-[var(--color-wc-dark-red)] mb-2">بطل كأس العالم 2026</h2>
                          <div className="flex items-center justify-center gap-4 text-4xl font-black text-white drop-shadow-md">
                            <img src={`https://flagcdn.com/w80/${tournament.knockout.champion.code}.png`} className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg" alt="Flag" />
                            {tournament.knockout.champion.name}
                          </div>
                        </div>
                      )}

                      {tournament.knockout[koTab].map((match, idx) => (
                        <MatchCard key={match.id} match={match} delay={idx * 0.05} />
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Signature */}
      <div className="mt-auto pt-16 flex flex-col items-center justify-center pb-8 opacity-80 hover:opacity-100 transition-opacity">
        <img 
          src="/signature.png" 
          onError={(e) => { e.currentTarget.src = 'https://api.dicebear.com/7.x/avataaars/svg?seed=HyperMo'; }} 
          alt="HYPER MO" 
          className="w-24 h-24 rounded-full object-cover border-2 border-[var(--color-wc-gold)] mb-2 shadow-lg bg-white/10" 
        />
        <span className="font-black text-[var(--color-wc-text-gold)] tracking-widest text-lg drop-shadow-md">HYPER MO</span>
      </div>
    </div>
  );
}

interface GroupCardProps {
  groupName: string;
  teams: TeamStanding[];
  onHeaderClick: () => void;
  onTeamClick: (team: string) => void;
}

const GroupCard: React.FC<GroupCardProps> = ({ groupName, teams, onHeaderClick, onTeamClick }) => {
  return (
    <div className="bg-[var(--color-wc-green)] rounded-xl overflow-hidden shadow-2xl border border-[var(--color-wc-gold)]/30">
      <div 
        onClick={onHeaderClick}
        className="group-header-pattern bg-[var(--color-wc-red)] p-4 font-black text-lg text-[var(--color-wc-text-gold)] flex justify-between items-center relative cursor-pointer hover:brightness-110 transition-all"
      >
        <span>المجموعة {groupName}</span>
        <span className="text-xs font-normal z-10 flex items-center gap-1 bg-black/20 px-2 py-1 rounded-md">
          <CalendarDays size={14} /> المباريات
        </span>
      </div>
      
      <div className="bg-[var(--color-wc-dark-red)] flex py-2 px-4 text-[13px] text-white/80 border-y border-[var(--color-wc-gold)]">
        <div className="w-8 font-bold text-[var(--color-wc-text-gold)]">#</div>
        <div className="flex-grow pl-2 border-l border-[var(--color-wc-gold)]/40">المنتخب</div>
        <div className="w-11 text-center border-l border-[var(--color-wc-gold)]/40">لعب</div>
        <div className="w-11 text-center border-l border-[var(--color-wc-gold)]/40">+/-</div>
        <div className="w-14 text-center">نقاط</div>
      </div>

      <div className="flex flex-col">
        {teams.map((team, index) => (
          <div 
            key={team.name}
            onClick={() => onTeamClick(team.name)}
            className={`flex py-2 px-4 items-center border-b border-[var(--color-wc-gold)]/40 cursor-pointer hover:brightness-110 transition-all bg-[var(--color-wc-green)] ${
              team.status === 'top2' ? 'qualify-top2 relative' : 
              team.status === 'best3' ? 'qualify-best3 relative' : ''
            } last:border-b-0`}
          >
            <div className="w-8 font-bold text-[var(--color-wc-text-gold)]">{index + 1}</div>
            <div className="flex-grow flex items-center gap-3 font-bold border-l border-[var(--color-wc-gold)]/40 pl-2">
              <img src={`https://flagcdn.com/w40/${team.code}.png`} className="w-6 h-6 rounded-full object-cover border border-[var(--color-wc-gold)]" alt={team.name} />
              {team.name}
            </div>
            <div className="w-11 text-center border-l border-[var(--color-wc-gold)]/40">{team.played}</div>
            <div className="w-11 text-center border-l border-[var(--color-wc-gold)]/40" dir="ltr">
              {team.gd > 0 ? `+${team.gd}` : team.gd}
            </div>
            <div className="w-14 flex justify-center items-center">
              <div className="w-8 h-8 rounded-full border-[1.5px] border-[var(--color-wc-gold)] flex justify-center items-center font-black text-[var(--color-wc-text-gold)] bg-black/10">
                {team.pts}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface MatchCardProps {
  match: Match;
  delay?: number;
}

const MatchCard: React.FC<MatchCardProps> = ({ match, delay = 0 }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-[var(--color-wc-green)] border border-[var(--color-wc-gold)] rounded-xl p-4 shadow-lg"
    >
      <div className="flex justify-center items-center gap-4">
        <div className="flex items-center gap-3 w-[140px] justify-end font-bold text-white text-sm sm:text-base">
          <span className="text-right leading-tight">{match.teamA.name}</span>
          <img src={`https://flagcdn.com/w40/${match.teamA.code}.png`} className="w-8 h-8 rounded-full object-cover border border-[var(--color-wc-gold)] shrink-0" alt={match.teamA.name} />
        </div>
        
        <div className="bg-[var(--color-wc-dark-red)] px-4 py-2 rounded-full border border-[var(--color-wc-gold)] flex items-center gap-3 text-xl font-black text-[var(--color-wc-text-gold)] shrink-0">
          {match.pensA !== null && (
            <span className="text-xs text-white font-normal">({match.pensA})</span>
          )}
          <span>{match.scoreA}</span>
          <span className="text-white/50">-</span>
          <span>{match.scoreB}</span>
          {match.pensB !== null && (
            <span className="text-xs text-white font-normal">({match.pensB})</span>
          )}
        </div>

        <div className="flex items-center gap-3 w-[140px] justify-start font-bold text-white text-sm sm:text-base">
          <img src={`https://flagcdn.com/w40/${match.teamB.code}.png`} className="w-8 h-8 rounded-full object-cover border border-[var(--color-wc-gold)] shrink-0" alt={match.teamB.name} />
          <span className="text-left leading-tight">{match.teamB.name}</span>
        </div>
      </div>
      
      {(match.date || match.stadium) && (
        <div className="text-center text-xs text-white/70 mt-3 pt-2 border-t border-[var(--color-wc-gold)]/20">
          {match.date && <span>📅 {match.date} &nbsp; | &nbsp; </span>}
          {match.stadium && <span>📍 {match.stadium}</span>}
        </div>
      )}
    </motion.div>
  );
}
