// ROS Draft — shared mock data
// Coastal Premier League · 5 teams, 10 roster slots each
// 2 icon rounds (premium) + 8 snake rounds = 10 picks per team · 50 total

window.LEAGUE = {
  name: 'Coastal Premier League',
  season: '2026 Summer Draft',
  phase: 'normal', // pending | icon | normal | paused | complete
  round: 4,
  pickInRound: 2,
  overallPick: 17,
  totalPicks: 50,
  iconRounds: 2,
  rosterSize: 10,
  direction: 'reverse', // forward | reverse (snake)
  pickSeconds: 60,
};

// Team colors mapped to tokens
window.TEAMS = [
  { id: 'HRB', name: 'Harbor Rangers',    short: 'HRB', color: 'var(--t-1)', captain: 'Diego Alarcón',   cap: '#FF5A5F' },
  { id: 'NPT', name: 'North Pier Tigers',  short: 'NPT', color: 'var(--t-2)', captain: 'Kenji Watanabe',  cap: '#3B82F6' },
  { id: 'DNR', name: 'Dune Raiders',       short: 'DNR', color: 'var(--t-3)', captain: 'Samir Haddad',    cap: '#A78BFA' },
  { id: 'GLF', name: 'Gulf United',        short: 'GLF', color: 'var(--t-4)', captain: 'Léa Moreau',      cap: '#F59E0B' },
  { id: 'SAL', name: 'Salt Lake Marauders',short: 'SAL', color: 'var(--t-5)', captain: 'Priya Ramanathan',cap: '#10B981' },
];

// Players — rich pool so captain page feels real.
// position: GK | DF | MF | FW
// icon: true for premium/icon-round players
const rawPlayers = [
  // ICON players (10+ so there's overflow even after icon rounds)
  ['Rafael Duarte','FW',true,29,'BRA'],
  ['Oskar Lindqvist','MF',true,27,'SWE'],
  ['Marco Ferretti','DF',true,31,'ITA'],
  ['Aliou Ndiaye','FW',true,25,'SEN'],
  ['Hiro Tanaka','MF',true,28,'JPN'],
  ['Jens Vermeer','GK',true,32,'NED'],
  ['Camilo Rojas','FW',true,26,'COL'],
  ['Étienne Bouchard','MF',true,24,'FRA'],
  ['Mattia Greco','DF',true,30,'ITA'],
  ['Dele Adebayo','FW',true,27,'NGA'],
  // Regular pool
  ['Luca Bianchi','DF',false,23,'ITA'],
  ['Tomás Ribeiro','MF',false,22,'POR'],
  ['Ilya Sokolov','FW',false,24,'RUS'],
  ['Andreas Holm','GK',false,29,'DEN'],
  ['Nikola Petrov','DF',false,26,'BUL'],
  ['Omar El-Sayed','MF',false,25,'EGY'],
  ['Finn Callahan','FW',false,21,'IRL'],
  ['Leo Marchetti','DF',false,28,'ITA'],
  ['Kwame Osei','FW',false,23,'GHA'],
  ['Reza Khorasani','MF',false,27,'IRN'],
  ['Pablo Ortega','DF',false,30,'ESP'],
  ['Jakob Weiss','GK',false,25,'GER'],
  ['Mateusz Nowak','MF',false,24,'POL'],
  ['Arjun Iyer','FW',false,22,'IND'],
  ['Bruno Santos','DF',false,28,'BRA'],
  ['Youssef Bakr','MF',false,26,'MAR'],
  ['Viktor Horvat','FW',false,27,'CRO'],
  ['Sean Murphy','DF',false,24,'IRL'],
  ['Daichi Mori','MF',false,25,'JPN'],
  ['Emilio Vargas','FW',false,23,'MEX'],
  ['Noé Cissé','DF',false,29,'CIV'],
  ['Gustav Larsen','GK',false,31,'NOR'],
  ['Felipe Aguilar','MF',false,22,'CHL'],
  ['Ravi Chandran','DF',false,26,'IND'],
  ['Keanu Iosefa','FW',false,25,'NZL'],
  ['Mathis Dupont','MF',false,23,'FRA'],
  ['Dmitri Volkov','DF',false,28,'RUS'],
  ['Aaron Whitfield','FW',false,24,'USA'],
  ['Rasmus Kjær','GK',false,27,'DEN'],
  ['Ibrahim Toure','MF',false,26,'MLI'],
  ['Nico Fischer','DF',false,22,'GER'],
  ['Teo Álvarez','FW',false,25,'ARG'],
  ['Park Min-ho','MF',false,24,'KOR'],
  ['Giorgio Conti','DF',false,30,'ITA'],
  ['Yusuf Demir','FW',false,23,'TUR'],
  ['Henrik Søndergaard','MF',false,28,'DEN'],
  ['Aymeric Laurent','DF',false,26,'FRA'],
  ['Kofi Mensah','FW',false,21,'GHA'],
  ['Stefan Marković','GK',false,29,'SRB'],
];

window.PLAYERS = rawPlayers.map((p, i) => ({
  id: 'P' + String(i+1).padStart(3,'0'),
  name: p[0], position: p[1], icon: p[2], age: p[3], nation: p[4],
  // deterministic initials-based avatar tint
  tint: ['#FF5A5F','#3B82F6','#A78BFA','#F59E0B','#10B981','#06B6D4','#EC4899','#84CC16'][i % 8],
}));

// Build the picks log up to the "current" moment.
// Order: initial draw HRB, NPT, DNR, GLF, SAL. Snake reverses every round.
// Rounds 1-2 = icon rounds (each captain picks 1 icon player per round).
// Rounds 3+ = normal draft.
(function(){
  const order = ['HRB','NPT','DNR','GLF','SAL'];
  const picks = [];
  const icons = window.PLAYERS.filter(p => p.icon);
  const regs = window.PLAYERS.filter(p => !p.icon);
  let iconIdx = 0, regIdx = 0;

  for (let r = 1; r <= 4; r++) {
    const seq = r % 2 === 1 ? order : [...order].reverse();
    const isIcon = r <= 2;
    for (let i = 0; i < seq.length; i++) {
      // Stop at round 4, pick 1 — so the NEXT pick (pick 17) is live.
      if (r === 4 && i >= 1) break;
      const teamId = seq[i];
      const player = isIcon ? icons[iconIdx++] : regs[regIdx++];
      picks.push({
        overall: picks.length + 1,
        round: r,
        inRound: i + 1,
        teamId,
        playerId: player.id,
        isIcon,
        auto: false,
        ts: Date.now() - (50 - picks.length) * 45000,
      });
    }
  }
  // Inject one auto-pick for storytelling variety
  picks[8].auto = true;

  window.PICKS = picks;
  window.AVAILABLE_PLAYERS = window.PLAYERS.filter(p => !picks.find(x => x.playerId === p.id));
})();

// "Now picking" = team whose turn it is given snake direction, round 4, pick 2.
// Round 4 is even → reverse order [SAL, GLF, DNR, NPT, HRB] → pick 2 = GLF.
window.NOW_PICKING = 'GLF';
window.ON_DECK = 'DNR';

// Current batch shown on captain/public views — first 8 of available
window.CURRENT_BATCH = window.AVAILABLE_PLAYERS.slice(0, 8);

// Chat messages
window.CHAT = [
  { id: 1, user: 'ref_mike', role: 'mod',     text: 'Welcome to the 2026 draft — keep it clean.', mins: 42 },
  { id: 2, user: 'harbor_fan', role: 'viewer', text: 'Let\'s goooo Rangers 🔥', mins: 38 },
  { id: 3, user: 'NPT_cap',  role: 'captain',  text: 'Solid icon round so far', mins: 31 },
  { id: 4, user: 'dune_raid', role: 'viewer',  text: 'Wait — that auto-pick was wild', mins: 18 },
  { id: 5, user: 'gulf_boss', role: 'captain', text: 'GK pool is thin, watch out', mins: 9 },
  { id: 6, user: 'salt_fan',  role: 'viewer',  text: 'Who\'s got Ferretti on their board?', mins: 3 },
  { id: 7, user: 'ref_mike',  role: 'mod',     text: 'Timer set to 60s for round 4.', mins: 1 },
];
