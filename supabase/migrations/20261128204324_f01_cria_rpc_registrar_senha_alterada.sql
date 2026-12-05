-- Fase 1, STEP 1.10: o registro da troca de senha (docs/plans/modelo-dados.md §4). A Edge Function
-- `trocar-senha` troca a senha no Auth e chama esta RPC, que desmarca a senha provisória, grava
-- `senha_alterada_em` e `updated_by` e o evento `usuario.senha_alterada` na mesma transação: se um
-- falha, nenhum fica. Se o evento ficasse para uma segunda chamada, a senha provisória poderia sair
-- sem rastro. O evento diz se a troca foi a obrigatória pelo que o banco tem, não pelo que a função
-- manda. É `security invoker`: roda com os grants da `service_role` (select e update em `profiles`,
-- insert nas colunas do evento), sem passar por cima de nada. A senha não passa por aqui: fica só
-- no Auth.

-- Funções
create function public.registrar_senha_alterada(usuario_id uuid)
returns void
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  tenant uuid;
  era_provisoria boolean;
begin
  -- `for update`: duas trocas ao mesmo tempo não leem a mesma marca
  select p.tenant_id, p.senha_provisoria
    into tenant, era_provisoria
  from public.profiles as p
  where p.id = registrar_senha_alterada.usuario_id
  for update;
  if not found then
    raise exception 'O usuário não tem profile.' using errcode = 'P0002';
  end if;

  update public.profiles as p
  set senha_provisoria = false,
      senha_alterada_em = pg_catalog.now(),
      updated_by = registrar_senha_alterada.usuario_id
  where p.id = registrar_senha_alterada.usuario_id;

  insert into public.eventos_auditoria (
    tenant_id, ator_profile_id, acao, alvo_tabela, alvo_id, detalhes
  )
  values (
    tenant,
    registrar_senha_alterada.usuario_id,
    'usuario.senha_alterada',
    'profiles',
    registrar_senha_alterada.usuario_id,
    pg_catalog.jsonb_build_object('obrigatoria', era_provisoria)
  );
end;
$$;

-- Grants. A função nova nasce com `execute` para PUBLIC e, em `public`, também para anon,
-- authenticated e service_role (privilégios padrão do projeto): revoga-se tudo e concede-se só à
-- Edge Function. O cliente não tem caminho para desmarcar a senha provisória
revoke execute on function public.registrar_senha_alterada(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.registrar_senha_alterada(uuid) to service_role;

-- Comentários
comment on function public.registrar_senha_alterada(uuid) is
  'Desmarca a senha provisória, grava senha_alterada_em e updated_by e o evento usuario.senha_alterada na mesma transação. Só a Edge Function trocar-senha chama, depois de trocar a senha no Auth.';
