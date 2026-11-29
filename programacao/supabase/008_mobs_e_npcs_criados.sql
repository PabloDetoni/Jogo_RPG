-- ============================================================================================================
-- 008 · Mobs e NPCs criados pela equipe entram sozinhos no jogo (Parte 21, 28/11/2026). Depois do 006 (e do 007).
-- Como usar: no painel do Supabase, SQL Editor → New query → cole este arquivo inteiro → Run.
-- Pode rodar de novo sem estragar nada ("create or replace").
-- QUEM RODA: o Claude do chat (o Claude Code escreveu e não rodou).
--
-- Por quê: no 006, a lista das criações aprovadas (que o jogo de qualquer um lê) só trazia itens e equipamentos. Desde
-- a Parte 21, um mob ou um NPC criado na Administração, com o corpo (humanoide, quadrúpede ou amorfo) e o comportamento
-- de uma lista pronta, também entra no jogo sem programar: a lista passa a trazer os quatro tipos. Os sons continuam
-- de fora (pedem programação). Nada de novo é gravado: só a leitura muda.
-- ============================================================================================================
create or replace function public.criacoes_aprovadas()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'tipo', tipo, 'nome', nome, 'descricao', descricao, 'campos', campos,
                                               'efeito', efeito, 'imagem', imagem) order by id), '[]'::jsonb)
  from public.criacoes where situacao = 'aprovada' and tipo in ('item', 'equipamento', 'mob', 'personagem');
$$;
revoke all on function public.criacoes_aprovadas() from public;
grant execute on function public.criacoes_aprovadas() to anon, authenticated;

-- Conferir depois de rodar (deve devolver a lista, mesmo vazia: [])
-- select public.criacoes_aprovadas();
