/** Generic competition utilities. These do not mutate the playable career world. */
export interface Pairing { round:number; homeClubId:string; awayClubId:string }
export interface Standing { clubId:string; points:number; goalsFor:number; goalsAgainst:number; wins:number }
export interface CompletedFixture { homeClubId:string; awayClubId:string; homeScore:number; awayScore:number }
export interface PointsRules { win:number; draw:number; loss:number }
export interface MovementRules { directPlaces:number; playoffPlaces:number }
export interface MovementResult { promoted:string[]; relegated:string[] }

/** Circle scheduling for any number of unique clubs, with a bye for odd numbers. */
export function roundRobin(clubIds:readonly string[], legs:number):Pairing[] {
 if(new Set(clubIds).size!==clubIds.length||clubIds.length<2||!Number.isInteger(legs)||legs<1) throw Error('Invalid clubs or number of legs');
 const rotation:(string|null)[]=[...clubIds];if(rotation.length%2)rotation.push(null);
 const rounds=rotation.length-1, perLeg:Pairing[]=[];
 for(let round=0;round<rounds;round++){
  for(let i=0;i<rotation.length/2;i++){
   let home=rotation[i],away=rotation[rotation.length-1-i];if(home===null||away===null)continue;
   if((round+i)%2)[home,away]=[away,home];
   perLeg.push({round:round+1,homeClubId:home,awayClubId:away});
  }
  rotation.splice(1,0,rotation.pop()!);
 }
 return Array.from({length:legs},(_,leg)=>perLeg.map(f=>({round:f.round+leg*rounds,homeClubId:leg%2?f.awayClubId:f.homeClubId,awayClubId:leg%2?f.homeClubId:f.awayClubId}))).flat();
}

/** Stable tie-breaks: points, goal difference, goals scored, wins, club ID. */
export function standings(clubIds:readonly string[],fixtures:readonly CompletedFixture[],rules:PointsRules):Standing[]{
 if(new Set(clubIds).size!==clubIds.length)throw Error('Duplicate club ID');
 const rows=new Map(clubIds.map(clubId=>[clubId,{clubId,points:0,goalsFor:0,goalsAgainst:0,wins:0}]));
 for(const f of fixtures){const home=rows.get(f.homeClubId),away=rows.get(f.awayClubId);if(!home||!away||home===away||!Number.isInteger(f.homeScore)||!Number.isInteger(f.awayScore)||f.homeScore<0||f.awayScore<0)throw Error('Invalid fixture');
  home.goalsFor+=f.homeScore;home.goalsAgainst+=f.awayScore;away.goalsFor+=f.awayScore;away.goalsAgainst+=f.homeScore;
  if(f.homeScore===f.awayScore){home.points+=rules.draw;away.points+=rules.draw;}
  else if(f.homeScore>f.awayScore){home.points+=rules.win;away.points+=rules.loss;home.wins++;}
  else{away.points+=rules.win;home.points+=rules.loss;away.wins++;}
 }
 return [...rows.values()].sort((a,b)=>b.points-a.points||(b.goalsFor-b.goalsAgainst)-(a.goalsFor-a.goalsAgainst)||b.goalsFor-a.goalsFor||b.wins-a.wins||(a.clubId<b.clubId?-1:a.clubId>b.clubId?1:0));
}
/** Apply configured direct movement and externally determined playoff winners.
 * Playoff matches themselves are deliberately not implemented here. */
export function tierMovement(upper:readonly string[],lower:readonly string[],rules:MovementRules,playoffWinners:readonly string[]):MovementResult{
 const {directPlaces,playoffPlaces}=rules;
 if(!Number.isInteger(directPlaces)||!Number.isInteger(playoffPlaces)||directPlaces<0||playoffPlaces<0||directPlaces+playoffPlaces>Math.min(upper.length,lower.length))throw Error('Invalid movement rules');
 if(new Set([...upper,...lower]).size!==upper.length+lower.length)throw Error('Club appears in multiple positions');
 if(playoffWinners.length!==playoffPlaces||new Set(playoffWinners).size!==playoffWinners.length||playoffWinners.some(id=>!lower.slice(directPlaces).includes(id)))throw Error('Invalid playoff winners');
 return {promoted:[...lower.slice(0,directPlaces),...playoffWinners],relegated:upper.slice(upper.length-directPlaces-playoffPlaces)};
}
