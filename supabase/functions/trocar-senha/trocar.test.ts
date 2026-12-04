import { assert, assertEquals, assertFalse } from '@std/assert';
import { capturandoConsoleError } from '../_shared/consoleDeTeste.ts';
import { type ChamadaVista, fetchDeTeste } from '../_shared/fetchDeTeste.ts';
import {
  CHAVE_PUBLISHABLE_DE_TESTE,
  CHAVE_SECRETA_DE_TESTE,
  criarEmissorDeTeste,
} from '../_shared/jwtDeTeste.ts';
import type { Json } from '../_shared/resposta.ts';
import { trocarSenha } from './trocar.ts';

const URL_DO_PROJETO = 'https://ddaqbcfrplzdywpgilbf.supabase.co';
const URL_DA_FUNCAO = `${URL_DO_PROJETO}/functions/v1/trocar-senha`;

const USUARIO = '5eed0000-0000-4000-8000-00000000a005';
const TENANT_ALFA = '5eed0000-0000-4000-8000-00000000a000';

const SENHA_ATUAL = 'Provisoria23';
const SENHA_NOVA = 'MinhaSenha2026';
const PEDIDO = { senha_atual: SENHA_ATUAL, nova_senha: SENHA_NOVA };

const emissor = await criarEmissorDeTeste(URL_DO_PROJETO);

interface Cenario {
  /** O `obter_meu_acesso()` do chamador; o padrão é ativo, de empresa ativa e com a provisória. */
  readonly acesso?: Partial<Record<'papel' | 'ativo' | 'empresa_ativa' | 'senha_provisoria', Json>>;
  /** A resposta do Auth ao `PUT /auth/v1/user`; o padrão é 200 com o usuário. */
  readonly trocar?: Response;
  /** A resposta do PostgREST à RPC; o padrão é 204. */
  readonly registrar?: Response;
}

/** O projeto do teste: PostgREST e Auth, como respondem pela API. */
function projeto(cenario: Cenario = {}): ReturnType<typeof fetchDeTeste> {
  return fetchDeTeste(({ metodo, caminho }) => {
    if (metodo === 'POST' && caminho === '/rest/v1/rpc/obter_meu_acesso') {
      return Response.json({
        papel: 'user',
        nome: 'Chamador',
        ativo: true,
        empresa_ativa: true,
        senha_provisoria: true,
        ...cenario.acesso,
      });
    }
    if (metodo === 'GET' && caminho.startsWith('/rest/v1/profiles?select=tenant_id&')) {
      return Response.json([{ tenant_id: TENANT_ALFA }]);
    }
    if (metodo === 'PUT' && caminho === '/auth/v1/user') {
      return cenario.trocar ?? Response.json({ id: USUARIO, aud: 'authenticated' });
    }
    if (metodo === 'POST' && caminho === '/rest/v1/rpc/registrar_senha_alterada') {
      return cenario.registrar ?? new Response(null, { status: 204 });
    }
    return undefined;
  });
}

/** A recusa do Auth atual (`X-Supabase-Api-Version: 2024-01-01`): `code` e `message`. */
function recusaDoAuth(status: number, codigo: string, extra: Record<string, Json> = {}): Response {
  return Response.json({ code: codigo, message: `mensagem do Auth (${codigo})`, ...extra }, {
    status,
    headers: { 'x-supabase-api-version': '2024-01-01' },
  });
}

async function trocar(
  corpo: Json,
  doProjeto: { fetch: typeof fetch },
  token?: string,
): Promise<
  { status: number; corpo: Record<string, Record<string, unknown>>; cache: string | null }
> {
  const req = new Request(URL_DA_FUNCAO, {
    method: 'POST',
    headers: { authorization: `Bearer ${token ?? await emissor.assinar(USUARIO)}` },
    body: JSON.stringify(corpo),
  });
  const resposta = await trocarSenha(req, { ambiente: emissor.ambiente, fetch: doProjeto.fetch });
  return {
    status: resposta.status,
    corpo: await resposta.json(),
    cache: resposta.headers.get('cache-control'),
  };
}

function chamada(
  doProjeto: { chamadas: ChamadaVista[] },
  metodo: string,
  caminho: string,
): ChamadaVista | undefined {
  return doProjeto.chamadas.find((c) => c.metodo === metodo && c.caminho.startsWith(caminho));
}

function chegouAoAuth(doProjeto: { chamadas: ChamadaVista[] }): boolean {
  return doProjeto.chamadas.some((c) => c.caminho.startsWith('/auth/v1/'));
}

function registrou(doProjeto: { chamadas: ChamadaVista[] }): boolean {
  return chamada(doProjeto, 'POST', '/rest/v1/rpc/registrar_senha_alterada') !== undefined;
}

Deno.test('a troca obrigatória (senha provisória): 200, e o registro depois da troca', async () => {
  const doProjeto = projeto();

  const { status, corpo, cache } = await trocar(PEDIDO, doProjeto);

  assertEquals(status, 200);
  assertEquals(corpo, { data: { ok: true } });
  assertEquals(cache, 'no-store');
  const ordem = doProjeto.chamadas.map((c) => `${c.metodo} ${c.caminho.split('?')[0]}`);
  assertEquals(ordem.slice(-2), [
    'PUT /auth/v1/user',
    'POST /rest/v1/rpc/registrar_senha_alterada',
  ]);
});

Deno.test('a troca voluntária (senha já trocada) vai pelo mesmo caminho', async () => {
  const doProjeto = projeto({ acesso: { senha_provisoria: false } });

  const { status, corpo } = await trocar(PEDIDO, doProjeto);

  assertEquals([status, corpo], [200, { data: { ok: true } }]);
  assert(registrou(doProjeto));
});

Deno.test('o Auth troca com o token do próprio chamador e a senha atual, nunca pelo admin', async () => {
  const doProjeto = projeto();
  const token = await emissor.assinar(USUARIO);

  await trocar(PEDIDO, doProjeto, token);

  const noAuth = chamada(doProjeto, 'PUT', '/auth/v1/user');
  // A sessão do chamador: o Auth mantém esta e encerra as demais, e confere a senha atual
  assertEquals(noAuth?.cabecalhos.get('authorization'), `Bearer ${token}`);
  assertEquals(noAuth?.cabecalhos.get('apikey'), CHAVE_PUBLISHABLE_DE_TESTE);
  assertEquals(noAuth?.cabecalhos.get('x-supabase-api-version'), '2024-01-01');
  assertEquals(noAuth?.corpo, { password: SENHA_NOVA, current_password: SENHA_ATUAL });
  // O admin do Auth troca sem a senha atual e encerra todas as sessões, inclusive esta
  assertFalse(doProjeto.chamadas.some((c) => c.caminho.startsWith('/auth/v1/admin/')));
});

Deno.test('o registro vai pela RPC, com a chave secreta, só o id do chamador e sem senha', async () => {
  const doProjeto = projeto();

  await trocar(PEDIDO, doProjeto);

  const rpc = chamada(doProjeto, 'POST', '/rest/v1/rpc/registrar_senha_alterada');
  assertEquals(rpc?.cabecalhos.get('apikey'), CHAVE_SECRETA_DE_TESTE);
  assertEquals(rpc?.corpo, { usuario_id: USUARIO });
});

Deno.test('inativo, empresa bloqueada ou sem cadastro: 403, sem chegar ao Auth', async () => {
  const casos: [Cenario['acesso'], string][] = [
    [{ ativo: false }, 'usuario_inativo'],
    [{ empresa_ativa: false }, 'empresa_bloqueada'],
    [{ papel: null, ativo: null, empresa_ativa: null, senha_provisoria: null }, 'sem_cadastro'],
  ];
  for (const [acesso, codigo] of casos) {
    const doProjeto = projeto({ acesso });

    const { status, corpo } = await trocar(PEDIDO, doProjeto);

    assertEquals([status, corpo.error?.codigo], [403, codigo]);
    assertFalse(chegouAoAuth(doProjeto), codigo);
    assertFalse(registrou(doProjeto), codigo);
  }
});

Deno.test('sem sessão: 401, sem ler a entrada nem chegar ao Auth', async () => {
  const doProjeto = projeto();
  const req = new Request(URL_DA_FUNCAO, { method: 'POST', body: JSON.stringify(PEDIDO) });

  const resposta = await trocarSenha(req, { ambiente: emissor.ambiente, fetch: doProjeto.fetch });

  assertEquals(resposta.status, 401);
  assertEquals(doProjeto.chamadas, []);
  assertFalse(req.bodyUsed);
});

Deno.test('entrada inválida: 400 por campo, sem chegar ao Auth', async () => {
  const casos: [Json, string][] = [
    [{ ...PEDIDO, nova_senha: 'curta1' }, 'nova_senha'],
    [{ ...PEDIDO, nova_senha: SENHA_ATUAL }, 'nova_senha'],
    [{ nova_senha: SENHA_NOVA }, 'senha_atual'],
    [{ ...PEDIDO, senha_provisoria: false }, 'senha_provisoria'],
  ];
  for (const [pedido, campo] of casos) {
    const doProjeto = projeto();

    const { status, corpo } = await trocar(pedido, doProjeto);

    assertEquals([status, corpo.error?.codigo], [400, 'entrada_invalida']);
    assertEquals(Object.keys(corpo.error?.campos ?? {}), [campo]);
    assertFalse(chegouAoAuth(doProjeto), campo);
  }
});

Deno.test('senha atual que não confere: 401, sem registrar', async () => {
  for (const codigo of ['current_password_invalid', 'current_password_required']) {
    const doProjeto = projeto({ trocar: recusaDoAuth(400, codigo) });

    const { status, corpo } = await trocar(PEDIDO, doProjeto);

    assertEquals([status, corpo.error?.codigo], [401, 'senha_atual_incorreta'], codigo);
    assertFalse(registrou(doProjeto), codigo);
  }
});

Deno.test('a recusa da nova senha pelo Auth vira 400 no campo dela, sem registrar', async () => {
  const casos: [Response, string][] = [
    [
      recusaDoAuth(422, 'weak_password', { weak_password: { reasons: ['pwned'] } }),
      'Esta senha aparece em vazamentos de dados conhecidos. Escolha outra.',
    ],
    [
      recusaDoAuth(422, 'weak_password', { weak_password: { reasons: ['characters'] } }),
      'A nova senha não atende à política de senha.',
    ],
    [recusaDoAuth(422, 'same_password'), 'A nova senha precisa ser diferente da atual.'],
  ];
  for (const [trocarNoAuth, mensagem] of casos) {
    const doProjeto = projeto({ trocar: trocarNoAuth });

    const { status, corpo } = await trocar(PEDIDO, doProjeto);

    assertEquals([status, corpo.error?.codigo], [400, 'entrada_invalida']);
    assertEquals(corpo.error?.campos, { nova_senha: mensagem });
    assertFalse(registrou(doProjeto), mensagem);
  }
});

Deno.test('sessão que o Auth não reconhece mais: 401, sem registrar', async () => {
  const codigos = [
    'session_not_found',
    'session_expired',
    'bad_jwt',
    'no_authorization',
    'user_not_found',
  ];
  for (const codigo of codigos) {
    const doProjeto = projeto({ trocar: recusaDoAuth(403, codigo) });

    const { status, corpo } = await trocar(PEDIDO, doProjeto);

    assertEquals([status, corpo.error?.codigo], [401, 'sessao_invalida'], codigo);
    assertFalse(registrou(doProjeto), codigo);
  }
});

Deno.test('usuário banido no Auth: 403 de acesso suspenso, sem registrar', async () => {
  const doProjeto = projeto({ trocar: recusaDoAuth(403, 'user_banned') });

  const { status, corpo } = await trocar(PEDIDO, doProjeto);

  assertEquals([status, corpo.error?.codigo], [403, 'usuario_inativo']);
  assertFalse(registrou(doProjeto));
});

Deno.test('senha atual acima de 72 bytes: 401 como qualquer senha errada, sem ir ao Auth', async () => {
  const doProjeto = projeto();

  const { status, corpo } = await trocar({ ...PEDIDO, senha_atual: 'a1'.repeat(37) }, doProjeto);

  assertEquals([status, corpo.error?.codigo], [401, 'senha_atual_incorreta']);
  assertFalse(chegouAoAuth(doProjeto));
  assertFalse(registrou(doProjeto));
});

Deno.test('senha atual de exatamente 72 bytes (o limite do bcrypt) segue para o Auth', async () => {
  const doProjeto = projeto();

  const { status } = await trocar({ ...PEDIDO, senha_atual: 'a1'.repeat(36) }, doProjeto);

  assertEquals(status, 200);
  assertEquals(chamada(doProjeto, 'PUT', '/auth/v1/user')?.corpo, {
    password: SENHA_NOVA,
    current_password: 'a1'.repeat(36),
  });
});

Deno.test('outra falha do Auth: 500, sem registrar, com só o código no log', async () => {
  const casos: [Response, string][] = [
    [recusaDoAuth(400, 'reauthentication_needed'), 'reauthentication_needed'],
    [recusaDoAuth(429, 'over_request_rate_limit'), 'over_request_rate_limit'],
    [new Response('<html>fora do ar</html>', { status: 503 }), 'sem código'],
  ];
  for (const [trocarNoAuth, codigoNoLog] of casos) {
    const doProjeto = projeto({ trocar: trocarNoAuth });

    const { resultado, registros } = await capturandoConsoleError(() => trocar(PEDIDO, doProjeto));

    assertEquals([resultado.status, resultado.corpo.error?.codigo], [500, 'erro_interno']);
    assertFalse(registrou(doProjeto), codigoNoLog);
    assertEquals(registros, [`Falha ao trocar a senha no Auth: ${codigoNoLog}`]);
  }
});

Deno.test('o registro falha depois da troca: 500, com o id do usuário e o código no log', async () => {
  const doProjeto = projeto({
    registrar: Response.json({ code: '42501', message: 'permission denied', details: null }, {
      status: 403,
    }),
  });

  const { resultado, registros } = await capturandoConsoleError(() => trocar(PEDIDO, doProjeto));

  assertEquals([resultado.status, resultado.corpo.error?.codigo], [500, 'erro_interno']);
  assertEquals(registros, [
    `A senha do usuário ${USUARIO} mudou no Auth, mas o registro falhou: 42501`,
  ]);
});

Deno.test('nenhuma senha aparece no log, em nenhuma falha', async () => {
  const falhas: Cenario[] = [
    { trocar: recusaDoAuth(400, 'reauthentication_needed') },
    { trocar: new Response('fora do ar', { status: 502 }) },
    { registrar: Response.json({ code: 'XX000', message: 'x' }, { status: 500 }) },
  ];
  for (const falha of falhas) {
    const doProjeto = projeto(falha);

    const { registros } = await capturandoConsoleError(() => trocar(PEDIDO, doProjeto));

    assert(registros.length > 0);
    for (const senha of [SENHA_ATUAL, SENHA_NOVA]) {
      assertFalse(registros.some((linha) => linha.includes(senha)), registros.join('\n'));
    }
  }
});
