import { Team, TeamStanding, Match, TournamentState } from './types';
import { initialGroups, groupSchedules } from './data';

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

export function simulateMatch(teamA: Team, teamB: Team, isKnockout = false): { goalsA: number, goalsB: number, pensA: number | null, pensB: number | null } {
  let chanceA = (teamA.att - teamB.def) + (Math.random() * 30 - 15);
  let chanceB = (teamB.att - teamA.def) + (Math.random() * 30 - 15);

  let goalsA = 0, goalsB = 0;
  if(chanceA > 20) goalsA = Math.floor(Math.random() * 3) + 2;
  else if(chanceA > 5) goalsA = Math.floor(Math.random() * 2) + 1;
  else if(chanceA > -10) goalsA = Math.floor(Math.random() * 2);

  if(chanceB > 20) goalsB = Math.floor(Math.random() * 3) + 2;
  else if(chanceB > 5) goalsB = Math.floor(Math.random() * 2) + 1;
  else if(chanceB > -10) goalsB = Math.floor(Math.random() * 2);

  if(Math.random() > 0.90) { goalsA++; goalsB += 2; }

  let pensA = null, pensB = null;
  if (isKnockout && goalsA === goalsB) {
    pensA = Math.floor(Math.random() * 5) + 3;
    pensB = Math.floor(Math.random() * 5) + 3;
    while(pensA === pensB) { pensA++; pensB += Math.floor(Math.random()*2); }
  }

  return { goalsA, goalsB, pensA, pensB };
}

function getWinner(match: Match): Team {
  if (match.scoreA > match.scoreB) return match.teamA;
  if (match.scoreB > match.scoreA) return match.teamB;
  if (match.pensA! > match.pensB!) return match.teamA;
  return match.teamB;
}

export function runFullSimulation(): TournamentState {
  const groups: Record<string, TeamStanding[]> = {};
  const groupMatches: Record<string, Match[]> = {};
  const thirdsPool: TeamStanding[] = [];

  // 1. Group Stage
  for (const g in initialGroups) {
    const teams: TeamStanding[] = initialGroups[g].map(t => ({...t, group: g, played:0, gf:0, ga:0, gd:0, pts:0}));
    groupMatches[g] = [];

    const schedule = groupSchedules[g];
    schedule.forEach((matchInfo) => {
      const t1 = teams[matchInfo.t1];
      const t2 = teams[matchInfo.t2];
      const res = simulateMatch(t1, t2);

      t1.played++; t2.played++;
      t1.gf += res.goalsA; t1.ga += res.goalsB;
      t2.gf += res.goalsB; t2.ga += res.goalsA;

      if(res.goalsA > res.goalsB) t1.pts += 3;
      else if(res.goalsB > res.goalsA) t2.pts += 3;
      else { t1.pts++; t2.pts++; }

      groupMatches[g].push({
        id: generateId(),
        teamA: t1, teamB: t2, scoreA: res.goalsA, scoreB: res.goalsB, pensA: null, pensB: null,
        date: matchInfo.date, stadium: matchInfo.stadium,
        stage: `المجموعة ${g}`
      });
    });

    teams.forEach(t => t.gd = t.gf - t.ga);
    teams.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
    groups[g] = teams;
    thirdsPool.push(teams[2]);
  }

  // 2. Determine Best Thirds
  thirdsPool.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
  const bestThirds = thirdsPool.slice(0, 8);
  const bestThirdsNames = bestThirds.map(t => t.name);

  for (const g in groups) {
    groups[g].forEach((team, index) => {
      if (index < 2) team.status = 'top2';
      else if (index === 2 && bestThirdsNames.includes(team.name)) team.status = 'best3';
      else team.status = 'eliminated';
    });
  }

  // 3. Knockout Stage Pairings (Ro32)
  const firsts: Record<string, TeamStanding> = {};
  const seconds: Record<string, TeamStanding> = {};
  for(const g in groups) { 
    firsts[g] = groups[g][0]; 
    seconds[g] = groups[g][1]; 
  }
  
  const ro32Pairings: {t1: Team, t2: Team}[] = [
    { t1: firsts['C'], t2: seconds['F'] }, { t1: firsts['F'], t2: seconds['C'] },
    { t1: firsts['K'], t2: seconds['L'] }, { t1: firsts['L'], t2: seconds['K'] },
    { t1: seconds['A'], t2: seconds['B'] }, { t1: seconds['I'], t2: seconds['E'] },
    { t1: seconds['D'], t2: seconds['G'] }, { t1: seconds['H'], t2: seconds['J'] }
  ];

  const hosts = [firsts['A'], firsts['B'], firsts['E'], firsts['I'], firsts['D'], firsts['G'], firsts['H'], firsts['J']];
  const availableThirds = [...bestThirds];

  hosts.forEach(host => {
    const matchIdx = availableThirds.findIndex(t => t.group !== host.group);
    if (matchIdx !== -1) {
      ro32Pairings.push({ t1: host, t2: availableThirds[matchIdx] });
      availableThirds.splice(matchIdx, 1);
    } else if(availableThirds.length > 0) {
      ro32Pairings.push({ t1: host, t2: availableThirds[0] });
      availableThirds.splice(0, 1);
    }
  });

  // Simulate Ro32
  const ro32: Match[] = ro32Pairings.map(p => {
    const res = simulateMatch(p.t1, p.t2, true);
    return {
      id: generateId(),
      teamA: p.t1, teamB: p.t2, scoreA: res.goalsA, scoreB: res.goalsB, pensA: res.pensA, pensB: res.pensB,
      stage: 'دور الـ 32'
    };
  });

  // Simulate Ro16
  const ro16: Match[] = [];
  for (let i = 0; i < 16; i += 2) {
    const t1 = getWinner(ro32[i]);
    const t2 = getWinner(ro32[i+1]);
    const res = simulateMatch(t1, t2, true);
    ro16.push({
      id: generateId(),
      teamA: t1, teamB: t2, scoreA: res.goalsA, scoreB: res.goalsB, pensA: res.pensA, pensB: res.pensB,
      stage: 'دور الـ 16'
    });
  }

  // Simulate QF
  const qf: Match[] = [];
  for (let i = 0; i < 8; i += 2) {
    const t1 = getWinner(ro16[i]);
    const t2 = getWinner(ro16[i+1]);
    const res = simulateMatch(t1, t2, true);
    qf.push({
      id: generateId(),
      teamA: t1, teamB: t2, scoreA: res.goalsA, scoreB: res.goalsB, pensA: res.pensA, pensB: res.pensB,
      stage: 'ربع النهائي'
    });
  }

  // Simulate SF
  const sf: Match[] = [];
  for (let i = 0; i < 4; i += 2) {
    const t1 = getWinner(qf[i]);
    const t2 = getWinner(qf[i+1]);
    const res = simulateMatch(t1, t2, true);
    sf.push({
      id: generateId(),
      teamA: t1, teamB: t2, scoreA: res.goalsA, scoreB: res.goalsB, pensA: res.pensA, pensB: res.pensB,
      stage: 'نصف النهائي'
    });
  }

  // Simulate Final
  const t1 = getWinner(sf[0]);
  const t2 = getWinner(sf[1]);
  const finalRes = simulateMatch(t1, t2, true);
  const finalMatch: Match = {
    id: generateId(),
    teamA: t1, teamB: t2, scoreA: finalRes.goalsA, scoreB: finalRes.goalsB, pensA: finalRes.pensA, pensB: finalRes.pensB,
    stage: 'النهائي'
  };

  const champion = getWinner(finalMatch);

  return {
    groups,
    groupMatches,
    knockout: {
      ro32,
      ro16,
      qf,
      sf,
      final: [finalMatch],
      champion
    }
  };
}
