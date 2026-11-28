-- ============================================================================================================
-- 006 · Administração (Parte 15, 28/11/2026). Substitui o plano D1 a D5 (o 003 do ramo area-dev nunca rodou).
-- Como usar: no painel do Supabase, SQL Editor → New query → cole este arquivo inteiro → Run (depois do 001 ao 005).
-- Pode rodar de novo sem estragar nada ("if not exists", "create or replace", políticas apagadas antes).
-- QUEM RODA: o Claude do chat (o Claude Code escreveu e não rodou).
--
-- Segurança (a de verdade fica aqui no banco; a tela é só a tela):
-- - Os papéis ficam em "papeis" (dono ou adm). Ninguém lê nem escreve nela pela API: só as funções abaixo.
-- - O DONO é vitalício: nenhuma função tira o dono do cargo (nem ele mesmo). Só um SQL no painel do Supabase.
-- - Só o dono dá e tira ADM e define o título de cada um (nem o próprio ADM muda o seu).
-- - Toda função de administração começa com eh_adm(): a conta tem papel e, se ligou o código de 6 dígitos (2FA, que é
--   opcional), a sessão passou por ele (aal2). Sem papel, o banco recusa tudo, mesmo que alguém ache a tela.
-- - Tudo o que um ADM faz entra no "registro" (quem, o quê, quando, antes e depois, motivo). Ninguém altera nem apaga
--   o registro (um gatilho recusa, venha de onde vier).
-- - Nada aqui é executado por quem não entrou (anon), menos o balanceamento publicado e as criações aprovadas, que o
--   jogo de qualquer um lê.
-- - Os e-mails da equipe nunca vão para arquivo: o dono e os ADMs são marcados pelo apelido (seção 9).
-- ============================================================================================================

-- ============================================================================================================
-- 1. Papéis: dono (vitalício) e ADM, com o título de cada um
-- ============================================================================================================
create table if not exists public.papeis (
  conta uuid primary key references auth.users (id) on delete cascade,
  papel text not null check (papel in ('dono', 'adm')),
  -- o título aparece junto do apelido com a marca "ADM" (aceita acentos: "Linguiçaiolo")
  titulo text check (titulo is null or char_length(btrim(titulo)) between 1 and 24),
  criado_em timestamptz not null default now()
);
alter table public.papeis enable row level security;
revoke all on table public.papeis from anon, authenticated;
-- um dono só
create unique index if not exists papeis_um_dono on public.papeis ((papel)) where papel = 'dono';

-- A conta logada tem um código de 6 dígitos ligado? (Supabase MFA, fator TOTP verificado)
create or replace function public.tem_segundo_fator(p_conta uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from auth.mfa_factors f where f.user_id = p_conta and f.status = 'verified');
$$;
revoke all on function public.tem_segundo_fator(uuid) from public, anon, authenticated;

-- A conta logada é ADM (ou dono) e, se ligou o código, passou por ele nesta sessão?
create or replace function public.eh_adm()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (select 1 from public.papeis where conta = auth.uid())
    and (not public.tem_segundo_fator(auth.uid()) or coalesce(auth.jwt() ->> 'aal', '') = 'aal2');
$$;
revoke all on function public.eh_adm() from public, anon, authenticated;
grant execute on function public.eh_adm() to authenticated;

create or replace function public.eh_dono()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.eh_adm() and exists (select 1 from public.papeis where conta = auth.uid() and papel = 'dono');
$$;
revoke all on function public.eh_dono() from public, anon, authenticated;
grant execute on function public.eh_dono() to authenticated;

-- O papel da própria conta (a tela do login pergunta: "Jogar normalmente" ou "Entrar como dev"). Nunca fala dos outros.
-- { papel: null | 'adm' | 'dono', titulo, precisa2fa }
create or replace function public.meu_papel()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v public.papeis%rowtype;
begin
  if auth.uid() is null then
    return jsonb_build_object('papel', null);
  end if;
  select * into v from public.papeis where conta = auth.uid();
  if not found then
    return jsonb_build_object('papel', null);
  end if;
  return jsonb_build_object(
    'papel', v.papel,
    'titulo', v.titulo,
    'temSegundoFator', public.tem_segundo_fator(auth.uid()),
    'precisa2fa', public.tem_segundo_fator(auth.uid()) and coalesce(auth.jwt() ->> 'aal', '') <> 'aal2'
  );
end;
$$;
revoke all on function public.meu_papel() from public, anon, authenticated;
grant execute on function public.meu_papel() to authenticated;

-- ============================================================================================================
-- 2. O registro: tudo o que um ADM faz, sem volta
-- ============================================================================================================
create table if not exists public.registro_adm (
  id bigint generated always as identity primary key,
  quando timestamptz not null default now(),
  quem uuid references auth.users (id) on delete set null,
  quem_apelido text,
  acao text not null check (char_length(acao) between 1 and 60),
  alvo text check (char_length(alvo) <= 200),
  antes jsonb,
  depois jsonb,
  motivo text check (char_length(motivo) <= 500),
  check (pg_column_size(antes) <= 50000 and pg_column_size(depois) <= 50000)
);
create index if not exists registro_adm_por_data on public.registro_adm (quando desc);
alter table public.registro_adm enable row level security;
revoke all on table public.registro_adm from anon, authenticated;

create or replace function public.registro_so_acrescenta()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'o registro só aceita linhas novas: não dá para alterar nem apagar' using errcode = '42501';
end;
$$;
revoke all on function public.registro_so_acrescenta() from public, anon, authenticated;
drop trigger if exists registro_sem_alterar on public.registro_adm;
create trigger registro_sem_alterar before update or delete on public.registro_adm
  for each row execute function public.registro_so_acrescenta();
drop trigger if exists registro_sem_esvaziar on public.registro_adm;
create trigger registro_sem_esvaziar before truncate on public.registro_adm
  for each statement execute function public.registro_so_acrescenta();

-- Escreve uma linha (interna: só as funções de ADM chamam)
create or replace function public.registrar_adm(p_acao text, p_alvo text, p_antes jsonb, p_depois jsonb, p_motivo text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.registro_adm (quem, quem_apelido, acao, alvo, antes, depois, motivo)
  values (auth.uid(), (select apelido from public.perfis where id = auth.uid()), p_acao, p_alvo, p_antes, p_depois,
          nullif(btrim(coalesce(p_motivo, '')), ''));
end;
$$;
revoke all on function public.registrar_adm(text, text, jsonb, jsonb, text) from public, anon, authenticated;

-- Entrar como dev e sair do modo dev ficam registrados
create or replace function public.adm_registrar_modo(p_ligado boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  perform public.registrar_adm(case when p_ligado then 'entrou_como_dev' else 'saiu_do_modo_dev' end, null, null, null, null);
end;
$$;
revoke all on function public.adm_registrar_modo(boolean) from public, anon, authenticated;
grant execute on function public.adm_registrar_modo(boolean) to authenticated;

create or replace function public.adm_registro(p_limite integer default 100)
returns table (quando timestamptz, quem text, acao text, alvo text, antes jsonb, depois jsonb, motivo text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  return query select r.quando, r.quem_apelido, r.acao, r.alvo, r.antes, r.depois, r.motivo
    from public.registro_adm r order by r.quando desc limit least(greatest(coalesce(p_limite, 100), 1), 500);
end;
$$;
revoke all on function public.adm_registro(integer) from public, anon, authenticated;
grant execute on function public.adm_registro(integer) to authenticated;

-- ============================================================================================================
-- 3. Equipe: a lista, dar e tirar ADM e o título (só o dono)
-- ============================================================================================================
create or replace function public.adm_equipe()
returns table (apelido text, papel text, titulo text, desde timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  return query select p.apelido, pa.papel, pa.titulo, pa.criado_em
    from public.papeis pa join public.perfis p on p.id = pa.conta
    order by (pa.papel = 'dono') desc, p.apelido;
end;
$$;
revoke all on function public.adm_equipe() from public, anon, authenticated;
grant execute on function public.adm_equipe() to authenticated;

-- Dar ADM (com o título) ou tirar. Só o dono. O dono nunca perde o cargo por aqui.
create or replace function public.adm_definir_adm(p_apelido text, p_adm boolean, p_titulo text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conta uuid;
  v_antes jsonb;
begin
  if not public.eh_dono() then raise exception 'só o dono dá ou tira ADM' using errcode = '42501'; end if;
  select id into v_conta from public.perfis where lower(apelido) = lower(btrim(p_apelido));
  if v_conta is null then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  if exists (select 1 from public.papeis where conta = v_conta and papel = 'dono') then
    return jsonb_build_object('ok', false, 'motivo', 'ehODono');
  end if;
  select to_jsonb(pa) - 'conta' into v_antes from public.papeis pa where conta = v_conta;
  if p_adm then
    insert into public.papeis (conta, papel, titulo) values (v_conta, 'adm', nullif(btrim(coalesce(p_titulo, '')), ''))
      on conflict (conta) do update set titulo = coalesce(nullif(btrim(coalesce(p_titulo, '')), ''), public.papeis.titulo);
  else
    delete from public.papeis where conta = v_conta and papel = 'adm';
  end if;
  perform public.registrar_adm(case when p_adm then 'deu_adm' else 'tirou_adm' end, btrim(p_apelido), v_antes,
    (select to_jsonb(pa) - 'conta' from public.papeis pa where conta = v_conta), null);
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_definir_adm(text, boolean, text) from public, anon, authenticated;
grant execute on function public.adm_definir_adm(text, boolean, text) to authenticated;

-- O título de um ADM (ou do próprio dono). Só o dono.
create or replace function public.adm_definir_titulo(p_apelido text, p_titulo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conta uuid;
  v_antes text;
  v_novo text := nullif(btrim(coalesce(p_titulo, '')), '');
begin
  if not public.eh_dono() then raise exception 'só o dono define os títulos' using errcode = '42501'; end if;
  if v_novo is not null and char_length(v_novo) > 24 then return jsonb_build_object('ok', false, 'motivo', 'tituloLongo'); end if;
  select pa.conta, pa.titulo into v_conta, v_antes from public.papeis pa join public.perfis p on p.id = pa.conta
    where lower(p.apelido) = lower(btrim(p_apelido));
  if v_conta is null then return jsonb_build_object('ok', false, 'motivo', 'naoEhAdm'); end if;
  update public.papeis set titulo = v_novo where conta = v_conta;
  perform public.registrar_adm('mudou_titulo', btrim(p_apelido), to_jsonb(v_antes), to_jsonb(v_novo), null);
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_definir_titulo(text, text) from public, anon, authenticated;
grant execute on function public.adm_definir_titulo(text, text) to authenticated;

-- ============================================================================================================
-- 4. Suspensão e banimento (nunca apagar: a conta fica marcada)
-- ============================================================================================================
create table if not exists public.punicoes (
  id bigint generated always as identity primary key,
  conta uuid not null references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('suspensao', 'banimento')),
  motivo text not null check (char_length(btrim(motivo)) between 3 and 500),
  ate timestamptz, -- null no banimento (para sempre, até um ADM desfazer)
  criada_em timestamptz not null default now(),
  criada_por uuid references auth.users (id) on delete set null,
  desfeita_em timestamptz,
  desfeita_por uuid references auth.users (id) on delete set null
);
create index if not exists punicoes_da_conta on public.punicoes (conta, criada_em desc);
alter table public.punicoes enable row level security;
revoke all on table public.punicoes from anon, authenticated;

-- A punição que vale agora para uma conta (interna)
create or replace function public.punicao_ativa(p_conta uuid)
returns public.punicoes
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.punicoes
  where conta = p_conta and desfeita_em is null and (ate is null or ate > now())
  order by (tipo = 'banimento') desc, criada_em desc limit 1;
$$;
revoke all on function public.punicao_ativa(uuid) from public, anon, authenticated;

-- A conta logada está suspensa ou banida? A tela mostra o motivo e o prazo ao tentar entrar.
create or replace function public.minha_punicao()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v public.punicoes;
begin
  if auth.uid() is null then return null; end if;
  v := public.punicao_ativa(auth.uid());
  if v.id is null then return null; end if;
  return jsonb_build_object('tipo', v.tipo, 'motivo', v.motivo, 'ate', v.ate);
end;
$$;
revoke all on function public.minha_punicao() from public, anon, authenticated;
grant execute on function public.minha_punicao() to authenticated;

-- p_dias: 1, 7, 30 ou outro (só na suspensão)
create or replace function public.adm_punir(p_apelido text, p_tipo text, p_dias integer, p_motivo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conta uuid;
  v_ate timestamptz;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if p_tipo not in ('suspensao', 'banimento') then return jsonb_build_object('ok', false, 'motivo', 'tipo'); end if;
  if char_length(btrim(coalesce(p_motivo, ''))) < 3 then return jsonb_build_object('ok', false, 'motivo', 'semMotivo'); end if;
  select id into v_conta from public.perfis where lower(apelido) = lower(btrim(p_apelido));
  if v_conta is null then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  if v_conta = auth.uid() then return jsonb_build_object('ok', false, 'motivo', 'propriaConta'); end if;
  -- o dono não é punido; um ADM só é punido pelo dono
  if exists (select 1 from public.papeis where conta = v_conta and papel = 'dono') then
    return jsonb_build_object('ok', false, 'motivo', 'ehODono');
  end if;
  if exists (select 1 from public.papeis where conta = v_conta) and not public.eh_dono() then
    return jsonb_build_object('ok', false, 'motivo', 'soODono');
  end if;
  if p_tipo = 'suspensao' then
    if p_dias is null or p_dias < 1 or p_dias > 3650 then return jsonb_build_object('ok', false, 'motivo', 'prazo'); end if;
    v_ate := now() + make_interval(days => p_dias);
  end if;
  insert into public.punicoes (conta, tipo, motivo, ate, criada_por) values (v_conta, p_tipo, btrim(p_motivo), v_ate, auth.uid());
  -- a sessão aberta cai no próximo sinal
  delete from public.sessoes where conta = v_conta;
  perform public.registrar_adm(case when p_tipo = 'banimento' then 'baniu' else 'suspendeu' end, btrim(p_apelido), null,
    jsonb_build_object('tipo', p_tipo, 'ate', v_ate), p_motivo);
  return jsonb_build_object('ok', true, 'ate', v_ate);
end;
$$;
revoke all on function public.adm_punir(text, text, integer, text) from public, anon, authenticated;
grant execute on function public.adm_punir(text, text, integer, text) to authenticated;

create or replace function public.adm_desfazer_punicao(p_apelido text, p_motivo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conta uuid;
  v_quantas integer;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  select id into v_conta from public.perfis where lower(apelido) = lower(btrim(p_apelido));
  if v_conta is null then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  update public.punicoes set desfeita_em = now(), desfeita_por = auth.uid()
    where conta = v_conta and desfeita_em is null and (ate is null or ate > now());
  get diagnostics v_quantas = row_count;
  perform public.registrar_adm('desfez_punicao', btrim(p_apelido), jsonb_build_object('punicoes', v_quantas), null, p_motivo);
  return jsonb_build_object('ok', true, 'desfeitas', v_quantas);
end;
$$;
revoke all on function public.adm_desfazer_punicao(text, text) from public, anon, authenticated;
grant execute on function public.adm_desfazer_punicao(text, text) to authenticated;

-- A conta punida não abre sessão (o mesmo abrir_sessao do 001, com a punição na frente: devolve 'punida')
create or replace function public.abrir_sessao(p_sessao uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conta uuid := auth.uid();
  v_atual public.sessoes%rowtype;
begin
  if v_conta is null then
    raise exception 'sem login' using errcode = '28000';
  end if;
  if (public.punicao_ativa(v_conta)).id is not null then
    return 'punida';
  end if;
  perform pg_advisory_xact_lock(hashtext(v_conta::text));
  select * into v_atual from public.sessoes where conta = v_conta;
  if found and v_atual.sessao <> p_sessao and v_atual.ultimo_sinal > now() - interval '3 minutes' then
    return 'em_uso';
  end if;
  insert into public.sessoes (conta, sessao, ultimo_sinal) values (v_conta, p_sessao, now())
    on conflict (conta) do update set sessao = excluded.sessao, ultimo_sinal = now();
  return 'ok';
end;
$$;

-- A conta punida também não registra partidas (uma regra a mais, que vale junto com a do 001)
drop policy if exists "partidas: conta punida não registra" on public.partidas;
create policy "partidas: conta punida não registra" on public.partidas as restrictive
  for insert to authenticated with check ((public.punicao_ativa((select auth.uid()))).id is null);
grant execute on function public.punicao_ativa(uuid) to authenticated;

-- ============================================================================================================
-- 5. Jogadores: buscar, ver e corrigir (sempre com motivo e o "antes → depois")
-- ============================================================================================================
create or replace function public.adm_buscar_jogadores(p_busca text default '', p_limite integer default 50)
returns table (apelido text, confirmada boolean, criada_em timestamptz, ultimo_acesso timestamptz, papel text, titulo text,
               teste boolean, punicao jsonb, nivel_total bigint, ouro bigint, partidas bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  return query
    select p.apelido, u.email_confirmed_at is not null, p.criado_em, coalesce(se.ultimo_sinal, u.last_sign_in_at),
      pa.papel, pa.titulo, p.fora_do_ranking,
      (select case when pu.id is null then null else jsonb_build_object('tipo', pu.tipo, 'motivo', pu.motivo, 'ate', pu.ate) end
         from (select (public.punicao_ativa(p.id)).*) pu),
      (select sum((pe ->> 'nivel')::numeric)::bigint from jsonb_array_elements(s.progresso -> 'personagens') pe),
      (s.progresso ->> 'ouro')::numeric::bigint,
      (select count(*) from public.partidas x where x.conta = p.id)
    from public.perfis p
    join auth.users u on u.id = p.id
    left join public.sessoes se on se.conta = p.id
    left join public.saves s on s.conta = p.id
    left join public.papeis pa on pa.conta = p.id
    where coalesce(btrim(p_busca), '') = '' or p.apelido ilike '%' || btrim(p_busca) || '%'
    order by coalesce(se.ultimo_sinal, u.last_sign_in_at) desc nulls last
    limit least(greatest(coalesce(p_limite, 50), 1), 200);
end;
$$;
revoke all on function public.adm_buscar_jogadores(text, integer) from public, anon, authenticated;
grant execute on function public.adm_buscar_jogadores(text, integer) to authenticated;

-- Um jogador por inteiro: o save (com os personagens e os itens), as últimas partidas e as punições
create or replace function public.adm_jogador(p_apelido text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_conta uuid;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  select id into v_conta from public.perfis where lower(apelido) = lower(btrim(p_apelido));
  if v_conta is null then return null; end if;
  return jsonb_build_object(
    'apelido', (select apelido from public.perfis where id = v_conta),
    'save', (select jsonb_build_object('versao', versao, 'salvoEm', salvo_em, 'progresso', progresso) from public.saves where conta = v_conta),
    'partidas', coalesce((select jsonb_agg(to_jsonb(x) - 'conta' order by x.jogada_em desc)
                          from (select * from public.partidas where conta = v_conta order by jogada_em desc limit 30) x), '[]'::jsonb),
    'punicoes', coalesce((select jsonb_agg(jsonb_build_object('tipo', tipo, 'motivo', motivo, 'ate', ate, 'criadaEm', criada_em, 'desfeitaEm', desfeita_em) order by criada_em desc)
                          from public.punicoes where conta = v_conta), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.adm_jogador(text) from public, anon, authenticated;
grant execute on function public.adm_jogador(text) to authenticated;

-- Corrigir o save (ouro, itens, nível): grava uma versão nova (o jogo do jogador, se estiver aberto, carrega a versão
-- mais nova do banco no próximo salvamento). p_resumo: o "antes → depois" do que mudou, montado pela tela.
create or replace function public.adm_corrigir_progresso(p_apelido text, p_progresso jsonb, p_resumo jsonb, p_motivo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conta uuid;
  v_versao integer;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_motivo, ''))) < 3 then return jsonb_build_object('ok', false, 'motivo', 'semMotivo'); end if;
  if jsonb_typeof(p_progresso) <> 'object' or jsonb_typeof(p_progresso -> 'personagens') is distinct from 'array'
     or jsonb_typeof(p_progresso -> 'ouro') is distinct from 'number' or (p_progresso ->> 'ouro')::numeric not between 0 and 1000000000000 then
    return jsonb_build_object('ok', false, 'motivo', 'formato');
  end if;
  select id into v_conta from public.perfis where lower(apelido) = lower(btrim(p_apelido));
  if v_conta is null then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  if exists (select 1 from public.papeis where conta = v_conta and papel = 'dono') and not public.eh_dono() then
    return jsonb_build_object('ok', false, 'motivo', 'soODono');
  end if;
  insert into public.saves as s (conta, versao, formato, progresso, salvo_em)
    values (v_conta, 1, 1, p_progresso, now())
    on conflict (conta) do update set versao = s.versao + 1, progresso = excluded.progresso, salvo_em = now()
    returning versao into v_versao;
  perform public.registrar_adm('corrigiu_progresso', btrim(p_apelido), p_resumo -> 'antes', p_resumo -> 'depois', p_motivo);
  return jsonb_build_object('ok', true, 'versao', v_versao);
end;
$$;
revoke all on function public.adm_corrigir_progresso(text, jsonb, jsonb, text) from public, anon, authenticated;
grant execute on function public.adm_corrigir_progresso(text, jsonb, jsonb, text) to authenticated;

-- ============================================================================================================
-- 6. Painel: os números do jogo
-- ============================================================================================================
create or replace function public.adm_painel()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  return jsonb_build_object(
    'cadastrados', (select count(*) from public.perfis),
    'confirmadas', (select count(*) from auth.users where email_confirmed_at is not null),
    'ativosHoje', (select count(*) from public.perfis p join auth.users u on u.id = p.id
                   left join public.sessoes s on s.conta = p.id
                   where greatest(s.ultimo_sinal, u.last_sign_in_at) > now() - interval '1 day'),
    'ativosNaSemana', (select count(*) from public.perfis p join auth.users u on u.id = p.id
                       left join public.sessoes s on s.conta = p.id
                       where greatest(s.ultimo_sinal, u.last_sign_in_at) > now() - interval '7 days'),
    'partidasPorDia', coalesce((select jsonb_agg(jsonb_build_object('dia', dia, 'partidas', n) order by dia)
                                from (select (jogada_em at time zone 'America/Sao_Paulo')::date as dia, count(*) as n
                                      from public.partidas where jogada_em > now() - interval '14 days' group by 1) d), '[]'::jsonb),
    'ouroMedio', (select round(avg((progresso ->> 'ouro')::numeric)) from public.saves),
    'xpMedio', (select round(avg(x)) from (select sum((pe ->> 'xp')::numeric) as x from public.saves s,
                jsonb_array_elements(s.progresso -> 'personagens') pe group by s.conta) t),
    'monstros', (select coalesce(sum((progresso -> 'estatisticas' ->> 'monstrosDerrotados')::numeric), 0) from public.saves),
    'resultados', coalesce((select jsonb_object_agg(resultado, n) from (select resultado, count(*) as n from public.partidas group by 1) r), '{}'::jsonb),
    'classes', coalesce((select jsonb_object_agg(classe, n) from (select progresso ->> 'lider' as classe, count(*) as n
                         from public.saves where progresso ->> 'lider' is not null group by 1) c), '{}'::jsonb),
    'pendencias', (select count(*) from public.criacoes where situacao in ('pendente', 'mudanca')),
    'ultimasAcoes', coalesce((select jsonb_agg(jsonb_build_object('quando', quando, 'quem', quem_apelido, 'acao', acao, 'alvo', alvo) order by quando desc)
                              from (select * from public.registro_adm order by quando desc limit 10) r), '[]'::jsonb)
  );
end;
$$;

-- ============================================================================================================
-- 7. Balanceamento publicado: o jogo lê os números do banco por cima dos de src/dados (se o banco falhar ou o número
--    for inválido, vale o do código). Cada publicação é uma versão; dá para voltar a uma anterior.
-- ============================================================================================================
create table if not exists public.balanceamento (
  versao integer generated always as identity primary key,
  numeros jsonb not null check (jsonb_typeof(numeros) = 'object' and pg_column_size(numeros) <= 100000),
  nota text check (char_length(nota) <= 300),
  publicada_em timestamptz not null default now(),
  publicada_por uuid references auth.users (id) on delete set null,
  ativa boolean not null default false
);
create unique index if not exists balanceamento_uma_ativa on public.balanceamento ((ativa)) where ativa;
alter table public.balanceamento enable row level security;
revoke all on table public.balanceamento from anon, authenticated;

-- O que vale agora (qualquer um lê, até sem login: o jogo de todo mundo usa)
create or replace function public.balanceamento_atual()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('versao', versao, 'numeros', numeros) from public.balanceamento where ativa limit 1;
$$;
revoke all on function public.balanceamento_atual() from public;
grant execute on function public.balanceamento_atual() to anon, authenticated;

create or replace function public.adm_publicar_balanceamento(p_numeros jsonb, p_nota text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_antes jsonb;
  v_versao integer;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if jsonb_typeof(p_numeros) <> 'object' then return jsonb_build_object('ok', false, 'motivo', 'formato'); end if;
  select numeros into v_antes from public.balanceamento where ativa;
  update public.balanceamento set ativa = false where ativa;
  insert into public.balanceamento (numeros, nota, publicada_por, ativa) values (p_numeros, nullif(btrim(coalesce(p_nota, '')), ''), auth.uid(), true)
    returning versao into v_versao;
  perform public.registrar_adm('publicou_balanceamento', 'versão ' || v_versao, v_antes, p_numeros, p_nota);
  return jsonb_build_object('ok', true, 'versao', v_versao);
end;
$$;
revoke all on function public.adm_publicar_balanceamento(jsonb, text) from public, anon, authenticated;
grant execute on function public.adm_publicar_balanceamento(jsonb, text) to authenticated;

create or replace function public.adm_versoes_do_balanceamento()
returns table (versao integer, nota text, publicada_em timestamptz, quem text, ativa boolean, numeros jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  return query select b.versao, b.nota, b.publicada_em, p.apelido, b.ativa, b.numeros
    from public.balanceamento b left join public.perfis p on p.id = b.publicada_por order by b.versao desc limit 50;
end;
$$;
revoke all on function public.adm_versoes_do_balanceamento() from public, anon, authenticated;
grant execute on function public.adm_versoes_do_balanceamento() to authenticated;

-- Voltar a uma versão anterior (p_versao = 0: volta aos números do código, sem nenhuma ativa)
create or replace function public.adm_voltar_balanceamento(p_versao integer, p_motivo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if p_versao <> 0 and not exists (select 1 from public.balanceamento where versao = p_versao) then
    return jsonb_build_object('ok', false, 'motivo', 'naoAchou');
  end if;
  update public.balanceamento set ativa = false where ativa;
  if p_versao <> 0 then update public.balanceamento set ativa = true where versao = p_versao; end if;
  perform public.registrar_adm('voltou_balanceamento', case when p_versao = 0 then 'números do código' else 'versão ' || p_versao end, null, null, p_motivo);
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_voltar_balanceamento(integer, text) from public, anon, authenticated;
grant execute on function public.adm_voltar_balanceamento(integer, text) to authenticated;

-- ============================================================================================================
-- 8. Criação e Pendências: item, equipamento, mob, personagem/NPC e som, com o desenho (ou a imagem enviada) e o efeito
-- ============================================================================================================
create table if not exists public.criacoes (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('item', 'equipamento', 'mob', 'personagem', 'som')),
  nome text not null check (char_length(btrim(nome)) between 2 and 40),
  descricao text not null check (char_length(btrim(descricao)) between 3 and 600),
  campos jsonb not null default '{}'::jsonb check (pg_column_size(campos) <= 20000),
  efeito jsonb check (efeito is null or pg_column_size(efeito) <= 5000),
  precisa_programacao boolean not null default false,
  imagem text check (char_length(imagem) <= 400), -- o caminho no armazenamento (bucket "administracao")
  som text check (char_length(som) <= 400),
  desenho jsonb check (desenho is null or pg_column_size(desenho) <= 200000), -- o .atelie.json, se veio do Ateliê
  situacao text not null default 'pendente' check (situacao in ('pendente', 'mudanca', 'aprovada', 'recusada', 'paraOClaude')),
  comentario text check (char_length(comentario) <= 600),
  criada_por uuid references auth.users (id) on delete set null,
  criada_em timestamptz not null default now(),
  decidida_por uuid references auth.users (id) on delete set null,
  decidida_em timestamptz
);
create index if not exists criacoes_por_situacao on public.criacoes (situacao, criada_em desc);
alter table public.criacoes enable row level security;
revoke all on table public.criacoes from anon, authenticated;

create or replace function public.adm_criar(p_tipo text, p_nome text, p_descricao text, p_campos jsonb, p_efeito jsonb,
                                            p_precisa_programacao boolean, p_imagem text, p_som text, p_desenho jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  insert into public.criacoes (tipo, nome, descricao, campos, efeito, precisa_programacao, imagem, som, desenho, criada_por)
    values (p_tipo, btrim(p_nome), btrim(p_descricao), coalesce(p_campos, '{}'::jsonb), p_efeito, coalesce(p_precisa_programacao, false),
            p_imagem, p_som, p_desenho, auth.uid())
    returning id into v_id;
  perform public.registrar_adm('criou', p_tipo || ': ' || btrim(p_nome), null, jsonb_build_object('id', v_id), null);
  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;
revoke all on function public.adm_criar(text, text, text, jsonb, jsonb, boolean, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.adm_criar(text, text, text, jsonb, jsonb, boolean, text, text, jsonb) to authenticated;

create or replace function public.adm_criacoes(p_situacao text default null)
returns table (id bigint, tipo text, nome text, descricao text, campos jsonb, efeito jsonb, precisa_programacao boolean,
               imagem text, som text, desenho jsonb, situacao text, comentario text, quem text, criada_em timestamptz, decidida_em timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  return query select c.id, c.tipo, c.nome, c.descricao, c.campos, c.efeito, c.precisa_programacao, c.imagem, c.som, c.desenho,
      c.situacao, c.comentario, p.apelido, c.criada_em, c.decidida_em
    from public.criacoes c left join public.perfis p on p.id = c.criada_por
    where p_situacao is null or c.situacao = p_situacao
    order by c.criada_em desc limit 200;
end;
$$;
revoke all on function public.adm_criacoes(text) from public, anon, authenticated;
grant execute on function public.adm_criacoes(text) to authenticated;

-- Aprovar e publicar, pedir mudança, recusar ou mandar para o Claude
create or replace function public.adm_decidir(p_id bigint, p_situacao text, p_comentario text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_antes text;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if p_situacao not in ('mudanca', 'aprovada', 'recusada', 'paraOClaude') then return jsonb_build_object('ok', false, 'motivo', 'situacao'); end if;
  select situacao into v_antes from public.criacoes where id = p_id;
  if v_antes is null then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  if p_situacao = 'aprovada' and exists (select 1 from public.criacoes where id = p_id and precisa_programacao) then
    return jsonb_build_object('ok', false, 'motivo', 'precisaProgramacao');
  end if;
  update public.criacoes set situacao = p_situacao, comentario = nullif(btrim(coalesce(p_comentario, '')), ''),
    decidida_por = auth.uid(), decidida_em = now() where id = p_id;
  perform public.registrar_adm('decidiu_criacao', 'criação ' || p_id, to_jsonb(v_antes), to_jsonb(p_situacao), p_comentario);
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_decidir(bigint, text, text) from public, anon, authenticated;
grant execute on function public.adm_decidir(bigint, text, text) to authenticated;

-- As criações aprovadas (o jogo de qualquer um lê: os itens e equipamentos entram no catálogo)
create or replace function public.criacoes_aprovadas()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'tipo', tipo, 'nome', nome, 'descricao', descricao, 'campos', campos,
                                               'efeito', efeito, 'imagem', imagem) order by id), '[]'::jsonb)
  from public.criacoes where situacao = 'aprovada' and tipo in ('item', 'equipamento');
$$;
revoke all on function public.criacoes_aprovadas() from public;
grant execute on function public.criacoes_aprovadas() to anon, authenticated;

-- O Painel conta as pendências (a função do painel é criada antes da tabela na primeira vez: recriada aqui)
revoke all on function public.adm_painel() from public, anon, authenticated;
grant execute on function public.adm_painel() to authenticated;

-- Imagens e sons: o armazenamento "administracao" (qualquer um vê; só ADM envia, troca ou apaga)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('administracao', 'administracao', true, 5242880,
          array['image/png', 'image/webp', 'image/jpeg', 'audio/wav', 'audio/x-wav', 'audio/mpeg', 'audio/ogg', 'application/json'])
  on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "administracao: ADM envia" on storage.objects;
create policy "administracao: ADM envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'administracao' and public.eh_adm());
drop policy if exists "administracao: ADM troca" on storage.objects;
create policy "administracao: ADM troca" on storage.objects for update to authenticated
  using (bucket_id = 'administracao' and public.eh_adm());
drop policy if exists "administracao: ADM apaga" on storage.objects;
create policy "administracao: ADM apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'administracao' and public.eh_adm());

-- ============================================================================================================
-- 8b. Testes: marcar uma conta como de teste (fora do ranking) e zerar o ranking de teste (as partidas das contas de
--     teste). Criar a conta de teste é pelo cadastro normal do jogo (com o e-mail que o ADM escolher).
-- ============================================================================================================
create or replace function public.adm_marcar_teste(p_apelido text, p_teste boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conta uuid;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  select id into v_conta from public.perfis where lower(apelido) = lower(btrim(p_apelido));
  if v_conta is null then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  if exists (select 1 from public.papeis where conta = v_conta) then return jsonb_build_object('ok', false, 'motivo', 'ehDaEquipe'); end if;
  update public.perfis set fora_do_ranking = p_teste where id = v_conta;
  perform public.registrar_adm(case when p_teste then 'marcou_teste' else 'desmarcou_teste' end, btrim(p_apelido), null, null, null);
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_marcar_teste(text, boolean) from public, anon, authenticated;
grant execute on function public.adm_marcar_teste(text, boolean) to authenticated;

create or replace function public.adm_zerar_ranking_de_teste(p_motivo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quantas integer;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  delete from public.partidas where conta in (select id from public.perfis where fora_do_ranking);
  get diagnostics v_quantas = row_count;
  perform public.registrar_adm('zerou_ranking_de_teste', null, jsonb_build_object('partidas', v_quantas), null, p_motivo);
  return jsonb_build_object('ok', true, 'partidas', v_quantas);
end;
$$;
revoke all on function public.adm_zerar_ranking_de_teste(text) from public, anon, authenticated;
grant execute on function public.adm_zerar_ranking_de_teste(text) to authenticated;

-- ============================================================================================================
-- 9. O ranking com o título e a marca "ADM" (o mesmo do 005, com duas colunas a mais)
-- ============================================================================================================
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
        when 'melhoresPontuacoes' then (select max(x.pontuacao)::bigint from public.partidas x where x.conta = p.id)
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

-- ============================================================================================================
-- 10. Quem é quem (decidido pelo Pablo em 28/11). Pelo apelido de hoje, nunca pelo e-mail.
--     A antiga TesteA é a conta do Pablo: vira o DONO, com o apelido Pitufo, e volta ao ranking.
--     Lucas e Uener: ADM. Títulos: Pitufo, Little B e Linguiçaiolo.
-- ============================================================================================================
update public.perfis set apelido = 'Pitufo', fora_do_ranking = false
  where lower(apelido) = 'testea'
    and not exists (select 1 from public.perfis where lower(apelido) = 'pitufo');

insert into public.papeis (conta, papel, titulo)
  select id, 'dono', 'Pitufo' from public.perfis where lower(apelido) = 'pitufo'
  on conflict (conta) do update set papel = 'dono', titulo = 'Pitufo';
insert into public.papeis (conta, papel, titulo)
  select id, 'adm', 'Little B' from public.perfis where lower(apelido) = 'lucas'
  on conflict (conta) do update set titulo = 'Little B';
insert into public.papeis (conta, papel, titulo)
  select id, 'adm', 'Linguiçaiolo' from public.perfis where lower(apelido) = 'uener'
  on conflict (conta) do update set titulo = 'Linguiçaiolo';

-- Conferir depois de rodar (deve listar Pitufo como dono e Lucas e Uener como adm, com os títulos):
-- select p.apelido, pa.papel, pa.titulo from public.papeis pa join public.perfis p on p.id = pa.conta;
