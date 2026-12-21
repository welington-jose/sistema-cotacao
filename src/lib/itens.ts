import type { Prisma } from "@prisma/client";

// Ordem fixa dos itens de uma cotação. O número do item (1, 2, 3…) que o fornecedor vê no link, na mensagem
// do WhatsApp e no PDF vem desta ordem — e é por ele que a resposta por texto é lida. Não mudar sem cuidado.
export const ORDEM_ITENS: Prisma.CotacaoItemOrderByWithRelationInput[] = [{ produto: { nome: "asc" } }, { id: "asc" }];
