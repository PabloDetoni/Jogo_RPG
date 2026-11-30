-- ============================================================================================================
-- 009 · O Painel da Administração (Parte 37, Fase Extra, 30/11/2026)
-- Como usar: no painel do Supabase, SQL Editor → New query → cole este arquivo inteiro → Run (depois do 001 ao 008).
-- Pode rodar de novo sem estragar nada ("if not exists", "create or replace", políticas apagadas antes).
-- QUEM RODA: o Claude do chat (o Claude Code escreveu e não rodou).
--
-- O que muda:
-- 1. A partida guarda, a partir de agora, o Líder, a região onde acabou e o mob que derrubou alguém por último
--    (colunas novas, opcionais: as partidas antigas ficam sem elas e o painel diz "sem dados ainda").
-- 2. A tabela "compras": cada compra no Mercado e na Forja de uma conta (a economia do painel). O jogador só grava as
--    próprias e não lê nenhuma (nem as dele): quem lê é o painel, pelas funções.
-- 3. adm_painel_resumo() e adm_painel_series(p_periodo): os números já somados (nada de baixar tabelas inteiras), só
--    para o ADM e o dono (eh_adm(), do 006). As contas de teste ficam fora das contas do painel.
-- O jogo funciona igual sem este arquivo: grava a partida sem as colunas novas e o painel avisa "Falta rodar o SQL 009".
-- ============================================================================================================

-- ------------------------------------------------------------------------------------------------------------
-- 1. As colunas novas da partida
-- ------------------------------------------------------------------------------------------------------------
alter table public.partidas add column if not exists lider text check (lider is null or char_length(lider) <= 20);
alter table public.partidas add column if not exists regiao_fim text check (regiao_fim is null or char_length(regiao_fim) <= 40);
alter table public.partidas add column if not exists derrubado_por text check (derrubado_por is null or char_length(derrubado_por) <= 40);
create index if not exists partidas_por_data on public.partidas (jogada_em desc);

-- ------------------------------------------------------------------------------------------------------------
-- 2. As compras (a economia)
-- ------------------------------------------------------------------------------------------------------------
create table if not exists public.compras (
  id bigint generated always as identity primary key,
  conta uuid not null references auth.users (id) on delete cascade,
  feita_em timestamptz not null default now(),
  lugar text not null check (lugar in ('mercado', 'forja')),
  item text not null check (char_length(item) between 1 and 60),
  quantidade integer not null check (quantidade between 1 and 9999),
  ouro integer not null check (ouro between 0 and 10000000)
);
create index if not exists compras_por_data on public.compras (feita_em desc);
alter table public.compras enable row level security;
revoke all on table public.compras from anon;
drop policy if exists "compras: registrar as próprias" on public.compras;
create policy "compras: registrar as próprias" on public.compras
  for insert to authenticated with check (conta = (select auth.uid()));
-- (sem política de leitura: ninguém lê pela API; o painel lê pelas funções abaixo, que são security definer)

-- As contas que contam no painel: as que não são de teste (a marca fora_do_ranking do 005 e do 006, adm_marcar_teste)
create or replace function public.painel_conta_conta(p_conta uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not coalesce((select pe.fora_do_ranking from public.perfis pe where pe.id = p_conta), false);
$$;
revoke all on function public.painel_conta_conta(uuid) from public, anon, authenticated;

-- ------------------------------------------------------------------------------------------------------------
-- 3a. O resumo: os cartões do topo e a linha do tempo da equipe
-- ------------------------------------------------------------------------------------------------------------
create or replace function public.adm_painel_resumo()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  return jsonb_build_object(
    'cadastrados', (select count(*) from public.perfis p where public.painel_conta_conta(p.id)),
    'ativos7Dias', (select count(distinct pa.conta) from public.partidas pa
                    where pa.jogada_em > now() - interval '7 days' and public.painel_conta_conta(pa.conta)),
    'partidasHoje', (select count(*) from public.partidas pa
                     where (pa.jogada_em at time zone 'America/Sao_Paulo')::date = v_hoje and public.painel_conta_conta(pa.conta)),
    'partidasSemana', (select count(*) from public.partidas pa
                       where pa.jogada_em > now() - interval '7 days' and public.painel_conta_conta(pa.conta)),
    'criacoesPendentes', (select count(*) from public.criacoes where situacao in ('pendente', 'mudanca')),
    'punicoesAtivas', (select count(*) from public.punicoes pu
                       where pu.desfeita_em is null and (pu.ate is null or pu.ate > now())),
    -- as últimas ações da equipe, com o título (a marca ADM) de quem fez
    'linhaDoTempo', coalesce((
      select jsonb_agg(jsonb_build_object('quando', r.quando, 'quem', r.quem_apelido, 'titulo', pa.titulo, 'papel', pa.papel,
                                          'acao', r.acao, 'alvo', r.alvo) order by r.quando desc)
      from (select * from public.registro_adm order by quando desc limit 15) r
      left join public.papeis pa on pa.conta = r.quem
    ), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.adm_painel_resumo() from public, anon, authenticated;
grant execute on function public.adm_painel_resumo() to authenticated;

-- ------------------------------------------------------------------------------------------------------------
-- 3b. As séries dos gráficos, no período: '7' (dias), '30' ou 'tudo'
-- ------------------------------------------------------------------------------------------------------------
create or replace function public.adm_painel_series(p_periodo text default '30')
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_desde timestamptz := case p_periodo when '7' then now() - interval '7 days' when '30' then now() - interval '30 days' else '-infinity'::timestamptz end;
  v_dias integer := case p_periodo when '7' then 7 when '30' then 30 else 90 end;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  return jsonb_build_object(
    'periodo', p_periodo,
    -- partidas por dia (os dias sem partida aparecem com 0; em "tudo", os últimos 90 dias)
    'partidasPorDia', (
      select coalesce(jsonb_agg(jsonb_build_object('dia', d.dia, 'partidas', coalesce(n.n, 0)) order by d.dia), '[]'::jsonb)
      from (select generate_series((now() at time zone 'America/Sao_Paulo')::date - (v_dias - 1), (now() at time zone 'America/Sao_Paulo')::date, interval '1 day')::date as dia) d
      left join (select (pa.jogada_em at time zone 'America/Sao_Paulo')::date as dia, count(*) as n from public.partidas pa
                 where public.painel_conta_conta(pa.conta) group by 1) n on n.dia = d.dia
    ),
    -- o Líder das partidas (só as que guardaram o Líder: a partir do 009)
    'lideres', coalesce((select jsonb_object_agg(lider, n) from (
      select pa.lider, count(*) as n from public.partidas pa
      where pa.lider is not null and pa.jogada_em > v_desde and public.painel_conta_conta(pa.conta) group by 1) t), '{}'::jsonb),
    'resultados', coalesce((select jsonb_object_agg(resultado, n) from (
      select pa.resultado, count(*) as n from public.partidas pa
      where pa.jogada_em > v_desde and public.painel_conta_conta(pa.conta) group by 1) t), '{}'::jsonb),
    -- por semana: a duração média (minutos) e a pontuação média
    'porSemana', coalesce((select jsonb_agg(jsonb_build_object('semana', semana, 'minutos', minutos, 'pontuacao', pontuacao, 'partidas', n) order by semana) from (
      select date_trunc('week', pa.jogada_em at time zone 'America/Sao_Paulo')::date as semana,
             round(avg(pa.tempo_total) / 60.0, 1) as minutos, round(avg(pa.pontuacao)) as pontuacao, count(*) as n
      from public.partidas pa where pa.jogada_em > v_desde and public.painel_conta_conta(pa.conta) group by 1) t), '[]'::jsonb),
    -- onde os grupos caem: o mob que derrubou e a região onde a partida acabou (nas derrotas e retornos forçados)
    'derrubadoPor', coalesce((select jsonb_object_agg(derrubado_por, n) from (
      select pa.derrubado_por, count(*) as n from public.partidas pa
      where pa.derrubado_por is not null and pa.jogada_em > v_desde and public.painel_conta_conta(pa.conta) group by 1 order by 2 desc limit 8) t), '{}'::jsonb),
    'regiaoDaQueda', coalesce((select jsonb_object_agg(regiao_fim, n) from (
      select pa.regiao_fim, count(*) as n from public.partidas pa
      where pa.regiao_fim is not null and pa.resultado in ('derrota', 'retornoForcado') and pa.jogada_em > v_desde
        and public.painel_conta_conta(pa.conta) group by 1 order by 2 desc limit 8) t), '{}'::jsonb),
    -- a economia por dia: o ouro ganho nas partidas e o gasto no Mercado e na Forja
    'economiaPorDia', (
      select coalesce(jsonb_agg(jsonb_build_object('dia', d.dia, 'ganho', coalesce(g.ouro, 0), 'gasto', coalesce(c.ouro, 0)) order by d.dia), '[]'::jsonb)
      from (select generate_series((now() at time zone 'America/Sao_Paulo')::date - (v_dias - 1), (now() at time zone 'America/Sao_Paulo')::date, interval '1 day')::date as dia) d
      left join (select (pa.jogada_em at time zone 'America/Sao_Paulo')::date as dia, sum(pa.ouro) as ouro from public.partidas pa
                 where public.painel_conta_conta(pa.conta) group by 1) g on g.dia = d.dia
      left join (select (co.feita_em at time zone 'America/Sao_Paulo')::date as dia, sum(co.ouro) as ouro from public.compras co
                 where public.painel_conta_conta(co.conta) group by 1) c on c.dia = d.dia
    ),
    'itensMaisComprados', coalesce((select jsonb_object_agg(item, n) from (
      select co.item, sum(co.quantidade) as n from public.compras co
      where co.feita_em > v_desde and public.painel_conta_conta(co.conta) group by 1 order by 2 desc limit 8) t), '{}'::jsonb),
    -- o funil dos jogadores novos (que criaram a conta no período): criou → jogou 1 → jogou 5 → voltou noutro dia
    'funil', (
      with novas as (
        select p.id from public.perfis p where p.criado_em > v_desde and public.painel_conta_conta(p.id)
      ), jogos as (
        select pa.conta, count(*) as n, count(distinct (pa.jogada_em at time zone 'America/Sao_Paulo')::date) as dias
        from public.partidas pa where pa.conta in (select id from novas) group by 1
      )
      select jsonb_build_object(
        'criaram', (select count(*) from novas),
        'jogaram1', (select count(*) from jogos where n >= 1),
        'jogaram5', (select count(*) from jogos where n >= 5),
        'voltaram', (select count(*) from jogos where dias >= 2)
      )
    )
  );
end;
$$;
revoke all on function public.adm_painel_series(text) from public, anon, authenticated;
grant execute on function public.adm_painel_series(text) to authenticated;
