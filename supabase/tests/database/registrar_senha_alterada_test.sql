-- Testes da RPC `registrar_senha_alterada()` (Fase 1, STEP 1.10): o registro que a Edge Function
-- `trocar-senha` faz depois de trocar a senha no Auth (docs/plans/modelo-dados.md §4, §5.2 e §5.3):
--   - desmarca a senha provisória, grava `senha_alterada_em` e `updated_by` (o próprio usuário) e o
--     evento `usuario.senha_alterada`, na mesma transação: se um falha, nenhum fica;
--   - o evento diz se a troca foi a obrigatória (o profile estava com a senha provisória), pelo que
--     o banco tem, não pelo que a função manda; o único argumento é o usuário: nenhum de senha;
--   - vale para todo papel, inclusive o `master_admin` (a proteção do STEP 1.3 não se aplica a
--     esses campos) e o `super_admin`, cujo evento não tem tenant;
--   - usuário sem profile é recusado, sem rastro;
--   - só a Edge Function (`service_role`) executa, e sem passar por cima dos grants. O cliente não
--     tem caminho para desmarcar a senha provisória sem trocar a senha.
--
-- Roda no projeto de dev, pelo MCP e por `npx supabase test db --remote=<ref do dev>`, numa
-- transação desfeita no fim. Nunca em produção.
begin;

\ir ../helpers/ambiente.psql

insert into tap (linha) select plan(23);

-- Fixtures: a empresa A com o master_admin e dois users, todos com a senha provisória (o padrão do
-- profile), e um super_admin
insert into fixture select 'A', pg_temp.criar_empresa('TSTA0000000199');
insert into fixture select 'MA', pg_temp.criar_usuario('master_admin', pg_temp.id('A'));
insert into fixture select 'U1', pg_temp.criar_usuario('user', pg_temp.id('A'));
insert into fixture select 'U2', pg_temp.criar_usuario('user', pg_temp.id('A'));
insert into fixture select 'S', pg_temp.criar_usuario('super_admin', null);

-- O profile e os eventos de troca de senha de um usuário, como o `postgres` lê
create function pg_temp.profile(nome_fixture text) returns jsonb
language sql stable
as $$
  select to_jsonb(p) - array['id', 'created_at', 'updated_at']
  from public.profiles as p
  where p.id = pg_temp.id(nome_fixture)
$$;

create function pg_temp.eventos(nome_fixture text) returns jsonb
language sql stable
as $$
  select coalesce(
    jsonb_agg(to_jsonb(e) - array['id', 'created_at'] order by e.created_at),
    '[]'::jsonb
  )
  from public.eventos_auditoria as e
  where e.alvo_id = pg_temp.id(nome_fixture) and e.acao = 'usuario.senha_alterada'
$$;

-- O evento esperado de uma troca
create function pg_temp.evento(nome_fixture text, tenant uuid, obrigatoria boolean) returns jsonb
language sql stable
as $$
  select jsonb_build_object(
    'tenant_id', tenant, 'ator_profile_id', pg_temp.id(nome_fixture),
    'acao', 'usuario.senha_alterada', 'alvo_tabela', 'profiles',
    'alvo_id', pg_temp.id(nome_fixture), 'detalhes', jsonb_build_object('obrigatoria', obrigatoria)
  )
$$;

-- A RPC pela assinatura exata: nula se não existir (o `coalesce` de cada asserção reprova)
create function pg_temp.rpc() returns regprocedure
language sql stable
as $$
  select to_regprocedure('public.registrar_senha_alterada(uuid)')
$$;

-- A chamada da Edge Function para um usuário (ou para um id qualquer)
create function pg_temp.registrar(usuario uuid) returns text
language sql stable
as $$
  select format('select public.registrar_senha_alterada(usuario_id => %L)', usuario)
$$;

-- Estrutura
insert into tap (linha) select ok(
  coalesce(
    (select not prosecdef
       and provolatile = 'v'
       and proconfig = array['search_path=""']
       and prorettype = 'void'::regtype
       and not proisstrict
     from pg_catalog.pg_proc
     where oid = pg_temp.rpc()),
    false
  ),
  'a RPC é security invoker, volatile, não strict, com search_path vazio, e não devolve nada'
);
insert into tap (linha) select is(
  (select proargnames from pg_catalog.pg_proc where oid = pg_temp.rpc()),
  array['usuario_id'],
  'o único argumento é o usuário: nenhum de senha, nenhuma marca vinda de fora'
);
insert into tap (linha) select is(
  (select count(*)::integer
   from pg_catalog.pg_proc
   where proname = 'registrar_senha_alterada' and pronamespace = 'public'::regnamespace),
  1,
  'a RPC não tem sobrecarga (com outros argumentos, como uma senha ou a marca)'
);

-- Privilégios
insert into tap (linha) select ok(
  coalesce(has_function_privilege('service_role', pg_temp.rpc(), 'execute'), false),
  'a Edge Function executa a RPC'
);
insert into tap (linha) select ok(
  coalesce(
    not has_function_privilege('anon', pg_temp.rpc(), 'execute')
      and not has_function_privilege('authenticated', pg_temp.rpc(), 'execute'),
    false
  ),
  'nem anon nem o usuário logado executam a RPC: o cliente não desmarca a senha provisória'
);

-- A troca obrigatória de U1
call pg_temp.acessar_como_service_role();
insert into tap (linha) select lives_ok(
  pg_temp.registrar(pg_temp.id('U1')),
  'a Edge Function registra a troca obrigatória'
);
call pg_temp.voltar_ao_postgres();
insert into tap (linha) select is(
  pg_temp.profile('U1'),
  jsonb_build_object(
    'tenant_id', pg_temp.id('A'), 'papel', 'user', 'nome', 'Usuário de teste',
    'email', 'teste-' || pg_temp.id('U1') || '@exemplo.test', 'telefone', null, 'ativo', true,
    'senha_provisoria', false, 'senha_alterada_em', now(), 'created_by', null,
    'updated_by', pg_temp.id('U1')
  ),
  'o profile sai da senha provisória, com a data e o próprio usuário como quem alterou'
);
insert into tap (linha) select is(
  pg_temp.eventos('U1'),
  jsonb_build_array(pg_temp.evento('U1', pg_temp.id('A'), true)),
  'um evento usuario.senha_alterada, do próprio usuário, marcado como a troca obrigatória'
);
insert into tap (linha) select is(
  pg_temp.profile('U2') ->> 'senha_provisoria',
  'true',
  'o outro usuário da empresa não muda'
);

-- A troca voluntária de U1, depois
call pg_temp.acessar_como_service_role();
insert into tap (linha) select lives_ok(
  pg_temp.registrar(pg_temp.id('U1')),
  'a Edge Function registra a troca voluntária'
);
call pg_temp.voltar_ao_postgres();
insert into tap (linha) select is(
  pg_temp.eventos('U1'),
  jsonb_build_array(
    pg_temp.evento('U1', pg_temp.id('A'), true), pg_temp.evento('U1', pg_temp.id('A'), false)
  ),
  'cada troca tem o seu evento; a voluntária sai marcada como não obrigatória'
);
insert into tap (linha) select is(
  pg_temp.profile('U1') ->> 'senha_provisoria',
  'false',
  'a troca voluntária mantém a senha provisória desmarcada'
);

-- O master_admin e o super_admin também saem da senha provisória
call pg_temp.acessar_como_service_role();
insert into tap (linha) select lives_ok(
  pg_temp.registrar(pg_temp.id('MA')),
  'a troca do master_admin passa pela proteção dele (papel, tenant e ativo não mudam)'
);
insert into tap (linha) select lives_ok(
  pg_temp.registrar(pg_temp.id('S')),
  'a troca do super_admin é registrada'
);
call pg_temp.voltar_ao_postgres();
insert into tap (linha) select is(
  pg_temp.profile('MA') - array['nome', 'email', 'telefone', 'created_by'],
  jsonb_build_object(
    'tenant_id', pg_temp.id('A'), 'papel', 'master_admin', 'ativo', true,
    'senha_provisoria', false, 'senha_alterada_em', now(), 'updated_by', pg_temp.id('MA')
  ),
  'o master_admin sai da senha provisória e continua dono e ativo na empresa'
);
insert into tap (linha) select is(
  pg_temp.eventos('MA') || pg_temp.eventos('S'),
  jsonb_build_array(
    pg_temp.evento('MA', pg_temp.id('A'), true), pg_temp.evento('S', null, true)
  ),
  'o evento do master_admin vai para o tenant dele; o do super_admin, sem tenant'
);

-- Sem profile, nada é gravado
call pg_temp.acessar_como_service_role();
insert into tap (linha) select throws_ok(
  pg_temp.registrar('00000000-0000-4000-8000-000000000000'),
  'P0002',
  'O usuário não tem profile.',
  'um usuário sem profile é recusado'
);
insert into tap (linha) select throws_ok(
  'select public.registrar_senha_alterada(usuario_id => null)',
  'P0002',
  'O usuário não tem profile.',
  'sem usuário, também (a RPC não é strict: nulo não passa em silêncio)'
);
call pg_temp.voltar_ao_postgres();
insert into tap (linha) select is(
  (select count(*)::integer
   from public.eventos_auditoria
   where acao = 'usuario.senha_alterada'
     and alvo_id = '00000000-0000-4000-8000-000000000000'),
  0,
  'a recusa não deixa evento'
);

-- Atomicidade: sem permissão de gravar o evento, o profile também não muda
revoke insert on public.eventos_auditoria from service_role;
call pg_temp.acessar_como_service_role();
insert into tap (linha) select throws_ok(
  pg_temp.registrar(pg_temp.id('U2')),
  '42501',
  null,
  'a falha do evento derruba a chamada'
);
call pg_temp.voltar_ao_postgres();
insert into tap (linha) select is(
  pg_temp.profile('U2') -> 'senha_provisoria',
  'true'::jsonb,
  'sem o evento, o profile continua com a senha provisória'
);

-- A RPC não passa por cima dos grants: sem o update em profiles, nada é gravado
grant insert on public.eventos_auditoria to service_role;
revoke update on public.profiles from service_role;
call pg_temp.acessar_como_service_role();
insert into tap (linha) select throws_ok(
  pg_temp.registrar(pg_temp.id('U2')),
  '42501',
  null,
  'a RPC roda com os grants de quem chama'
);
call pg_temp.voltar_ao_postgres();
insert into tap (linha) select ok(
  pg_temp.profile('U2') -> 'senha_provisoria' = 'true'::jsonb and pg_temp.eventos('U2') = '[]',
  'e não muda o profile nem deixa evento'
);

insert into tap (linha) select * from finish();
select linha from tap order by ordem;

rollback;
