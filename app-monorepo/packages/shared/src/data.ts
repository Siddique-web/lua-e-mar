import {MenuItem,TableZone} from './types';
export const ZONES:TableZone[]=[
{id:'Salao',name:'Salão & Booths',mood:'Sofás verde-menta, madeira clara e janelas amplas.',capacity:60},
{id:'Lounge',name:'Lounge Conforto',mood:'Poltronas cremes com almofadas Lua e Mar.',capacity:20},
{id:'VIP',name:'Mesa Redonda VIP',mood:'Ideal para grupos e celebrações.',capacity:12},
{id:'Terraco',name:'Terraço Panorâmico',mood:'Relva, poltronas brancas e vista aberta.',capacity:40},
{id:'Kids',name:'Área Kids',mood:'Espaço reservado atrás de vidro fosco.',capacity:16}];
const m=(id:string,name:string,price:number,cat:any,tags:string[]=[],desc=''):MenuItem=>({id,name,desc,price,cat,tags,available:true});
export const MENU:MenuItem[]=[
m('m1','Matcha Morango',380,'Matcha',['Novo','Mais Pedido'],'Matcha cremoso com morango.'),
m('m2','Matcha Manga',380,'Matcha',['Novo']),m('m3','Matcha Blueberry',380,'Matcha'),m('m4','Matcha Maracujá',380,'Matcha'),
m('c1','Café Gelado',220,'Cafetaria',['Mais Pedido']),m('c2','Cappuccino',180,'Cafetaria'),
m('p1','Bolo Red Velvet',260,'Pastelaria',['Doce','Ideal p/ Partilhar']),m('p2','Bolo de Cenoura com Chocolate',240,'Pastelaria',['Doce']),m('p3','Donut Glaceado',120,'Pastelaria',['Doce']),
m('s1','Rissóis (4un)',200,'Salgados',['Salgado','Ideal p/ Partilhar']),m('s2','Pastel de Nata',90,'Salgados'),
m('r1','Camarões Grelhados',950,'Pratos',['Salgado','Mais Pedido'],'Camarões grelhados com acompanhamento.'),
m('b1','Combo Tarde (Bolo + Matcha)',590,'Combos',['Novo'])];
