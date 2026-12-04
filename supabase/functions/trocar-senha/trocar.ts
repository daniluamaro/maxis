import { resolveEnv } from '@supabase/server/core';
import { z } from 'zod';
import { identificarChamador, type OpcoesDoChamador } from '../_shared/chamador.ts';
import {
  erro,
  erroDeValidacao,
  erroInterno,
  type Resultado,
  sucesso,
} from '../_shared/resposta.ts';
import { lerEntrada } from '../_shared/validacao.ts';
import { type EntradaDaTroca, esquemaDaEntrada } from './entrada.ts';

// A recusa do Auth com a versão atual da API (`code`); a de fraqueza traz os motivos
const esquemaDaRecusa = z.object({
  code: z.string().optional(),
  weak_password: z.object({ reasons: z.array(z.string()).optional() }).optional(),
});

const SENHA_ATUAL_INCORRETA = new Set(['current_password_invalid', 'current_password_required']);
const SESSAO_INVALIDA = new Set([
  'session_not_found',
  'session_expired',
  'bad_jwt',
  'no_authorization',
  'user_not_found',
]);

// O bcrypt do Auth guarda até 72 bytes, e toda senha gravada passou por esse limite: uma senha atual
// maior nunca confere
const BYTES_MAXIMOS = 72;

function senhaAtualIncorreta(): Resultado<never> {
  return { ok: false, resposta: erro(401, 'senha_atual_incorreta', 'A senha atual não confere.') };
}

/**
 * A Edge Function `trocar-senha` (plano da Fase 1, STEP 1.10): a única saída da senha provisória,
 * e a troca voluntária. No fluxo do `supabase/CLAUDE.md §8`: identifica e confere o chamador (a
 * única que aceita quem ainda está com a provisória), valida a entrada, troca a senha no Auth e grava
 * a marca, a data e o evento `usuario.senha_alterada` numa transação, pela RPC.
 *
 * A troca vai pelo endpoint do próprio usuário (`PUT /auth/v1/user`), com o token dele, e não pelo
 * admin: assim o Auth confere a senha atual (`require_current_password`), aplica a política e o
 * HIBP, recusa a senha igual e encerra as demais sessões, mantendo esta. O admin trocaria sem a
 * senha atual e derrubaria todas.
 */
export async function trocarSenha(req: Request, opcoes: OpcoesDoChamador = {}): Promise<Response> {
  const identificado = await identificarChamador(req, { ...opcoes, aceitarSenhaProvisoria: true });
  if (!identificado.ok) return identificado.resposta;
  const { chamador, admin } = identificado.valor;

  const entrada = await lerEntrada(req, esquemaDaEntrada);
  if (!entrada.ok) return entrada.resposta;

  const trocada = await trocarNoAuth(req, entrada.valor, opcoes);
  if (!trocada.ok) return trocada.resposta;

  const { error: falhaDoRegistro } = await admin.rpc('registrar_senha_alterada', {
    usuario_id: chamador.id,
  });
  if (falhaDoRegistro) {
    // A senha já mudou e não há como desfazer: o id e o código bastam para reconstituir o rastro
    console.error(
      `A senha do usuário ${chamador.id} mudou no Auth, mas o registro falhou:`,
      falhaDoRegistro.code,
    );
    return erroInterno();
  }

  return sucesso({ ok: true });
}

/** Troca a senha no Auth com a sessão do chamador; a recusa prevista volta como resposta pronta. */
async function trocarNoAuth(
  req: Request,
  entrada: EntradaDaTroca,
  opcoes: OpcoesDoChamador,
): Promise<Resultado<undefined>> {
  if (new TextEncoder().encode(entrada.senha_atual).length > BYTES_MAXIMOS) {
    return senhaAtualIncorreta();
  }

  const { data: env, error: falhaDoAmbiente } = resolveEnv(opcoes.ambiente);
  const chavePublishable = env?.publishableKeys.default;
  if (falhaDoAmbiente || !chavePublishable) {
    console.error('Ambiente do Supabase incompleto: a função não chega ao Auth.');
    return { ok: false, resposta: erroInterno() };
  }

  const resposta = await (opcoes.fetch ?? fetch)(`${env.url}/auth/v1/user`, {
    method: 'PUT',
    headers: {
      apikey: chavePublishable,
      // O token já conferido pelo `identificarChamador`: é a sessão que fica
      Authorization: req.headers.get('Authorization') ?? '',
      'Content-Type': 'application/json',
      'X-Supabase-Api-Version': '2024-01-01',
    },
    body: JSON.stringify({ password: entrada.nova_senha, current_password: entrada.senha_atual }),
  });
  if (resposta.ok) {
    await resposta.body?.cancel();
    return { ok: true, valor: undefined };
  }

  const recusa = esquemaDaRecusa.safeParse(await resposta.json().catch(() => null));
  const codigo = recusa.success ? recusa.data.code : undefined;
  if (codigo && SENHA_ATUAL_INCORRETA.has(codigo)) return senhaAtualIncorreta();
  if (codigo === 'same_password') {
    return {
      ok: false,
      resposta: erroDeValidacao({ nova_senha: 'A nova senha precisa ser diferente da atual.' }),
    };
  }
  if (codigo === 'weak_password') {
    const vazada = recusa.success && recusa.data.weak_password?.reasons?.includes('pwned');
    return {
      ok: false,
      resposta: erroDeValidacao({
        nova_senha: vazada
          ? 'Esta senha aparece em vazamentos de dados conhecidos. Escolha outra.'
          : 'A nova senha não atende à política de senha.',
      }),
    };
  }
  if (codigo && SESSAO_INVALIDA.has(codigo)) {
    return {
      ok: false,
      resposta: erro(401, 'sessao_invalida', 'Sua sessão expirou. Entre de novo.'),
    };
  }
  // O Maxis desativa pelo profile, que o `identificarChamador` já confere; o ban do Auth é a mesma
  // suspensão, com a mesma resposta
  if (codigo === 'user_banned') {
    return {
      ok: false,
      resposta: erro(
        403,
        'usuario_inativo',
        'Seu acesso está suspenso. Procure o administrador da sua empresa.',
      ),
    };
  }
  // Só o código: a mensagem do Auth não ajuda e pode mudar
  console.error('Falha ao trocar a senha no Auth:', codigo ?? 'sem código');
  return { ok: false, resposta: erroInterno() };
}
