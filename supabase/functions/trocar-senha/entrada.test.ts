import { assert, assertEquals } from '@std/assert';
import type { Json } from '../_shared/resposta.ts';
import { lerEntrada } from '../_shared/validacao.ts';
import { type EntradaDaTroca, esquemaDaEntrada } from './entrada.ts';

function ler(corpo: Json): ReturnType<typeof lerEntrada<EntradaDaTroca>> {
  return lerEntrada(
    new Request('https://exemplo.test', { method: 'POST', body: JSON.stringify(corpo) }),
    esquemaDaEntrada,
  );
}

async function camposRecusados(corpo: Json): Promise<Record<string, string>> {
  const resultado = await ler(corpo);
  assert(!resultado.ok, 'era para recusar a entrada');
  assertEquals(resultado.resposta.status, 400);
  const { error } = await resultado.resposta.json();
  assertEquals(error.codigo, 'entrada_invalida');
  return error.campos;
}

const VALIDA = { senha_atual: 'Provisoria23', nova_senha: 'MinhaSenha2026' } as const;

Deno.test('a entrada: a senha atual e a nova, sem mexer em nenhuma', async () => {
  assertEquals(await ler(VALIDA), { ok: true, valor: VALIDA });
  // Espaço é caractere da senha: nada de aparar
  const comEspacos = { senha_atual: ' Provisoria23 ', nova_senha: ' Minha Senha 2026 ' };
  assertEquals(await ler(comEspacos), { ok: true, valor: comEspacos });
});

Deno.test('a nova senha fora da política: a mensagem de cada problema, no campo dela', async () => {
  assertEquals(await camposRecusados({ ...VALIDA, nova_senha: 'curta1' }), {
    nova_senha: 'A senha precisa ter ao menos 8 caracteres.',
  });
  assertEquals(await camposRecusados({ ...VALIDA, nova_senha: 'abc' }), {
    nova_senha: 'A senha precisa ter ao menos 8 caracteres. A senha precisa ter letras e números.',
  });
  assertEquals(await camposRecusados({ ...VALIDA, nova_senha: 'somenteletras' }), {
    nova_senha: 'A senha precisa ter letras e números.',
  });
  assertEquals(await camposRecusados({ ...VALIDA, nova_senha: `a1${'é'.repeat(36)}` }), {
    nova_senha: 'A senha é longa demais: use até 72 caracteres (letra acentuada conta como dois).',
  });
});

Deno.test('a nova senha igual à atual é recusada no campo da nova', async () => {
  assertEquals(await camposRecusados({ ...VALIDA, nova_senha: VALIDA.senha_atual }), {
    nova_senha: 'A nova senha precisa ser diferente da atual.',
  });
});

Deno.test('a senha atual é obrigatória, nas duas trocas', async () => {
  assertEquals(await camposRecusados({ nova_senha: VALIDA.nova_senha }), {
    senha_atual: 'Campo obrigatório.',
  });
  assertEquals(await camposRecusados({ ...VALIDA, senha_atual: '' }), {
    senha_atual: 'Informe a senha atual.',
  });
  assertEquals(await camposRecusados({ senha_atual: VALIDA.senha_atual }), {
    nova_senha: 'Campo obrigatório.',
  });
});

Deno.test('uma senha atual acima de 72 bytes nunca confere: recusada sem ir ao Auth', async () => {
  assertEquals(await camposRecusados({ ...VALIDA, senha_atual: 'a1'.repeat(37) }), {
    senha_atual: 'A senha atual não confere.',
  });
  // Exatamente 72 bytes ainda é uma senha possível (o limite do bcrypt), e segue para o Auth
  const noLimite = { ...VALIDA, senha_atual: 'a1'.repeat(36) };
  assertEquals(await ler(noLimite), { ok: true, valor: noLimite });
});

Deno.test('as senhas vêm como texto', async () => {
  assertEquals(await camposRecusados({ senha_atual: 12345678, nova_senha: ['a1'] }), {
    senha_atual: 'Valor em formato inválido.',
    nova_senha: 'Valor em formato inválido.',
  });
});

Deno.test('a entrada é fechada: a marca da senha provisória não vem do cliente', async () => {
  assertEquals(await camposRecusados({ ...VALIDA, senha_provisoria: false }), {
    senha_provisoria: 'Campo não permitido.',
  });
  assertEquals(await camposRecusados({ ...VALIDA, usuario_id: 'outro' }), {
    usuario_id: 'Campo não permitido.',
  });
});
