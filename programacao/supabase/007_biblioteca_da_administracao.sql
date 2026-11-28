-- ============================================================================================================
-- 007 · A biblioteca de imagens e sons da Administração (28/11/2026). Depois do 006.
-- Como usar: no painel do Supabase, SQL Editor → New query → cole este arquivo inteiro → Run.
-- Pode rodar de novo sem estragar nada (a política é apagada antes).
-- QUEM RODA: o Claude do chat (o Claude Code escreveu e não rodou).
--
-- Por quê: o 006 deixou a equipe enviar, trocar e apagar arquivos no armazenamento "administracao", mas não LISTAR.
-- No Supabase, listar os arquivos e apagar um arquivo também pedem a leitura (select) da tabela storage.objects; sem
-- ela, a aba "Imagens e sons" fica vazia e apagar não apaga nada (o roteiro testar:administracao achou, 28/11).
-- Os arquivos continuam abertos para qualquer um pelo endereço público (o bucket é público); só a LISTA é da equipe.
-- ============================================================================================================
drop policy if exists "administracao: ADM lista" on storage.objects;
create policy "administracao: ADM lista" on storage.objects for select to authenticated
  using (bucket_id = 'administracao' and public.eh_adm());

-- Conferir depois de rodar (deve listar as 4 políticas "administracao: ..."):
-- select policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'administracao%';
