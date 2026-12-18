import { generateWorld } from '../data/worldGenerator.js';
import { calculateOverall } from '../simulation/overall.js';
import type { StaffRatings } from '../data/types.js';

const world = generateWorld();
const select = document.querySelector<HTMLSelectElement>('#club')!;
const title = document.querySelector<HTMLElement>('#club-title')!;
const squad = document.querySelector<HTMLTableSectionElement>('#squad')!;
const staff = document.querySelector<HTMLTableSectionElement>('#staff')!;
const summary = document.querySelector<HTMLElement>('#summary')!;
for (const id of world.league.clubs) {
  const option = document.createElement('option'); option.value = id; option.textContent = world.clubs[id].name; select.append(option);
}
function row(cells: string[]): HTMLTableRowElement {
  const tr = document.createElement('tr');
  for (const value of cells) { const td = document.createElement('td'); td.textContent=value; tr.append(td); }
  return tr;
}
function render() {
  const club = world.clubs[select.value];
  title.textContent = club.name;
  summary.textContent = `${world.league.name} · ${club.squad.length} players · ${club.staff.length} staff · ${world.season.fixtures.length} league fixtures`;
  squad.replaceChildren(); staff.replaceChildren();
  for (const id of club.squad) {
    const p = world.players[id];
    squad.append(row([p.name, String(Math.round(p.age)),p.primaryPosition,String(Math.round(calculateOverall(p.attributes,p.primaryPosition))),String(Math.round(p.potentialAbility))]));
  }
  for (const id of club.staff) {
    const s=world.staff[id];
    const entries = Object.entries(s.ratings) as [keyof StaffRatings,number][];
    const ratings = entries.filter(([key])=>key!=='reputation').map(([key,value])=>`${key.replace(/([A-Z])/g,' $1')}: ${Math.round(value)}`).join(' · ');
    staff.append(row([s.name,s.role.replace(/-/g,' '),ratings]));
  }
}
select.addEventListener('change',render); render();
