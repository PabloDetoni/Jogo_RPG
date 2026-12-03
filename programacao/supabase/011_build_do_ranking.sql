-- ============================================================================================================
-- 011: a build do 1º de cada classe no Salão da Glória (Parte 53, 02/12/2026)
-- O Salão mostra "Ver a build" no 1º lugar de "Os maiores de cada classe": o nível, os atributos, as habilidades da
-- árvore, as habilidades nas teclas e o equipamento daquele personagem. O save é só do dono (RLS), então quem lê é
-- esta função, que devolve só esse pedaço do personagem e só de quem aparece no ranking (nem conta punida, nem conta
-- fora do ranking, como as de teste). Aberta para todos, até sem login, como o próprio ranking.
-- Rodar no SQL Editor do Supabase (o Claude do chat roda). Sem ela, o botão avisa que a build ainda não está pronta.
-- ============================================================================================================
create or replace function public.build_do_ranking(p_apelido text, p_classe text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'classe', pe ->> 'classe',
    'nivel', pe -> 'nivel',
    'atributos', coalesce(pe -> 'atributos', '{}'::jsonb),
    'habilidades', coalesce(pe -> 'habilidades', '{}'::jsonb),
    'ativas', coalesce(pe -> 'ativas', '[]'::jsonb),
    'equipamento', coalesce(pe -> 'equipamento', '{}'::jsonb)
  )
  from public.perfis p
  join public.saves s on s.conta = p.id
  cross join lateral jsonb_array_elements(s.progresso -> 'personagens') pe
  where lower(p.apelido) = lower(p_apelido)
    and pe ->> 'classe' = p_classe
    and not p.fora_do_ranking
    and (public.punicao_ativa(p.id)).id is null
  limit 1;
$$;
revoke all on function public.build_do_ranking(text, text) from public;
grant execute on function public.build_do_ranking(text, text) to anon, authenticated;
