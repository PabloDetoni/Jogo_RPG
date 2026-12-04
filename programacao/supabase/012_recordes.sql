-- ============================================================================================================
-- 012 · O RECORDE DE CADA JOGADOR (Parte 70, requisitos de DW2: "Persistência remota e ranking")
-- Rodar no SQL Editor do Supabase DEPOIS do 001 ao 011. Pode rodar de novo sem estragar nada.
--
-- A maior pontuação de cada jogador é o recorde dele:
--   * a primeira partida com conta cria o registro; depois, ele só muda se a nova pontuação for MAIOR;
--   * leitura pública (o ranking é público, RF15); gravar e atualizar, só a própria linha (conta = auth.uid());
--     ninguém apaga; e um gatilho garante no banco que o recorde nunca desce, mesmo num update direto;
--   * registrar_recorde(p_pontuacao) faz tudo de uma vez e devolve { novoRecorde, anterior, recorde };
--   * a aba "Aventureiros mais experientes" do Salão (ranking 'melhoresPontuacoes') passa a ler os recordes.
-- O jogo chama tudo pelo módulo de serviço (src/conta/servico.js: registrarRecorde, meuRecorde), nunca dos componentes.
-- ============================================================================================================

-- 1. A tabela
create table if not exists public.recordes (
  conta uuid primary key references public.perfis (id) on delete cascade,
  pontuacao integer not null check (pontuacao >= 0),
  atualizado_em timestamptz not null default now()
);

alter table public.recordes enable row level security;

-- 2. As políticas (RLS): todo mundo lê; cada um grava e atualiza só a própria linha; sem delete
drop policy if exists "recordes: leitura pública" on public.recordes;
create policy "recordes: leitura pública" on public.recordes
  for select to anon, authenticated using (true);

drop policy if exists "recordes: cada um cria o seu" on public.recordes;
create policy "recordes: cada um cria o seu" on public.recordes
  for insert to authenticated with check (conta = (select auth.uid()));

drop policy if exists "recordes: cada um atualiza o seu" on public.recordes;
create policy "recordes: cada um atualiza o seu" on public.recordes
  for update to authenticated using (conta = (select auth.uid())) with check (conta = (select auth.uid()));

grant select on public.recordes to anon, authenticated;
grant insert (conta, pontuacao), update (pontuacao, atualizado_em) on public.recordes to authenticated;

-- 3. O recorde nunca desce (vale também para um update feito direto pela API)
create or replace function public.recorde_so_sobe()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.pontuacao < old.pontuacao then
    new.pontuacao := old.pontuacao;
    new.atualizado_em := old.atualizado_em;
  end if;
  return new;
end;
$$;

drop trigger if exists recorde_so_sobe on public.recordes;
create trigger recorde_so_sobe before update on public.recordes
  for each row execute function public.recorde_so_sobe();

-- 4. Registrar: cria na primeira vez; depois, só atualiza se a pontuação nova for maior. Roda com os direitos de quem
--    chama (security invoker): as políticas acima valem também aqui.
create or replace function public.registrar_recorde(p_pontuacao integer)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_conta uuid := (select auth.uid());
  v_anterior integer;
begin
  if v_conta is null then
    raise exception 'É preciso entrar numa conta para registrar a pontuação.' using errcode = '28000';
  end if;
  if p_pontuacao is null or p_pontuacao < 0 or p_pontuacao > 10000000 then
    raise exception 'Pontuação inválida.' using errcode = '22023';
  end if;
  select r.pontuacao into v_anterior from public.recordes r where r.conta = v_conta;
  if v_anterior is null then
    insert into public.recordes (conta, pontuacao) values (v_conta, p_pontuacao);
    return jsonb_build_object('novoRecorde', true, 'anterior', null, 'recorde', p_pontuacao);
  elsif p_pontuacao > v_anterior then
    update public.recordes set pontuacao = p_pontuacao, atualizado_em = now() where conta = v_conta;
    return jsonb_build_object('novoRecorde', true, 'anterior', v_anterior, 'recorde', p_pontuacao);
  end if;
  return jsonb_build_object('novoRecorde', false, 'anterior', v_anterior, 'recorde', v_anterior);
end;
$$;
revoke all on function public.registrar_recorde(integer) from public, anon;
grant execute on function public.registrar_recorde(integer) to authenticated;

-- 5. A consulta pública do ranking dos recordes: o apelido e a pontuação (nunca o e-mail), sem as contas de teste nem
--    as punidas, do maior para o menor, um por jogador
create or replace function public.ranking_de_recordes(p_limite integer default 50)
returns table (posicao bigint, apelido text, pontuacao integer, atualizado_em timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select rank() over (order by r.pontuacao desc) as posicao, p.apelido, r.pontuacao, r.atualizado_em
  from public.recordes r
  join public.perfis p on p.id = r.conta
  where not p.fora_do_ranking and (public.punicao_ativa(p.id)).id is null
  order by r.pontuacao desc, lower(p.apelido)
  limit least(greatest(coalesce(p_limite, 50), 1), 100);
$$;
revoke all on function public.ranking_de_recordes(integer) from public;
grant execute on function public.ranking_de_recordes(integer) to anon, authenticated;

-- 6. O ranking do Salão (o mesmo do 006): a aba 'melhoresPontuacoes' lê o recorde de cada um
drop function if exists public.ranking(text, text, integer);
create function public.ranking(p_aba text, p_classe text default null, p_limite integer default 50)
returns table (posicao bigint, apelido text, valor bigint, desempate bigint, titulo text, adm boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with base as (
    select
      p.apelido,
      pa.titulo,
      pa.conta is not null as adm,
      case p_aba
        when 'melhoresPontuacoes' then (select r.pontuacao::bigint from public.recordes r where r.conta = p.id)
        when 'maiorDuracao' then (select max(x.tempo_ativo)::bigint from public.partidas x where x.conta = p.id)
        when 'ouro' then (s.progresso ->> 'ouro')::numeric::bigint
        when 'monstros' then (s.progresso -> 'estatisticas' ->> 'monstrosDerrotados')::numeric::bigint
        when 'nivelTotal' then (
          select sum((pe ->> 'nivel')::numeric)::bigint from jsonb_array_elements(s.progresso -> 'personagens') pe
        )
        when 'porClasse' then (
          select (pe ->> 'nivel')::numeric::bigint from jsonb_array_elements(s.progresso -> 'personagens') pe
          where pe ->> 'classe' = p_classe limit 1
        )
      end as valor,
      case
        when p_aba = 'porClasse' then (
          select (pe ->> 'xp')::numeric::bigint from jsonb_array_elements(s.progresso -> 'personagens') pe
          where pe ->> 'classe' = p_classe limit 1
        )
        else 0
      end as desempate
    from public.perfis p
    left join public.saves s on s.conta = p.id
    left join public.papeis pa on pa.conta = p.id
    where (not p.fora_do_ranking or p.id = (select auth.uid()))
      and (public.punicao_ativa(p.id)).id is null
  )
  select rank() over (order by valor desc, desempate desc) as posicao, apelido, valor, desempate, titulo, adm
  from base
  where valor is not null
  order by valor desc, desempate desc, lower(apelido)
  limit least(greatest(coalesce(p_limite, 50), 1), 100);
$$;
revoke all on function public.ranking(text, text, integer) from public;
grant execute on function public.ranking(text, text, integer) to anon, authenticated;

-- 7. O preenchimento inicial: a maior pontuação de cada conta nas partidas que já existem
insert into public.recordes (conta, pontuacao, atualizado_em)
select pa.conta, max(pa.pontuacao), max(pa.jogada_em)
from public.partidas pa
join public.perfis p on p.id = pa.conta
group by pa.conta
on conflict (conta) do update set pontuacao = greatest(public.recordes.pontuacao, excluded.pontuacao);
