// Lê a resposta que o fornecedor mandou por texto (WhatsApp, e-mail) no formato "número do item + preço".
// Sem IA: só procura, em cada linha, o número do item no começo e o último valor em dinheiro da linha.
// Aceita variações comuns: "1 120,00", "1) 120", "item 1 - R$ 1.200,50", "01: 85,5 Bosch",
// e o prefixo que o WhatsApp põe ao copiar ("[10/12 14:32] João: 1 120,00").

import { parseValor } from "./format";

export type LinhaLida = { numero: number; preco: number; extra: string };
export type LeituraResposta = {
  precos: Map<number, LinhaLida>; // número do item (1, 2, 3…) → preço
  ignoradas: string[]; // linhas que pareciam ter conteúdo mas não foram entendidas
};

const PREFIXO_WHATSAPP = /^\s*\[[^\]]{4,30}\]\s*[^:]{1,60}:\s*/;
const INICIO_ITEM = /^\s*(?:it(?:em|\.)?\s*(?:n[ºo°.]?\s*)?)?(\d{1,3})\s*(?:[).:ºª°=–—-]+\s*|\s+)(.*)$/i;
const VALOR = /(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?![\d.,]*\d)/gi;

export function lerRespostaTexto(texto: string, totalItens: number): LeituraResposta {
  const precos = new Map<number, LinhaLida>();
  const ignoradas: string[] = [];

  for (const bruta of texto.split(/\r?\n/)) {
    const linha = bruta.replace(PREFIXO_WHATSAPP, "").replace(/\*/g, "").trim();
    if (!linha) continue;

    const m = linha.match(INICIO_ITEM);
    const numero = m ? Number(m[1]) : NaN;
    if (!m || numero < 1 || numero > totalItens) {
      if (/\d/.test(linha)) ignoradas.push(linha);
      continue;
    }

    const resto = m[2];
    const valores = [...resto.matchAll(VALOR)];
    const ultimo = valores[valores.length - 1];
    const preco = ultimo ? parseValor(ultimo[1]) : null;
    if (!preco || preco <= 0) {
      // "2 não tenho", "3 -": o fornecedor não cotou o item; não é erro.
      continue;
    }

    const extra = (resto.slice(0, ultimo!.index) + resto.slice(ultimo!.index! + ultimo![0].length))
      .replace(/\b(r\$|reais|cada|unid(ade)?|un|und|valor|pre[çc]o)\b/gi, "")
      .replace(/\b\d+(?:[.,]\d+)?\b/g, "")
      .replace(/[\s\-–—:=,;/()]+/g, " ")
      .trim()
      .slice(0, 80);

    precos.set(numero, { numero, preco: Math.min(preco, 1e9), extra });
  }

  return { precos, ignoradas };
}
