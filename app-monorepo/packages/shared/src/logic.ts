import {CartLine,MenuItem,SpinReward,Zone} from './types';
import {MENU} from './data';
export const mzn=(n:number)=>new Intl.NumberFormat('pt-MZ',{style:'currency',currency:'MZN',maximumFractionDigits:0}).format(n);
export const cartTotal=(l:CartLine[])=>l.reduce((s,x)=>s+x.item.price*x.qty,0);
export const isNight=(d=new Date())=>{const t=d.getHours()+d.getMinutes()/60;return t<7||t>=17.5};
export function upsell(cart:CartLine[]):MenuItem[]{
 const cats=new Set(cart.map(l=>l.item.cat));const ids=new Set(cart.map(l=>l.item.id));
 const want:string[]=[];
 if(cats.has('Pastelaria')||cats.has('Salgados'))want.push('Matcha','Cafetaria');
 if(cats.has('Pratos'))want.push('Pastelaria','Cafetaria');
 return MENU.filter(i=>want.includes(i.cat)&&!ids.has(i.id)&&i.available).slice(0,3)}
export const pointsFor=(total:number)=>Math.floor(total/50);
export const REWARDS:SpinReward[]=[{label:'+10 Conchas',points:10},{label:'+25 Luas',points:25},{label:'Café grátis',points:40},{label:'+5 Conchas',points:5},{label:'Sobremesa -20%',points:30}];
export const spin=():SpinReward=>REWARDS[Math.floor(Math.random()*REWARDS.length)];
export const parseTable=(q:string):{table:string;zone:Zone}=>{const p=new URLSearchParams(q);return{table:p.get('table')||'M01',zone:(p.get('zone')as Zone)||'Salao'}};
