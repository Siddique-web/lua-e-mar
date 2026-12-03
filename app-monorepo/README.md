# Lua e Mar — Pastelaria & Restaurante
Monorepo: `apps/web` (React+Vite+Tailwind+GSAP), `apps/mobile` (Expo), `packages/shared` (tipos, MZN, upsell, fidelidade, roleta, store).
## Arrancar
    npm install
    npm run web      # http://localhost:5173  ·  gerência: #/gerencia  ·  QR: ?table=M04&zone=Salao
    npm run mobile   # Expo (npx expo start)
Sem variáveis de ambiente o projeto corre em **modo mock** (estado local; as abas web sincronizam entre si).
## Supabase
1. Crie o projeto e execute `supabase/schema.sql`.
2. Web: `apps/web/.env` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Mobile: `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
3. As políticas RLS do esquema são abertas (demo): restrinja a gerência com Supabase Auth antes de produção.
Pagamentos: M-Pesa/e-Mola/POS/numerário são apenas registados como método escolhido; não há cobrança real integrada.
