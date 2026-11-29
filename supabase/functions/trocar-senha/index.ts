import { comCors } from '../_shared/cors.ts';
import { trocarSenha } from './trocar.ts';

// Só recebe e delega (supabase/CLAUDE.md §8): a regra está em `trocar.ts` e `entrada.ts`
Deno.serve(comCors((req) => trocarSenha(req)));
