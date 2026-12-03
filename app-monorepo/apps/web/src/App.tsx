import {useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties} from 'react';
import {createPortal} from 'react-dom';
import gsap from 'gsap';
import {
  store, ZONES, mzn, cartTotal, upsell, pointsFor, spin, isNight, parseTable,
  CartLine, MenuItem, Payment, CallReason, Zone, Category, Order,
} from '@lm/shared';

const useS = () => useSyncExternalStore(store.subscribe, store.get);
const CATS: Category[] = ['Matcha', 'Cafetaria', 'Pastelaria', 'Salgados', 'Pratos', 'Combos'];
const REASONS: CallReason[] = ['Atendimento na Mesa', 'Pedir a Conta', 'Água / Gelo', 'Talheres / Guardanapos', 'Dúvida sobre o Menu'];
const STEPS = ['Recebido', 'Em Preparação', 'A Caminho da Mesa', 'Entregue'] as const;
const BLURB: Record<Category, string> = {
  Matcha: 'Batido na hora, cremoso e fresco.',
  Cafetaria: 'Café servido direto na mesa.',
  Pastelaria: 'Feito na pastelaria, no próprio dia.',
  Salgados: 'Crocante, bom para partilhar.',
  Pratos: 'Grelhado e servido quente.',
  Combos: 'A combinação da casa.',
};
const PHOTOS: Record<string, string> = {
  m1: '/casa/matchas.webp',
  m2: '/casa/matchas.webp',
  m3: '/casa/matchas.webp',
  m4: '/casa/bancada.webp',
  c1: '/casa/cartaz.webp',
  c2: '/casa/cartaz.webp',
  p1: '/casa/cartaz.webp',
  p2: '/casa/cartaz.webp',
  p3: '/casa/cartaz.webp',
  s1: '/casa/terraco.webp',
  s2: '/casa/terraco.webp',
  r1: '/casa/cartaz.webp',
  b1: '/casa/ementa.webp',
};
const ZONE_PHOTO: Record<Zone, string> = {
  Salao: '/casa/salao.webp',
  Lounge: '/casa/lounge.webp',
  VIP: '/casa/vip.webp',
  Terraco: '/casa/terraco.webp',
  Kids: '/casa/kids.webp',
};

function photo(item: MenuItem) {
  return PHOTOS[item.id] ?? '/casa/cartaz.webp';
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function LocalShow() {
  const slides = ZONES.map(z => ({src: ZONE_PHOTO[z.id], name: z.name}));
  const [i, setI] = useState(0);
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWarm(true);
      return;
    }
    const t = window.setInterval(() => setI(n => (n + 1) % slides.length), 4000);
    const warmUp = window.setTimeout(() => setWarm(true), 1600);
    return () => {
      window.clearInterval(t);
      window.clearTimeout(warmUp);
    };
  }, [slides.length]);
  return (
    <div className="hero-poster local-show" aria-roledescription="carrossel" aria-label="Fotos do local">
      {slides.map((s, n) => {
        const on = n === i;
        const loaded = warm || on || n === (i + 1) % slides.length;
        return (
          <figure key={s.src} className={'show-slide' + (on ? ' on' : '')} style={loaded ? {backgroundImage: 'url(' + s.src + ')'} : undefined} aria-hidden={!on}>
            {loaded && <img src={s.src} alt={on ? s.name : ''} width={768} height={1024} decoding="async" fetchPriority={n === 0 ? 'high' : 'low'}/>}
            <figcaption>{s.name}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

function Tear() {
  return (
    <svg className="tear" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 38 L28 16 L52 36 L78 12 L108 34 L136 16 L168 38 L198 14 L232 36 L266 18 L300 40 L338 14 L376 36 L414 16 L452 38 L492 14 L530 36 L570 18 L610 40 L650 14 L690 36 L730 18 L770 40 L812 16 L852 36 L892 18 L932 40 L974 14 L1014 36 L1054 18 L1096 40 L1136 16 L1176 36 L1216 18 L1256 40 L1296 16 L1336 36 L1376 18 L1410 34 L1440 22 L1440 70 L0 70 Z"/>
    </svg>
  );
}

const delay = (i: number) => ({'--i': i} as CSSProperties);

function useScrollReveal() {
  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.rise, .zoom-photo'));
    const view = window.innerHeight;
    const seen = (n: HTMLElement) => {
      const r = n.getBoundingClientRect();
      return r.top < view * 0.92 && r.bottom > 40;
    };
    if (reduce) nodes.forEach(n => n.classList.add('in'));
    else nodes.forEach(n => { if (seen(n)) n.classList.add('in'); });
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -6% 0px'});
    nodes.forEach(n => { if (!n.classList.contains('in')) io.observe(n); });
    return () => io.disconnect();
  });
}

function FoodCard({item, onAdd, index = 0}: {item: MenuItem; onAdd: () => void; index?: number}) {
  const pic = photo(item);
  const add = () => { if (item.available) onAdd(); };
  return (
    <article
      className={'food-card rise' + (item.available ? ' is-add' : ' sold')}
      style={delay(index)}
      onClick={add}
      onKeyDown={e => { if (item.available && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); add(); } }}
      role={item.available ? 'button' : undefined}
      tabIndex={item.available ? 0 : undefined}
      aria-label={item.available ? 'Adicionar ' + item.name : item.name + ', esgotado'}
    >
      <div className="food-photo">
        <img className="zoom-photo" src={pic} alt="" width={768} height={1024} loading="lazy" decoding="async"/>
      </div>
      {item.tags[0] && <span className="pill">{item.tags[0]}</span>}
      <h3>{item.name}</h3>
      <p>{item.desc || BLURB[item.cat]}</p>
      <div className="food-buy">
        <b>{mzn(item.price)}</b>
        {item.available
          ? <span className="arrow" aria-hidden="true"><Arrow/></span>
          : <span className="sold-label">Esgotado</span>}
      </div>
    </article>
  );
}

export default function App() {
  const [mode, setMode] = useState<'mar' | 'lua'>(isNight() ? 'lua' : 'mar');
  const [admin, setAdmin] = useState(location.hash === '#/gerencia');
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    gsap.fromTo('main', {opacity: .6}, {opacity: 1, duration: .45});
  }, [mode]);
  useEffect(() => {
    const f = () => {
      setAdmin(location.hash === '#/gerencia');
      setMenu(false);
    };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  useEffect(() => {
    const go = (href: string) => {
      if (!href.startsWith('#') || href.startsWith('#/')) return;
      const el = document.getElementById(href.slice(1));
      const scroller = document.querySelector('main');
      if (!el || !scroller || window.innerWidth > 900) return;
      const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 8;
      scroller.scrollTo({top, behavior: 'smooth'});
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest('a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!href.startsWith('#') || href.startsWith('#/') || window.innerWidth > 900) return;
      e.preventDefault();
      history.pushState(null, '', href);
      go(href);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  const links = [
    ['#inicio', 'Início'],
    ['#cardapio', 'Cardápio'],
    ['#combos', 'Combos'],
    ['#local', 'O Local'],
    ['#contacto', 'Contacto'],
  ] as const;
  return (
    <div className="frame">
      <div className={'poster' + (admin ? ' is-admin' : '')}>
        {menu && <button className="sheet-back" aria-label="Fechar menu" onClick={() => setMenu(false)}/>}
        <header className="topnav">
          <a className="brand" href="#/">
            <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
              <path d="M44 10a20 20 0 1 0 0 36 16 16 0 1 1 0-36z" fill="currentColor"/>
              <path d="M6 48c9-7 16-7 24 0M12 56c8-6 14-6 22 0" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"/>
            </svg>
            <span><b>Lua e Mar</b><small>PASTELARIA</small></span>
          </a>
          {!admin && (
            <nav className="desk-nav" aria-label="Secções">
              {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
            </nav>
          )}
          <div className="nav-actions">
            <button className="linkish" onClick={() => setMode(mode === 'mar' ? 'lua' : 'mar')}>
              {mode === 'mar' ? 'Modo Lua' : 'Modo Mar'}
            </button>
            <a className="linkish" href={admin ? '#/' : '#/gerencia'}>{admin ? 'Cliente' : 'Gerência'}</a>
            {!admin && <a className="btn-gold" href="#cardapio">Pedir Agora</a>}
          </div>
          <button
            className="burger"
            aria-label={menu ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menu}
            aria-controls="app-menu"
            onClick={() => setMenu(v => !v)}
          >
            <span/><span/><span/>
          </button>
          {menu && (
            <nav id="app-menu" className="sheet" aria-label="Menu">
              {!admin && links.map(([href, label]) => (
                <a key={href} href={href} onClick={() => setMenu(false)}>{label}</a>
              ))}
              <button className="linkish" onClick={() => setMode(mode === 'mar' ? 'lua' : 'mar')}>
                {mode === 'mar' ? 'Modo Lua' : 'Modo Mar'}
              </button>
              <a href={admin ? '#/' : '#/gerencia'}>{admin ? 'Cliente' : 'Gerência'}</a>
              {!admin && <a className="btn-gold" href="#cardapio" onClick={() => setMenu(false)}>Pedir Agora</a>}
            </nav>
          )}
        </header>
        <main>{admin ? <Admin/> : <Customer/>}</main>
      </div>
    </div>
  );
}

function PerkIcon({kind}: {kind: 'bolt' | 'drink' | 'wheel'}) {
  if (kind === 'bolt') {
    return (
      <svg className="perk-icon" viewBox="0 0 32 32" aria-hidden="true">
        <path fill="#8a4b00" d="M19.2 3.2 8.2 18.1h7.1l-1.7 11.4 11.6-16.2h-7.4l1.4-10.1z"/>
        <path fill="url(#perk-bolt)" d="M18.4 2.2 7.2 17.4h7.2l-1.6 12.2L24.6 13.4h-7.5l1.3-11.2z"/>
        <path fill="#fff4c4" d="M16.8 6.2 12.4 15h3.6l-.6 5.2 4.8-6.6h-3.4l.0-7.4z"/>
        <defs>
          <linearGradient id="perk-bolt" x1="8" y1="2" x2="24" y2="30" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffe38a"/><stop offset="1" stopColor="#f0a000"/>
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (kind === 'drink') {
    return (
      <svg className="perk-icon" viewBox="0 0 32 32" aria-hidden="true">
        <path fill="rgba(255,255,255,.22)" stroke="#fff" strokeWidth="1.1" d="M7.5 6.5h17l-1.6 15.2a7 7 0 0 1-6.9 6.1 7 7 0 0 1-6.9-6.1L7.5 6.5z"/>
        <path fill="url(#perk-drink)" d="M9 11.2h14l-1.2 9.8a5.2 5.2 0 0 1-5.1 4.6 5.2 5.2 0 0 1-5.1-4.6L9 11.2z"/>
        <ellipse cx="16" cy="11.2" rx="7" ry="1.5" fill="#ffd98a"/>
        <path fill="#fff" opacity=".55" d="M11.2 9.2c.4 2.2.2 4.4-.4 6.4-1 .2-1.6-.6-1.5-1.6.2-2.2.8-3.8 1.9-4.8z"/>
        <rect x="12.2" y="14" width="3.1" height="2.4" rx=".4" fill="#fff" opacity=".8" transform="rotate(-18 13.7 15.2)"/>
        <rect x="16.4" y="16.2" width="2.6" height="2.1" rx=".4" fill="#e8f7ff" opacity=".85" transform="rotate(12 17.7 17.2)"/>
        <path stroke="#fff6e8" strokeWidth="1.1" strokeLinecap="round" d="M22 7.2 25.4 4.4"/>
        <circle cx="24.6" cy="8.4" r="3.1" fill="#ff7a1a"/>
        <circle cx="24.6" cy="8.4" r="1.15" fill="#ffe7b0"/>
        <path fill="#7dba3a" d="M23.2 6.2c1.6-.2 2.6.8 2.2 2.1-1.5.2-2.6-.6-2.2-2.1z"/>
        <defs>
          <linearGradient id="perk-drink" x1="9" y1="11" x2="23" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffb03a"/><stop offset="1" stopColor="#e26a12"/>
          </linearGradient>
        </defs>
      </svg>
    );
  }
  return (
    <svg className="perk-icon" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="17" r="12" fill="#3a2014"/>
      <path fill="#e23b2b" d="M16 17 16 7a10 10 0 0 1 9.5 6.9Z"/>
      <path fill="#f5b400" d="M16 17 25.5 13.9A10 10 0 0 1 21.9 26.1Z"/>
      <path fill="#fff6e8" d="M16 17 21.9 26.1A10 10 0 0 1 10.1 26.1Z"/>
      <path fill="#1f8a78" d="M16 17 10.1 26.1A10 10 0 0 1 6.5 13.9Z"/>
      <path fill="#f08a1a" d="M16 17 6.5 13.9A10 10 0 0 1 16 7Z"/>
      <circle cx="16" cy="17" r="10" fill="none" stroke="#f6d27a" strokeWidth="1.3"/>
      <circle cx="16" cy="17" r="2.3" fill="#fff6e8" stroke="#3a2014" strokeWidth=".6"/>
      <path fill="#fff" d="M16 2.2 18.5 6.8h-5z"/>
    </svg>
  );
}

function Customer() {
  const s = useS();
  const q = parseTable(location.search);
  const [zone, setZone] = useState<Zone>(q.zone);
  const [table] = useState(q.table);
  const [cat, setCat] = useState<Category | 'Todos'>('Todos');
  const [find, setFind] = useState('');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [pay, setPay] = useState<Payment>('M-Pesa');
  const [last, setLast] = useState<string | null>(null);
  const [prize, setPrize] = useState('');
  const [pts, setPts] = useState(0);
  const [call, setCall] = useState(false);
  const [open, setOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [msg, setMsg] = useState('');
  const [dock, setDock] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    setDock(document.querySelector<HTMLElement>('.poster'));
  }, []);

  const add = (item: MenuItem, note = '') => {
    if (!item.available) return;
    setCart(c => {
      const i = c.findIndex(x => x.item.id === item.id && x.note === note);
      if (i >= 0) {
        const n = [...c];
        n[i] = {...n[i], qty: n[i].qty + 1};
        return n;
      }
      return [...c, {item, qty: 1, note}];
    });
    setOpen(true);
  };
  const pick = (ids: string[]) => ids.map(id => s.menu.find(m => m.id === id)).filter((m): m is MenuItem => !!m);
  const pages = [pick(['r1', 'p1', 'p2', 'p3']), pick(['c1', 'm4', 's1', 'b1'])];
  const trio = pick(['m3', 'm1', 'm2']);
  const items = s.menu.filter(m => (cat === 'Todos' || m.cat === cat) && m.name.toLowerCase().includes(find.toLowerCase()));
  const order = s.orders.find(o => o.id === last);
  const total = cartTotal(cart);
  const count = cart.reduce((a, l) => a + l.qty, 0);
  const send = async () => {
    const o: Order = {id: 'P' + Date.now().toString().slice(-6), table, zone, lines: cart, total, status: 'Recebido', payment: pay, createdAt: Date.now()};
    await store.placeOrder(o);
    setLast(o.id);
    setCart([]);
    setPts(p => p + pointsFor(total));
    setMsg('Pedido enviado para a mesa ' + table);
  };
  const zoneName = ZONES.find(z => z.id === zone)?.name;
  useScrollReveal();

  return (
    <>
      <section className="hero" id="inicio">
        <div className="hero-copy">
          <p className="eyebrow enter">Onde o mar encontra a lua</p>
          <h1 className="display"><span className="gold">Matcha</span><span>& Mar</span></h1>
          <p className="lead enter" style={delay(1)}>Matcha cremoso, donuts e bolos que dão água na boca, bebidas geladas e camarões grelhados — peça sem fila, receba sentado e aproveite cada momento.</p>
          <ul className="hero-perks">
            <li className="enter" style={delay(2)}><PerkIcon kind="bolt"/> Pedido rápido na mesa</li>
            <li className="enter" style={delay(3)}><PerkIcon kind="drink"/> Combos com desconto</li>
            <li className="enter" style={delay(4)}><PerkIcon kind="wheel"/> Roleta de prémios ao finalizar</li>
          </ul>
          <div className="hero-actions enter" style={delay(5)}>
            <a className="btn-red" href="#cardapio">Fazer Pedido Agora</a>
            <button className="btn-line" onClick={() => { setOpen(true); setCall(true); }}>Chamar Garçom</button>
          </div>
        </div>
        <div className="hero-stage">
          <LocalShow/>
        </div>
      </section>
      <Tear/>
      <div className="paper">
        <section className="fresh" id="combos">
          <h2 className="rise">Fresco, quente &</h2>
          <p className="rise" style={delay(1)}>Feito na hora, com ingredientes frescos, para comer sem sair da mesa.</p>
          <a className="btn-red rise" style={delay(2)} href="#cardapio">Ver Cardápio</a>
        </section>

        <div className="gallery">
          <figure className="rise clip-host" style={delay(0)}>
            <div className="clip"><img src="/casa/matchas.webp" alt="Os três matchas da casa: blueberry, morango e manga" width={768} height={1024} loading="lazy" decoding="async"/></div>
            <figcaption>Blueberry, morango e manga, na mesa.</figcaption>
          </figure>
          <figure className="rise clip-host" style={delay(1)}>
            <div className="clip"><img src="/casa/bancada.webp" alt="Matcha a ser preparado na bancada, com o letreiro Lua e Mar" width={768} height={1024} loading="lazy" decoding="async"/></div>
            <figcaption>Preparado na hora, na bancada.</figcaption>
          </figure>
          <figure className="rise clip-host" style={delay(2)}>
            <div className="clip"><img src="/casa/ementa.webp" alt="Cartaz de novidades matcha na mesa: morango, manga, blueberry e passion fruit" width={768} height={1024} loading="lazy" decoding="async"/></div>
            <figcaption>Novidades matcha, à vista na mesa.</figcaption>
          </figure>
        </div>
        <div className="trio">
          {trio.map((item, i) => (
            <button key={item.id} className="shot rise" style={delay(i)} disabled={!item.available} onClick={() => add(item)}>
              <b>{item.name}</b>
              <small>{item.available ? mzn(item.price) : 'Esgotado'}</small>
            </button>
          ))}
        </div>
        <p className="fresh-note rise">Na ordem da mesa: blueberry, morango e manga.</p>

        <div className="shelf-head rise">
          <h2>Sabores da Casa</h2>
          <div className="dots" role="tablist" aria-label="Mais sabores">
            {pages.map((_, i) => (
              <button key={i} className={slide === i ? 'on' : ''} aria-label={'Página ' + (i + 1)} onClick={() => setSlide(i)}/>
            ))}
          </div>
        </div>
        <div className="shelf">
          {pages[slide].map((item, i) => <FoodCard key={item.id} item={item} index={i} onAdd={() => add(item)}/>)}
        </div>

        <section className="block" id="cardapio">
          <h2 className="rise">Cardápio completo</h2>
          <p className="center-note rise" style={delay(1)}>Mesa {table} · {zoneName}</p>
          <input className="search rise" style={delay(2)} aria-label="Pesquisar" placeholder="Pesquisar no cardápio…" value={find} onChange={e => setFind(e.target.value)}/>
          <div className="chips">
            {(['Todos', ...CATS] as const).map((c, i) => (
              <button key={c} className={'chip rise' + (cat === c ? ' on' : '')} style={delay(i)} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
          <div className="menu-grid">
            {items.map((item, i) => <FoodCard key={item.id} item={item} index={i} onAdd={() => add(item)}/>)}
          </div>
          {!items.length && <p className="center-note rise">Nada encontrado. Tente outra pesquisa ou categoria.</p>}
        </section>

        {order && (
          <section className="panel rise">
            <h3>Pedido {order.id}</h3>
            <div className="steps">
              {STEPS.map((st, i) => (
                <span key={st} className={'step rise' + (STEPS.indexOf(st) <= STEPS.indexOf(order.status) ? ' on' : '')} style={delay(i)}>{st}</span>
              ))}
            </div>
            {order.status === 'Entregue' && (
              <div style={{marginTop: 12}}>
                <button className="btn-red" onClick={() => { const r = spin(); setPrize(r.label); setPts(p => p + r.points); }}>Girar a Roleta</button>
                {prize && <b style={{marginLeft: 10}}>🎉 {prize}</b>}
              </div>
            )}
          </section>
        )}

        <section className="block" id="local">
          <h2 className="rise">Ver o Local</h2>
          <p className="center-note rise" style={delay(1)}>Escolha a zona da mesa {table}.</p>
          <div className="zones">
            {ZONES.map((z, i) => (
              <button key={z.id} className={'zone rise' + (zone === z.id ? ' on' : '')} style={delay(i)} onClick={() => setZone(z.id)}>
                <img className="zoom-photo" src={ZONE_PHOTO[z.id]} alt={z.name} width={768} height={1024} loading="lazy" decoding="async"/>
                <span className="zone-copy">
                  <b>{z.name}</b>
                  <span>{z.mood}</span>
                  <small>Capacidade: {z.capacity}</small>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel rise">
          <h3>Fidelidade Conchas &amp; Luas</h3>
          <div className="bar"><i style={{width: Math.min(100, pts * 5) + '%'}}/></div>
          <small>{pts} pontos · 20 pontos desbloqueiam uma recompensa</small>
        </section>
      </div>

      <footer className="redfoot" id="contacto">
        <svg className="rip" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 34 L40 14 L70 32 L100 10 L140 30 L180 12 L220 34 L270 14 L320 36 L370 12 L430 34 L490 14 L550 36 L620 12 L690 34 L760 16 L830 36 L900 12 L980 34 L1060 14 L1140 36 L1220 14 L1300 32 L1380 16 L1440 30 L1440 70 L0 70 Z"/>
        </svg>
        <h2 className="rise">Com vontade de matcha?</h2>
        <p className="kicker rise" style={delay(1)}>Peça da sua mesa, sem fila.</p>
        <div className="row rise" style={delay(2)}>
          <button className="btn-gold" onClick={() => { setOpen(true); setCall(true); }}>Chamar Garçom</button>
          <a className="btn-light" href="#local">Ver o Local</a>
        </div>
      </footer>

      {dock && createPortal(<aside className={'cart' + (open ? ' open' : '')}>
        <button className="cart-tab" onClick={() => setOpen(v => !v)}>
          <span>Carrinho ({count})</span>
          <b>{mzn(total)}</b>
        </button>
        {open && (
          <div className="cart-body">
            {msg && <div className="msg">{msg}</div>}
            {!cart.length && <p className="center-note">O carrinho está vazio. Escolha um sabor da casa.</p>}
            {cart.map((l, i) => (
              <div className="line" key={i}>
                <button className="qty" aria-label="Diminuir" onClick={() => setCart(c => c.flatMap((x, j) => j !== i ? [x] : x.qty > 1 ? [{...x, qty: x.qty - 1}] : []))}>−</button>
                <span>{l.qty}× {l.item.name}</span>
                <b>{mzn(l.item.price * l.qty)}</b>
                <input aria-label="Observação" placeholder="obs: pouco gelo" value={l.note} onChange={e => setCart(c => c.map((x, j) => j === i ? {...x, note: e.target.value} : x))}/>
              </div>
            ))}
            {upsell(cart).length > 0 && (
              <div className="upsell">Combina com: {upsell(cart).map(u => (
                <button key={u.id} onClick={() => add(u)}>+ {u.name}</button>
              ))}</div>
            )}
            {cart.length > 0 && (
              <div className="cart-actions">
                <select className="select" aria-label="Pagamento" value={pay} onChange={e => setPay(e.target.value as Payment)}>
                  {['M-Pesa', 'e-Mola', 'Cartão/POS', 'Numerário'].map(p => <option key={p}>{p}</option>)}
                </select>
                <button className="btn-red block" onClick={send}>Enviar pedido · Mesa {table}</button>
              </div>
            )}
            <button className="btn-ghost block" onClick={() => setCall(v => !v)}>Chamar Garçom</button>
            {call && (
              <div className="reasons">
                {REASONS.map(r => (
                  <button key={r} className="chip" onClick={async () => {
                    await store.call({id: 'C' + Date.now(), table, zone, reason: r, createdAt: Date.now(), resolved: false});
                    setCall(false);
                    setMsg('Garçom a caminho: ' + r);
                  }}>{r}</button>
                ))}
              </div>
            )}
          </div>
        )}
      </aside>, dock)}
    </>
  );
}

const ring = (() => {
  let ctx: AudioContext | null = null;
  const ac = () => {
    const Ctor = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!ctx) ctx = new Ctor();
    return ctx;
  };
  const tone = (freq: number, at: number, dur: number, vol: number) => {
    const c = ac();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(at);
    o.stop(at + dur);
  };
  return {
    async arm() {
      try {
        const c = ac();
        if (c.state !== 'running') await c.resume();
        if (c.state !== 'running') return false;
        tone(660, c.currentTime, 0.18, 0.12);
        return true;
      } catch {
        return false;
      }
    },
    ding(kind: 'order' | 'call') {
      try {
        const c = ac();
        if (c.state !== 'running') return false;
        const now = c.currentTime;
        const notes = kind === 'call' ? [740, 988] : [523, 659, 784];
        notes.forEach((freq, i) => tone(freq, now + i * 0.16, 0.34, 0.2));
        return true;
      } catch {
        return false;
      }
    },
  };
})();

function Admin() {
  const s = useS();
  const m = store.metrics();
  const [, tick] = useState(0);
  const seen = useRef<{orders: Set<string>; calls: Set<string>} | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [hot, setHot] = useState<string[]>([]);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const i = setInterval(() => tick(x => x + 1), 15000);
    return () => clearInterval(i);
  }, []);
  useEffect(() => {
    const orderIds = s.orders.map(o => o.id);
    const callIds = s.calls.filter(c => !c.resolved).map(c => c.id);
    if (!seen.current) {
      seen.current = {orders: new Set(orderIds), calls: new Set(callIds)};
      return;
    }
    const newOrders = s.orders.filter(o => !seen.current!.orders.has(o.id));
    const newCalls = s.calls.filter(c => !c.resolved && !seen.current!.calls.has(c.id));
    newOrders.forEach(o => seen.current!.orders.add(o.id));
    newCalls.forEach(c => seen.current!.calls.add(c.id));
    if (!newOrders.length && !newCalls.length) return;
    const played = ring.ding(newCalls.length ? 'call' : 'order');
    if (played) setArmed(true);
    const text = newCalls[0]
      ? 'Chamado de garçom · Mesa ' + newCalls[0].table + ' · ' + newCalls[0].reason
      : 'Novo pedido · Mesa ' + newOrders[0].table + ' · ' + mzn(newOrders[0].total);
    setNotice(text);
    setHot([...newOrders.map(o => o.id), ...newCalls.map(c => c.id)]);
  }, [s]);
  useEffect(() => {
    if (!notice) return;
    const i = window.setTimeout(() => setNotice(null), 8000);
    return () => window.clearTimeout(i);
  }, [notice]);
  useEffect(() => {
    const open = m.pending + s.orders.filter(o => o.status !== 'Entregue').length;
    document.title = open ? '(' + open + ') Gerência · Lua e Mar' : 'Gerência · Lua e Mar';
    return () => { document.title = 'Lua e Mar'; };
  }, [m.pending, s.orders]);
  const mins = (ts: number) => Math.max(0, Math.floor((Date.now() - ts) / 60000));
  const nxt = (o: Order) => STEPS[Math.min(3, STEPS.indexOf(o.status) + 1)];
  const tables = [...new Set([...s.orders.map(o => o.table), ...s.calls.map(c => c.table)])];
  const active = s.orders.filter(o => o.status !== 'Entregue');
  const pending = s.calls.filter(c => !c.resolved);
  return (
    <div className="admin">
      <h2 className="admin-title">Gerência</h2>
      {notice && <div className="alert-live" role="status" aria-live="assertive"><b>{notice}</b></div>}
      {!armed && (
        <button className="btn-red sound-arm" onClick={async () => setArmed(await ring.arm())}>
          Ativar toque da gerência
        </button>
      )}
      <div className="metrics">
        <div className="metric"><small>Receita</small><b>{mzn(m.rev)}</b></div>
        <div className="metric"><small>Pedidos</small><b>{m.n}</b></div>
        <div className="metric"><small>Ticket médio</small><b>{mzn(m.avg)}</b></div>
        <div className="metric"><small>Chamados</small><b>{m.pending}</b></div>
      </div>
      <p className="center-note">Mais vendidos: {m.top.map(([n, c]) => `${n} (${c})`).join(', ') || '—'}</p>
      <div className="admin-grid">
        <section className="panel">
          <h3>Cozinha / Copa</h3>
          {active.map(o => (
            <div className={'ticket' + (hot.includes(o.id) ? ' live' : '')} key={o.id}>
              <b>Mesa {o.table} · {o.zone}</b> <small>{o.payment} · {mzn(o.total)} · {mins(o.createdAt)} min · {o.status}</small>
              {o.lines.map((l, i) => <div key={i}>{l.qty}× {l.item.name} {l.note && <i>({l.note})</i>}</div>)}
              <button className="btn-red" style={{marginTop: 8}} onClick={() => store.setStatus(o.id, nxt(o))}>→ {nxt(o)}</button>
            </div>
          ))}
          {!active.length && <p className="center-note">Sem pedidos ativos. Os novos pedidos aparecem aqui.</p>}
        </section>
        <section className="panel">
          <h3>Chamados de Garçom</h3>
          {pending.map(c => (
            <div className={'ticket' + (hot.includes(c.id) ? ' live' : '')} key={c.id} style={{display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center'}}>
              <span><b>Mesa {c.table}</b> · {c.reason} · {mins(c.createdAt)} min</span>
              <button className="btn-red" onClick={() => store.resolve(c.id)}>Resolver</button>
            </div>
          ))}
          {!pending.length && <p className="center-note">Nenhum chamado pendente.</p>}
        </section>
        <section className="panel">
          <h3>Mesas</h3>
          <div className="avail">
            {tables.map(tb => {
              const c = s.calls.find(x => x.table === tb && !x.resolved);
              const order = s.orders.find(o => o.table === tb && o.status !== 'Entregue');
              const st = c ? (c.reason === 'Pedir a Conta' ? 'Aguardando Conta' : 'Aguardando Garçom') : order ? order.status : 'Ativa';
              return <span key={tb} className="chip">{tb}: {st}</span>;
            })}
          </div>
          {!tables.length && <p className="center-note">Todas livres.</p>}
        </section>
        <section className="panel">
          <h3>Disponibilidade</h3>
          <div className="avail">
            {s.menu.map(i => (
              <button key={i.id} className={'chip' + (i.available ? ' on' : '')} onClick={() => store.toggle(i.id)}>
                {i.name}: {i.available ? 'Disponível' : 'Esgotado'}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
