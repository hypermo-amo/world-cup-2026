export interface Team {
  name: string;
  code: string;
  att: number;
  def: number;
  group?: string;
}

export interface TeamStanding extends Team {
  played: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  status?: 'top2' | 'best3' | 'eliminated';
}

export interface Match {
  id: string;
  teamA: Team;
  teamB: Team;
  scoreA: number;
  scoreB: number;
  pensA: number | null;
  pensB: number | null;
  date?: string;
  stadium?: string;
  stage?: string;
}

export interface TournamentState {
  groups: Record<string, TeamStanding[]>;
  groupMatches: Record<string, Match[]>;
  knockout: {
    ro32: Match[];
    ro16: Match[];
    qf: Match[];
    sf: Match[];
    final: Match[];
    champion: Team | null;
  };
}
