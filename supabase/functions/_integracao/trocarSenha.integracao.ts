/**
 * Integração da `trocar-senha` (plano da Fase 1, STEP 1.10) contra a função publicada no dev. Quem
 * troca de senha são usuários criados aqui, pela `provisionar-usuario`, com o id da execução: nunca
 * os do seed (decisão 13). Os do seed só aparecem nas recusas, que não mudam nada, e o `master_admin`
 * de Alfa é quem cria os usuários da execução. Eles ficam no dev (a auditoria imutável os prende),
 * identificáveis pelo e-mail. Nenhuma senha vai para log, SQL ou mensagem de falha.
 */
import { assert, assertEquals, assertFalse, assertNotEquals } from '@std/assert';
import {
  abrirSessao,
  autenticar,
  chamar,
  chamarRest,
  type Criado,
  criadoDe,
  entrar,
  erroEsperado,
  lerAmbiente,
  literal,
  renovarSessao,
  type Resposta,
  sql,
  trocarPeloAuth,
} from './apoio.ts';

const FUNCAO = 'trocar-senha';
const ambiente = lerAmbiente();
const execucao = crypto.randomUUID().slice(0, 8);

const SEED = {
  masterAlfa: { id: '5eed0000-0000-4000-8000-00000000a001', email: 'master.alfa@exemplo.test' },
  inativoAlfa: { id: '5eed0000-0000-4000-8000-00000000a004', email: 'inativo.alfa@exemplo.test' },
  masterGama: { id: '5eed0000-0000-4000-8000-00000000c001', email: 'master.gama@exemplo.test' },
} as const;
const TENANT_ALFA = '5eed0000-0000-4000-8000-00000000a000';

const ORIGEM_DO_VITE = 'http://localhost:5173';
const ORIGEM_DE_PRODUCAO = 'https://maxis.vemperformar.com.br';

// Atende à política (8+, letras e números) e está nos vazamentos conhecidos (HIBP)
const SENHA_VAZADA = 'password1';

function emailDaExecucao(nome: string): string {
  return `int-${execucao}-${nome}@exemplo.test`;
}

/** Senha nova, válida e própria desta execução (nunca vazada). */
function senhaNova(rotulo: string): string {
  return `Nova${rotulo}${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}9`;
}

/** O Auth responde com `error_code` (formato antigo) ou `code` (com a versão da API). */
function codigoDoAuth(resposta: Resposta): unknown {
  return resposta.corpo?.error_code ?? resposta.corpo?.code;
}

interface Registro {
  readonly profile: { senha_provisoria: boolean; senha_alterada_em: string | null };
  readonly updatedBy: string | null;
  readonly eventos: Record<string, unknown>[];
}

/** O profile e os eventos `usuario.senha_alterada` do usuário, como o dono do banco lê. */
async function registroDe(usuario: Criado): Promise<Registro & { bruto: string }> {
  const [linha] = await sql<{
    profile: Registro['profile'];
    updated_by: string | null;
    eventos: Record<string, unknown>[];
    bruto: string;
  }>(`
    select jsonb_build_object(
        'senha_provisoria', p.senha_provisoria, 'senha_alterada_em', p.senha_alterada_em
      ) as profile,
      p.updated_by::text,
      (select coalesce(jsonb_agg(to_jsonb(e) - 'id' - 'created_at' order by e.created_at), '[]')
       from public.eventos_auditoria as e
       where e.alvo_id = p.id and e.acao = 'usuario.senha_alterada') as eventos,
      to_jsonb(p)::text || (
        select coalesce(jsonb_agg(to_jsonb(e)), '[]')::text
        from public.eventos_auditoria as e where e.alvo_id = p.id
      ) as bruto
    from public.profiles as p where p.id = ${literal(usuario.id)}
  `);
  assert(linha, `profile de ${usuario.email} não encontrado`);
  return {
    profile: linha.profile,
    updatedBy: linha.updated_by,
    eventos: linha.eventos,
    bruto: linha.bruto,
  };
}

Deno.test('trocar-senha no dev', async (t) => {
  const tokenDoMaster = await entrar(ambiente, SEED.masterAlfa.email);
  async function criarUsuario(nome: string): Promise<Criado> {
    const resposta = await chamar(ambiente, 'provisionar-usuario', {
      token: tokenDoMaster,
      corpo: {
        papel: 'user',
        nome: `${nome} da integração ${execucao}`,
        email: emailDaExecucao(nome),
      },
    });
    return criadoDe(resposta, 'user', TENANT_ALFA, SEED.masterAlfa.id);
  }
  // `ana` troca pela função; `bia` tenta pelo caminho direto do Auth
  const ana = await criarUsuario('ana');
  const bia = await criarUsuario('bia');

  await t.step('o preflight do navegador passa só pelas origens do app', async () => {
    for (const origem of [ORIGEM_DO_VITE, ORIGEM_DE_PRODUCAO]) {
      const resposta = await chamar(ambiente, FUNCAO, {
        metodo: 'OPTIONS',
        origem,
        semApikey: true,
        cabecalhos: {
          'access-control-request-method': 'POST',
          'access-control-request-headers': 'authorization, apikey, content-type, x-client-info',
        },
      });
      assertEquals(resposta.status, 204, origem);
      assertEquals(resposta.cabecalhos.get('access-control-allow-origin'), origem);
    }
    const outra = await chamar(ambiente, FUNCAO, {
      metodo: 'OPTIONS',
      origem: 'https://outra.exemplo.test',
      semApikey: true,
    });
    assertEquals(outra.status, 403);
  });

  await t.step('sem sessão: 401 da plataforma (verify_jwt) e da função', async () => {
    const semNada = await chamar(ambiente, FUNCAO, { semApikey: true, corpo: {} });
    assertEquals(semNada.status, 401);
    const soApikey = await chamar(ambiente, FUNCAO, { origem: ORIGEM_DO_VITE, corpo: {} });
    erroEsperado(soApikey, 401, 'sessao_invalida');
  });

  await t.step('inativo e empresa bloqueada: 403, e a senha não muda', async () => {
    const casos: [keyof typeof SEED, string][] = [
      ['inativoAlfa', 'usuario_inativo'],
      ['masterGama', 'empresa_bloqueada'],
    ];
    for (const [quem, codigo] of casos) {
      const resposta = await chamar(ambiente, FUNCAO, {
        token: await entrar(ambiente, SEED[quem].email),
        corpo: { senha_atual: ambiente.senhaDoSeed, nova_senha: senhaNova('Seed') },
      });
      erroEsperado(resposta, 403, codigo);
      // Continua entrando com a senha do seed
      await entrar(ambiente, SEED[quem].email);
    }
  });

  await t.step('entrada recusada: 400 por campo, e nada muda', async () => {
    const token = await entrar(ambiente, ana.email, ana.senha);
    const casos: [Record<string, unknown>, string][] = [
      [{ senha_atual: ana.senha, nova_senha: 'curta1' }, 'nova_senha'],
      [{ senha_atual: ana.senha, nova_senha: 'semnumeroalgum' }, 'nova_senha'],
      [{ senha_atual: ana.senha, nova_senha: ana.senha }, 'nova_senha'],
      [{ nova_senha: senhaNova('Ana') }, 'senha_atual'],
      [
        { senha_atual: ana.senha, nova_senha: senhaNova('Ana'), senha_provisoria: false },
        'senha_provisoria',
      ],
    ];
    for (const [corpo, campo] of casos) {
      const resposta = await chamar(ambiente, FUNCAO, { token, corpo });
      erroEsperado(resposta, 400, 'entrada_invalida');
      assertEquals(Object.keys(resposta.corpo?.error?.campos ?? {}), [campo]);
    }
    const errada = await chamar(ambiente, FUNCAO, {
      token,
      corpo: { senha_atual: `${ana.senha}x`, nova_senha: senhaNova('Ana') },
    });
    erroEsperado(errada, 401, 'senha_atual_incorreta');

    const { profile, eventos } = await registroDe(ana);
    assertEquals(profile.senha_provisoria, true);
    assertEquals(eventos, []);
    await entrar(ambiente, ana.email, ana.senha);
  });

  await t.step('senha vazada (HIBP) é recusada pela função', async () => {
    const resposta = await chamar(ambiente, FUNCAO, {
      token: await entrar(ambiente, ana.email, ana.senha),
      corpo: { senha_atual: ana.senha, nova_senha: SENHA_VAZADA },
    });
    erroEsperado(resposta, 400, 'entrada_invalida');
    assertEquals(Object.keys(resposta.corpo?.error?.campos ?? {}), ['nova_senha']);
    assertEquals((await registroDe(ana)).profile.senha_provisoria, true);
  });

  const primeira = senhaNova('Ana1');
  await t.step(
    'a troca obrigatória: 200, desmarca a provisória, grava o evento e encerra as demais sessões',
    async () => {
      const atual = await abrirSessao(ambiente, ana.email, ana.senha);
      const outra = await abrirSessao(ambiente, ana.email, ana.senha);

      const resposta = await chamar(ambiente, FUNCAO, {
        token: atual.token,
        corpo: { senha_atual: ana.senha, nova_senha: primeira },
      });

      assertEquals(resposta.status, 200, JSON.stringify(resposta.corpo?.error));
      assertEquals(resposta.corpo, { data: { ok: true } });
      assertEquals(resposta.cabecalhos.get('cache-control'), 'no-store');

      // A sessão que trocou continua; a outra não renova mais
      assertEquals((await renovarSessao(ambiente, atual.renovacao)).status, 200);
      const renovacaoDaOutra = await renovarSessao(ambiente, outra.renovacao);
      assertEquals(renovacaoDaOutra.status, 400, String(codigoDoAuth(renovacaoDaOutra)));

      // A senha provisória não entra mais; a nova, sim
      const comAProvisoria = await autenticar(ambiente, ana.email, ana.senha);
      assertEquals(
        [comAProvisoria.status, codigoDoAuth(comAProvisoria)],
        [400, 'invalid_credentials'],
      );
      await entrar(ambiente, ana.email, primeira);

      const { profile, updatedBy, eventos, bruto } = await registroDe(ana);
      assertEquals(profile.senha_provisoria, false);
      assert(profile.senha_alterada_em, 'senha_alterada_em vazia');
      assertEquals(updatedBy, ana.id);
      assertEquals(eventos, [{
        tenant_id: TENANT_ALFA,
        ator_profile_id: ana.id,
        acao: 'usuario.senha_alterada',
        alvo_tabela: 'profiles',
        alvo_id: ana.id,
        detalhes: { obrigatoria: true },
      }]);
      assertFalse(bruto.includes(ana.senha), 'a senha provisória está no banco');
      assertFalse(bruto.includes(primeira), 'a senha nova está no banco');
    },
  );

  await t.step('a troca voluntária exige a senha atual correta', async () => {
    const token = await entrar(ambiente, ana.email, primeira);
    const segunda = senhaNova('Ana2');

    const errada = await chamar(ambiente, FUNCAO, {
      token,
      corpo: { senha_atual: ana.senha, nova_senha: segunda },
    });
    erroEsperado(errada, 401, 'senha_atual_incorreta');
    assertEquals((await registroDe(ana)).eventos.length, 1);

    const certa = await chamar(ambiente, FUNCAO, {
      token,
      corpo: { senha_atual: primeira, nova_senha: segunda },
    });
    assertEquals(certa.status, 200, JSON.stringify(certa.corpo?.error));

    const { profile, eventos, bruto } = await registroDe(ana);
    assertEquals(profile.senha_provisoria, false);
    assertEquals(eventos.map((e) => e.detalhes), [{ obrigatoria: true }, { obrigatoria: false }]);
    assertFalse(bruto.includes(segunda), 'a senha nova está no banco');
    await entrar(ambiente, ana.email, segunda);
  });

  let tokenDaBia = '';
  await t.step(
    'o caminho direto do Auth exige a senha atual e não desmarca a provisória',
    async () => {
      const token = await entrar(ambiente, bia.email, bia.senha);
      tokenDaBia = token;
      const nova = senhaNova('Bia');

      const semAtual = await trocarPeloAuth(ambiente, token, { password: nova });
      assertEquals(
        [semAtual.status, codigoDoAuth(semAtual)],
        [400, 'current_password_required'],
      );
      const atualErrada = await trocarPeloAuth(ambiente, token, {
        password: nova,
        current_password: `${bia.senha}x`,
      });
      assertEquals(
        [atualErrada.status, codigoDoAuth(atualErrada)],
        [400, 'current_password_invalid'],
      );
      const vazada = await trocarPeloAuth(ambiente, token, {
        password: SENHA_VAZADA,
        current_password: bia.senha,
      });
      assertEquals([vazada.status, codigoDoAuth(vazada)], [422, 'weak_password']);
      assertEquals(vazada.corpo?.weak_password?.reasons, ['pwned']);

      // Quem sabe a senha atual troca por fora: o Auth aceita, mas a marca e o rastro do Maxis
      // não mudam, e o gate continua exigindo a troca pela função
      const comAtual = await trocarPeloAuth(ambiente, token, {
        password: nova,
        current_password: bia.senha,
      });
      assertEquals(comAtual.status, 200, String(codigoDoAuth(comAtual)));
      const { profile, eventos } = await registroDe(bia);
      assertEquals(profile, { senha_provisoria: true, senha_alterada_em: null });
      assertEquals(eventos, []);
      const acesso = await chamarRest(ambiente, token, 'POST', 'rpc/obter_meu_acesso', {});
      assertEquals(
        (acesso.corpo as { senha_provisoria?: boolean } | null)?.senha_provisoria,
        true,
      );
    },
  );

  await t.step('nenhuma chamada do cliente desmarca a provisória', async () => {
    // A sessão que trocou a senha pelo caminho direto continua valendo
    const token = tokenDaBia || await entrar(ambiente, bia.email, bia.senha);
    const direto = await chamarRest(ambiente, token, 'PATCH', `profiles?id=eq.${bia.id}`, {
      senha_provisoria: false,
    });
    assertNotEquals(direto.status, 200);
    assertNotEquals(direto.status, 204);
    const rpc = await chamarRest(ambiente, token, 'POST', 'rpc/registrar_senha_alterada', {
      usuario_id: bia.id,
    });
    assertNotEquals(rpc.status, 200);
    assertNotEquals(rpc.status, 204);
    assertEquals((await registroDe(bia)).profile.senha_provisoria, true);
  });
});
