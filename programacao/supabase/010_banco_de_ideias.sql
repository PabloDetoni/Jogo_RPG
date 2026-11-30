-- ============================================================================================================
-- 010 · O Banco de Ideias da equipe (Parte 38, Fase Extra, 30/11/2026)
-- Como usar: no painel do Supabase, SQL Editor → New query → cole este arquivo inteiro → Run (depois do 001 ao 009).
-- Pode rodar de novo sem estragar nada ("if not exists", "create or replace", políticas apagadas antes).
-- QUEM RODA: o Claude do chat (o Claude Code escreveu e não rodou).
--
-- Cada ideia (um chefe, um mob, um NPC, um item...) tem o tipo, o título, o autor, a descrição, os ataques, os
-- desenhos do Ateliê (o projeto .atelie.json e o PNG), os arquivos de referência (sons e imagens no armazenamento
-- "administracao", pasta ideias/), o estado (Ideia → Esboço → Em produção → Pronto para aprovar → Aprovada / Arquivada),
-- os comentários e o histórico. Só a equipe (eh_adm(), do 006) lê e escreve, e só pelas funções abaixo; cada ação
-- importante entra também no registro da equipe (registro_adm, que ninguém apaga).
-- ============================================================================================================

create table if not exists public.ideias (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('chefe', 'mob', 'npc', 'item', 'equipamento', 'personagem', 'bioma', 'som', 'mecanica', 'outro')),
  titulo text not null check (char_length(btrim(titulo)) between 3 and 80),
  descricao text not null default '' check (char_length(descricao) <= 4000),
  -- os ataques e o comportamento: [{ nome, descricao, dano, recarga }], tudo texto livre
  ataques jsonb not null default '[]'::jsonb check (jsonb_typeof(ataques) = 'array' and pg_column_size(ataques) <= 20000),
  estado text not null default 'ideia' check (estado in ('ideia', 'esboco', 'producao', 'prontaParaAprovar', 'aprovada', 'arquivada')),
  autor uuid references auth.users (id) on delete set null,
  autor_apelido text,
  criacao bigint references public.criacoes (id) on delete set null, -- a criação que nasceu dela ("Mandar para criações")
  criada_em timestamptz not null default now(),
  atualizada_em timestamptz not null default now()
);
create index if not exists ideias_por_data on public.ideias (atualizada_em desc);

create table if not exists public.ideias_desenhos (
  id bigint generated always as identity primary key,
  ideia bigint not null references public.ideias (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 80),
  base text check (base is null or char_length(base) <= 30), -- a base de onde começou (humanoide, urso, slime, branco...)
  atelie jsonb check (atelie is null or pg_column_size(atelie) <= 3000000), -- o projeto do Ateliê inteiro
  png text check (png is null or (char_length(png) <= 400000 and png like 'data:image/png;base64,%')), -- a imagem (miniatura e prévia)
  criado_por uuid references auth.users (id) on delete set null,
  criado_por_apelido text,
  criado_em timestamptz not null default now()
);
create index if not exists ideias_desenhos_da_ideia on public.ideias_desenhos (ideia, criado_em desc);

create table if not exists public.ideias_arquivos (
  id bigint generated always as identity primary key,
  ideia bigint not null references public.ideias (id) on delete cascade,
  tipo text not null check (tipo in ('som', 'imagem')),
  caminho text not null check (char_length(caminho) <= 400 and caminho like 'ideias/%'), -- no armazenamento "administracao"
  nome text not null check (char_length(nome) <= 120),
  tamanho integer not null check (tamanho between 0 and 5242880),
  criado_por uuid references auth.users (id) on delete set null,
  criado_por_apelido text,
  criado_em timestamptz not null default now()
);

create table if not exists public.ideias_comentarios (
  id bigint generated always as identity primary key,
  ideia bigint not null references public.ideias (id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 2000),
  autor uuid references auth.users (id) on delete set null,
  autor_apelido text,
  criado_em timestamptz not null default now()
);

create table if not exists public.ideias_historico (
  id bigint generated always as identity primary key,
  ideia bigint not null references public.ideias (id) on delete cascade,
  quando timestamptz not null default now(),
  quem uuid references auth.users (id) on delete set null,
  quem_apelido text,
  o_que text not null check (char_length(o_que) <= 200),
  detalhe jsonb check (detalhe is null or pg_column_size(detalhe) <= 20000)
);

-- RLS: só a equipe lê (as escritas passam pelas funções, que conferem a equipe e registram)
do $$
declare t text;
begin
  foreach t in array array['ideias', 'ideias_desenhos', 'ideias_arquivos', 'ideias_comentarios', 'ideias_historico'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
    execute format('grant select on table public.%I to authenticated', t);
    execute format('drop policy if exists "%s: a equipe lê" on public.%I', t, t);
    execute format('create policy "%s: a equipe lê" on public.%I for select to authenticated using (public.eh_adm())', t, t);
  end loop;
end $$;

-- O apelido de quem está logado
create or replace function public.ideias_quem()
returns text language sql stable security definer set search_path = ''
as $$ select apelido from public.perfis where id = auth.uid(); $$;
revoke all on function public.ideias_quem() from public, anon, authenticated;

-- Uma linha no histórico da ideia (e a data de atualização)
create or replace function public.ideias_anotar(p_ideia bigint, p_o_que text, p_detalhe jsonb default null)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.ideias_historico (ideia, quem, quem_apelido, o_que, detalhe) values (p_ideia, auth.uid(), public.ideias_quem(), p_o_que, p_detalhe);
  update public.ideias set atualizada_em = now() where id = p_ideia;
end;
$$;
revoke all on function public.ideias_anotar(bigint, text, jsonb) from public, anon, authenticated;

-- ------------------------------------------------------------------------------------------------------------
-- A lista, com o filtro (tipo, autor, estado; null = todos), a miniatura do último desenho e quantos comentários
-- ------------------------------------------------------------------------------------------------------------
create or replace function public.adm_ideias(p_tipo text default null, p_autor text default null, p_estado text default null)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', i.id, 'tipo', i.tipo, 'titulo', i.titulo, 'estado', i.estado, 'autor', i.autor_apelido,
      'tituloDoAutor', (select pa.titulo from public.papeis pa where pa.conta = i.autor),
      'atualizadaEm', i.atualizada_em,
      'miniatura', (select d.png from public.ideias_desenhos d where d.ideia = i.id order by d.criado_em desc limit 1),
      'comentarios', (select count(*) from public.ideias_comentarios c where c.ideia = i.id)
    ) order by i.atualizada_em desc)
    from public.ideias i
    where (p_tipo is null or i.tipo = p_tipo) and (p_estado is null or i.estado = p_estado)
      and (p_autor is null or lower(i.autor_apelido) = lower(p_autor))
  ), '[]'::jsonb);
end;
$$;
revoke all on function public.adm_ideias(text, text, text) from public, anon, authenticated;
grant execute on function public.adm_ideias(text, text, text) to authenticated;

-- Uma ideia inteira: os campos, os desenhos, os arquivos, os comentários e o histórico
create or replace function public.adm_ideia(p_id bigint)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare v public.ideias%rowtype;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  select * into v from public.ideias where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  return jsonb_build_object(
    'ok', true,
    'ideia', to_jsonb(v) || jsonb_build_object('tituloDoAutor', (select pa.titulo from public.papeis pa where pa.conta = v.autor)),
    'desenhos', coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'nome', d.nome, 'base', d.base, 'png', d.png, 'atelie', d.atelie,
                                                              'por', d.criado_por_apelido, 'em', d.criado_em) order by d.criado_em desc)
                          from public.ideias_desenhos d where d.ideia = p_id), '[]'::jsonb),
    'arquivos', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'tipo', a.tipo, 'caminho', a.caminho, 'nome', a.nome, 'tamanho', a.tamanho,
                                                              'por', a.criado_por_apelido, 'em', a.criado_em) order by a.criado_em desc)
                          from public.ideias_arquivos a where a.ideia = p_id), '[]'::jsonb),
    'comentarios', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'texto', c.texto, 'autor', c.autor_apelido, 'em', c.criado_em,
                                                                 'titulo', (select pa.titulo from public.papeis pa where pa.conta = c.autor)) order by c.criado_em)
                             from public.ideias_comentarios c where c.ideia = p_id), '[]'::jsonb),
    'historico', coalesce((select jsonb_agg(jsonb_build_object('quando', h.quando, 'quem', h.quem_apelido, 'oQue', h.o_que) order by h.quando desc)
                           from public.ideias_historico h where h.ideia = p_id), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.adm_ideia(bigint) from public, anon, authenticated;
grant execute on function public.adm_ideia(bigint) to authenticated;

-- Criar (p_id null) ou mudar uma ideia: { tipo, titulo, descricao, ataques }
create or replace function public.adm_ideia_salvar(p_id bigint, p_dados jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_id bigint;
  v_antes jsonb;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_dados ->> 'titulo', ''))) < 3 then return jsonb_build_object('ok', false, 'motivo', 'titulo'); end if;
  if p_id is null then
    insert into public.ideias (tipo, titulo, descricao, ataques, autor, autor_apelido)
    values (p_dados ->> 'tipo', btrim(p_dados ->> 'titulo'), coalesce(p_dados ->> 'descricao', ''), coalesce(p_dados -> 'ataques', '[]'::jsonb), auth.uid(), public.ideias_quem())
    returning id into v_id;
    perform public.ideias_anotar(v_id, 'criou a ideia');
    perform public.registrar_adm('criou_ideia', btrim(p_dados ->> 'titulo'), null, p_dados, null);
  else
    select to_jsonb(i) - 'atualizada_em' into v_antes from public.ideias i where id = p_id;
    if v_antes is null then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
    update public.ideias set tipo = p_dados ->> 'tipo', titulo = btrim(p_dados ->> 'titulo'), descricao = coalesce(p_dados ->> 'descricao', ''),
      ataques = coalesce(p_dados -> 'ataques', '[]'::jsonb) where id = p_id;
    v_id := p_id;
    perform public.ideias_anotar(v_id, 'mudou a descrição ou os ataques');
    perform public.registrar_adm('mudou_ideia', btrim(p_dados ->> 'titulo'), v_antes, p_dados, null);
  end if;
  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;
revoke all on function public.adm_ideia_salvar(bigint, jsonb) from public, anon, authenticated;
grant execute on function public.adm_ideia_salvar(bigint, jsonb) to authenticated;

-- O estado (Ideia → Esboço → Em produção → Pronto para aprovar → Aprovada / Arquivada); aprovar e arquivar só o dono
create or replace function public.adm_ideia_estado(p_id bigint, p_estado text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_antes text; v_titulo text;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if p_estado in ('aprovada', 'arquivada') and not public.eh_dono() then return jsonb_build_object('ok', false, 'motivo', 'soODono'); end if;
  select estado, titulo into v_antes, v_titulo from public.ideias where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  update public.ideias set estado = p_estado where id = p_id;
  perform public.ideias_anotar(p_id, 'mudou o estado: ' || v_antes || ' → ' || p_estado);
  perform public.registrar_adm('estado_da_ideia', v_titulo, jsonb_build_object('estado', v_antes), jsonb_build_object('estado', p_estado), null);
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_ideia_estado(bigint, text) from public, anon, authenticated;
grant execute on function public.adm_ideia_estado(bigint, text) to authenticated;

create or replace function public.adm_ideia_comentar(p_id bigint, p_texto text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if not exists (select 1 from public.ideias where id = p_id) then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  insert into public.ideias_comentarios (ideia, texto, autor, autor_apelido) values (p_id, btrim(p_texto), auth.uid(), public.ideias_quem());
  perform public.ideias_anotar(p_id, 'comentou');
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_ideia_comentar(bigint, text) from public, anon, authenticated;
grant execute on function public.adm_ideia_comentar(bigint, text) to authenticated;

-- Um desenho do Ateliê ligado à ideia (o projeto e o PNG)
create or replace function public.adm_ideia_desenho(p_id bigint, p_nome text, p_base text, p_atelie jsonb, p_png text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_id bigint;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if not exists (select 1 from public.ideias where id = p_id) then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  insert into public.ideias_desenhos (ideia, nome, base, atelie, png, criado_por, criado_por_apelido)
  values (p_id, btrim(p_nome), p_base, p_atelie, p_png, auth.uid(), public.ideias_quem()) returning id into v_id;
  -- a ideia que ainda era só ideia vira esboço
  update public.ideias set estado = 'esboco' where id = p_id and estado = 'ideia';
  perform public.ideias_anotar(p_id, 'salvou o desenho "' || btrim(p_nome) || '"');
  perform public.registrar_adm('desenho_da_ideia', btrim(p_nome), null, jsonb_build_object('ideia', p_id, 'base', p_base), null);
  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;
revoke all on function public.adm_ideia_desenho(bigint, text, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.adm_ideia_desenho(bigint, text, text, jsonb, text) to authenticated;

-- Um som ou uma imagem de referência (o arquivo já foi para o armazenamento, na pasta ideias/)
create or replace function public.adm_ideia_arquivo(p_id bigint, p_tipo text, p_caminho text, p_nome text, p_tamanho integer)
returns jsonb language plpgsql security definer set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  if not exists (select 1 from public.ideias where id = p_id) then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  insert into public.ideias_arquivos (ideia, tipo, caminho, nome, tamanho, criado_por, criado_por_apelido)
  values (p_id, p_tipo, p_caminho, p_nome, p_tamanho, auth.uid(), public.ideias_quem());
  perform public.ideias_anotar(p_id, 'mandou ' || case p_tipo when 'som' then 'o som' else 'a imagem' end || ' "' || p_nome || '"');
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_ideia_arquivo(bigint, text, text, text, integer) from public, anon, authenticated;
grant execute on function public.adm_ideia_arquivo(bigint, text, text, text, integer) to authenticated;

-- "Mandar para criações": liga a ideia aprovada à criação que nasceu dela
create or replace function public.adm_ideia_criacao(p_id bigint, p_criacao bigint)
returns jsonb language plpgsql security definer set search_path = ''
as $$
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  update public.ideias set criacao = p_criacao where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  perform public.ideias_anotar(p_id, 'mandou para as criações (nº ' || p_criacao || ')');
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_ideia_criacao(bigint, bigint) from public, anon, authenticated;
grant execute on function public.adm_ideia_criacao(bigint, bigint) to authenticated;

-- Apagar uma ideia: só o dono, ou o autor enquanto ela é só ideia ou esboço (o roteiro de testes apaga as dele)
create or replace function public.adm_ideia_apagar(p_id bigint)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v public.ideias%rowtype;
begin
  if not public.eh_adm() then raise exception 'só para ADM' using errcode = '42501'; end if;
  select * into v from public.ideias where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'motivo', 'naoAchou'); end if;
  if not public.eh_dono() and not (v.autor = auth.uid() and v.estado in ('ideia', 'esboco')) then
    return jsonb_build_object('ok', false, 'motivo', 'soODono');
  end if;
  delete from public.ideias where id = p_id;
  perform public.registrar_adm('apagou_ideia', v.titulo, to_jsonb(v), null, null);
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.adm_ideia_apagar(bigint) from public, anon, authenticated;
grant execute on function public.adm_ideia_apagar(bigint) to authenticated;
