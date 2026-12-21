import { formatNumero } from "./format";

// Mensagem que o comprador manda ao fornecedor (WhatsApp ou cópia). Leva a lista numerada dos itens para que
// o fornecedor possa responder ali mesmo — "número do item + preço" — sem precisar abrir o link.

export type ItemMensagem = { nome: string; quantidade: number; unidade: string | null; marca: string | null };

const MAX_ITENS_NA_MENSAGEM = 60;

export function mensagemCotacao(dados: {
  empresa: string;
  numero: string;
  titulo: string;
  prazo: string | null;
  link: string;
  itens: ItemMensagem[];
}) {
  const { empresa, numero, titulo, prazo, link, itens } = dados;
  const lista = itens.slice(0, MAX_ITENS_NA_MENSAGEM).map((i, n) => {
    const marca = i.marca ? ` (marca: ${i.marca})` : "";
    return `${n + 1}. ${i.nome} – ${formatNumero(i.quantidade)} ${i.unidade || "un"}${marca}`;
  });
  if (itens.length > MAX_ITENS_NA_MENSAGEM) {
    lista.push(`… e mais ${itens.length - MAX_ITENS_NA_MENSAGEM} itens (lista completa no link).`);
  }

  const exemplo = itens.length >= 2 ? "1 120,00\n2 85,50" : "1 120,00";

  return [
    `Olá! Aqui é da *${empresa}*.`,
    `Estamos fazendo a cotação Nº ${numero} – ${titulo}.` + (prazo ? `\nPrazo para resposta: *${prazo}*.` : ""),
    `*Itens:*\n${lista.join("\n")}`,
    `*Como responder (escolha um jeito):*`,
    `👉 *Pelo link*, sem cadastro e sem senha:\n${link}`,
    `👉 *Ou aqui mesmo no WhatsApp*: digite só o número do item e o preço de cada unidade, um por linha. Exemplo:\n${exemplo}\nPode pular o item que não tiver.`,
  ].join("\n\n");
}
