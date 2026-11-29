import { z } from 'zod';
import { problemasDaSenha } from '../_shared/senha.ts';

// O bcrypt do Auth guarda até 72 bytes, e toda senha gravada passou por esse limite: uma senha atual
// maior nunca confere
const BYTES_MAXIMOS = 72;

/**
 * A entrada da `trocar-senha` (plano da Fase 1, STEP 1.10). A senha atual vem nas duas trocas, a
 * obrigatória (a provisória, que a pessoa acabou de digitar no login) e a voluntária: o Auth exige
 * (`require_current_password`, decisão do Danilo). Fechada: a marca da senha provisória e o usuário
 * vêm do servidor, nunca do cliente. Nenhuma senha é aparada: espaço é caractere dela.
 */
export const esquemaDaEntrada = z.strictObject({
  senha_atual: z.string().min(1, { error: 'Informe a senha atual.' }).refine(
    (senha) => new TextEncoder().encode(senha).length <= BYTES_MAXIMOS,
    { error: 'A senha atual não confere.' },
  ),
  // A política do Maxis (decisão 2), com todas as mensagens juntas
  nova_senha: z.string().superRefine((senha, contexto) => {
    const problemas = problemasDaSenha(senha);
    if (problemas.length > 0) contexto.addIssue({ code: 'custom', message: problemas.join(' ') });
  }),
}).refine((entrada) => entrada.nova_senha !== entrada.senha_atual, {
  path: ['nova_senha'],
  error: 'A nova senha precisa ser diferente da atual.',
});

export type EntradaDaTroca = z.infer<typeof esquemaDaEntrada>;
