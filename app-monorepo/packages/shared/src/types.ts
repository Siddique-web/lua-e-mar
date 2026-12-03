export type Zone='Salao'|'Lounge'|'VIP'|'Terraco'|'Kids';
export type Category='Matcha'|'Cafetaria'|'Pastelaria'|'Salgados'|'Pratos'|'Combos';
export interface MenuItem{id:string;name:string;desc:string;price:number;cat:Category;tags:string[];available:boolean;extras?:{name:string;price:number}[]}
export interface CartLine{item:MenuItem;qty:number;note:string}
export type OrderStatus='Recebido'|'Em Preparação'|'A Caminho da Mesa'|'Entregue';
export type Payment='M-Pesa'|'e-Mola'|'Cartão/POS'|'Numerário';
export interface Order{id:string;table:string;zone:Zone;lines:CartLine[];total:number;status:OrderStatus;payment:Payment;createdAt:number}
export type CallReason='Atendimento na Mesa'|'Pedir a Conta'|'Água / Gelo'|'Talheres / Guardanapos'|'Dúvida sobre o Menu';
export interface WaiterCall{id:string;table:string;zone:Zone;reason:CallReason;createdAt:number;resolved:boolean}
export interface TableZone{id:Zone;name:string;mood:string;capacity:number}
export interface LoyaltyAccount{phone:string;points:number}
export interface SpinReward{label:string;points:number}
export interface KitchenTicket{orderId:string;table:string;items:string[];elapsedMin:number}
