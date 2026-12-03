import {useState,useSyncExternalStore} from 'react';
import {View,Text,Pressable,FlatList,StyleSheet,useWindowDimensions} from 'react-native';
import {SafeAreaView,SafeAreaProvider} from 'react-native-safe-area-context';
import {store,mzn,isNight,cartTotal,CartLine,CallReason} from '@lm/shared';
const R:CallReason[]=['Atendimento na Mesa','Pedir a Conta','Água / Gelo'];
function Home(){
 const s=useSyncExternalStore(store.subscribe,store.get);const {width}=useWindowDimensions();const cols=width>=700?2:1;
 const [night,setNight]=useState(isNight());const [cart,setCart]=useState<CartLine[]>([]);const [staff,setStaff]=useState(false);
 const c=night?{bg:'#091622',sf:'#102334',tx:'#e8f1f0',ac:'#76C7B3'}:{bg:'#F6F3EC',sf:'#fff',tx:'#12303a',ac:'#4D9A88'};
 const add=(i:any)=>setCart(p=>[...p,{item:i,qty:1,note:''}]);
 const send=()=>{store.placeOrder({id:'P'+Date.now().toString().slice(-6),table:'M01',zone:'Salao',lines:cart,total:cartTotal(cart),status:'Recebido',payment:'M-Pesa',createdAt:Date.now()});setCart([])};
 const B=({t,f}:{t:string;f:()=>void})=><Pressable onPress={f} style={[st.b,{backgroundColor:c.ac}]}><Text style={{color:'#fff',fontWeight:'700'}}>{t}</Text></Pressable>;
 return <SafeAreaView style={{flex:1,backgroundColor:c.bg}}>
 <View style={st.h}><Text style={{color:c.tx,fontSize:24,fontWeight:'800'}}>Lua e Mar</Text><B t={night?'Modo Mar':'Modo Lua'} f={()=>setNight(!night)}/><B t={staff?'Cliente':'Equipa'} f={()=>setStaff(!staff)}/></View>
 {!staff?<><FlatList key={cols} numColumns={cols} data={s.menu.filter(m=>m.available)} keyExtractor={m=>m.id} contentContainerStyle={{padding:12}} renderItem={({item})=><View style={[st.card,{backgroundColor:c.sf,flex:1}]}><Text style={{color:c.tx,fontWeight:'700'}}>{item.name}</Text><Text style={{color:c.tx}}>{mzn(item.price)}</Text><B t="Adicionar" f={()=>add(item)}/></View>}/>
  <View style={{padding:12,gap:8}}><Text style={{color:c.tx}}>Carrinho: {cart.length} · {mzn(cartTotal(cart))}</Text>{cart.length>0&&<B t="Enviar pedido" f={send}/>}{R.map(r=><B key={r} t={'🔔 '+r} f={()=>store.call({id:'C'+Date.now(),table:'M01',zone:'Salao',reason:r,createdAt:Date.now(),resolved:false})}/>)}</View></>
 :<FlatList data={[...s.calls.filter(x=>!x.resolved).map(x=>({k:x.id,t:`Mesa ${x.table}: ${x.reason}`,f:()=>store.resolve(x.id)})),...s.orders.filter(o=>o.status!=='Entregue').map(o=>({k:o.id,t:`Pedido ${o.id} · ${o.status}`,f:()=>store.setStatus(o.id,o.status==='Recebido'?'Em Preparação':o.status==='Em Preparação'?'A Caminho da Mesa':'Entregue')}))]} keyExtractor={x=>x.k} contentContainerStyle={{padding:12}} renderItem={({item})=><View style={[st.card,{backgroundColor:c.sf}]}><Text style={{color:c.tx}}>{item.t}</Text><B t="Avançar / Resolver" f={item.f}/></View>}/>}
 </SafeAreaView>}
export default()=><SafeAreaProvider><Home/></SafeAreaProvider>;
const st=StyleSheet.create({h:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',padding:12,gap:8},card:{padding:14,borderRadius:16,margin:6,gap:6},b:{minHeight:44,paddingHorizontal:16,borderRadius:999,alignItems:'center',justifyContent:'center'}});
