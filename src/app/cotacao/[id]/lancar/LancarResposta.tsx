"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Icone from "@/components/Icone";
import { formatMoeda, formatNumero, parseValor } from "@/lib/format";
import { lerRespostaTexto } from "@/lib/respostaTexto";
import { lancarRespostaManual } from "../../../actions/cotacoes";

type Item = { id: string; nome: string; quantidade: number; unidade: string; marca: string | null };
type Linha = { preco: string; marca: string };

const PAGAMENTOS = ["À vista", "PIX", "Boleto 7 dias", "Boleto 14 dias", "Boleto 28 dias", "30 dias", "30/60 dias", "Cartão de crédito"];

function precoTexto(n: number) {
  return n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function LancarResposta({ cotacaoId, itens }: { cotacaoId: string; itens: Item[] }) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [prazo, setPrazo] = useState("");
  const [pagamento, setPagamento] = useState("");
  const [colado, setColado] = useState("");
  const [linhas, setLinhas] = useState<Record<string, Linha>>({});
  const [leitura, setLeitura] = useState<{ achados: number; ignoradas: string[] } | null>(null);
  const [erro, setErro] = useState("");
  const [salvando, startSalvar] = useTransition();

  const l = (id: string): Linha => linhas[id] ?? { preco: "", marca: "" };
  function alterar(id: string, campo: keyof Linha, valor: string) {
    setLinhas((atual) => ({ ...atual, [id]: { ...l(id), [campo]: valor } }));
  }

  function lerMensagem() {
    const r = lerRespostaTexto(colado, itens.length);
    setLinhas((atual) => {
      const novo = { ...atual };
      for (const { numero, preco, extra } of r.precos.values()) {
        const item = itens[numero - 1];
        const antes = novo[item.id] ?? { preco: "", marca: "" };
        novo[item.id] = { preco: precoTexto(preco), marca: antes.marca || extra };
      }
      return novo;
    });
    setLeitura({ achados: r.precos.size, ignoradas: r.ignoradas });
  }

  const total = useMemo(
    () => itens.reduce((acc, i) => acc + (parseValor(l(i.id).preco) ?? 0) * i.quantidade, 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [linhas, itens],
  );
  const preenchidos = itens.filter((i) => (parseValor(l(i.id).preco) ?? 0) > 0).length;

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    startSalvar(async () => {
      const r = await lancarRespostaManual(cotacaoId, {
        nomeFornecedor: nome,
        telefone,
        prazoEntrega: prazo,
        condicaoPagamento: pagamento,
        observacoes: colado ? `Resposta lançada pelo comprador.\n\n${colado}`.slice(0, 1000) : "Resposta lançada pelo comprador.",
        itens: itens.map((i) => ({ cotacaoItemId: i.id, precoUnitario: l(i.id).preco, marca: l(i.id).marca })),
      });
      if (r.ok) router.push(`/cotacao/${cotacaoId}`);
      else setErro(r.erro);
    });
  }

  return (
    <form onSubmit={salvar} className="stack">
      <div className="card">
        <div className="card__title mb-4">
          <span className="step-number">1</span> Fornecedor
        </div>
        <div className="grid-2">
          <div className="field">
            <label className="input-label" htmlFor="nome">Nome do fornecedor</label>
            <input id="nome" className="input-field" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Auto Peças Central" required maxLength={150} />
          </div>
          <div className="field">
            <label className="input-label" htmlFor="tel">
              WhatsApp / telefone <span className="opcional">(opcional)</span>
            </label>
            <input id="tel" className="input-field" inputMode="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="(65) 99999-0000" />
          </div>
          <div className="field">
            <label className="input-label" htmlFor="prazo">
              Prazo de entrega <span className="opcional">(opcional)</span>
            </label>
            <input id="prazo" className="input-field" value={prazo} onChange={(e) => setPrazo(e.target.value)} placeholder="Ex.: Imediata, 2 dias" maxLength={60} />
          </div>
          <div className="field">
            <label className="input-label" htmlFor="pag">
              Pagamento <span className="opcional">(opcional)</span>
            </label>
            <input id="pag" className="input-field" list="pagamentos" value={pagamento} onChange={(e) => setPagamento(e.target.value)} placeholder="Ex.: PIX, 30 dias" maxLength={120} />
            <datalist id="pagamentos">
              {PAGAMENTOS.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card__title mb-2">
          <span className="step-number">2</span> Cole a resposta do fornecedor
        </div>
        <p className="text-sm text-muted mb-4">
          Copie a mensagem do WhatsApp (ou e-mail) e cole aqui. O sistema procura, em cada linha, o número do item e o preço, como em
          <code> 1 120,00</code>. Se preferir, pule esta parte e digite os preços direto na tabela abaixo.
        </p>
        <textarea
          className="input-field"
          rows={7}
          value={colado}
          onChange={(e) => setColado(e.target.value)}
          placeholder={"1 120,00\n2 85,50\n4 32,90"}
          aria-label="Mensagem do fornecedor"
        />
        <div className="row mt-2">
          <button type="button" className="btn btn--outline" onClick={lerMensagem} disabled={!colado.trim()}>
            <Icone nome="raio" tamanho={16} /> Preencher os preços
          </button>
          {leitura && (
            <span className={`text-sm fw-600 ${leitura.achados ? "text-success" : "text-warning"}`}>
              {leitura.achados ? `${leitura.achados} preço(s) encontrados. Confira abaixo.` : "Nenhum preço encontrado. Confira a mensagem ou digite na tabela."}
            </span>
          )}
        </div>
        {leitura && leitura.ignoradas.length > 0 && (
          <div className="alert alert--warning mt-4">
            <Icone nome="alerta" />
            <div>
              <strong>Linhas que não entendi (confira se falta algum preço):</strong>
              {leitura.ignoradas.slice(0, 8).map((t, n) => (
                <div key={n} className="text-sm">“{t}”</div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card card--flush">
        <div className="card__header card__header--bordered">
          <div className="card__title">
            <span className="step-number">3</span> Confira os preços
          </div>
          <span className="badge badge--brand">
            {preenchidos} de {itens.length}
          </span>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th className="num" style={{ width: 48 }}>Nº</th>
                <th>Item</th>
                <th className="num">Qtd.</th>
                <th>Marca</th>
                <th className="num" style={{ width: 140 }}>Preço unit. (R$)</th>
                <th className="num">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item, n) => {
                const x = l(item.id);
                const preco = parseValor(x.preco);
                return (
                  <tr key={item.id}>
                    <td className="num muted">{n + 1}</td>
                    <td className="fw-600" style={{ color: "var(--text)" }}>{item.nome}</td>
                    <td className="num">
                      {formatNumero(item.quantidade)} <span className="badge">{item.unidade}</span>
                    </td>
                    <td>
                      <input
                        className="input-field input-field--sm"
                        value={x.marca}
                        onChange={(e) => alterar(item.id, "marca", e.target.value)}
                        placeholder={item.marca || "Marca"}
                        maxLength={80}
                        aria-label={`Marca do item ${n + 1}`}
                      />
                    </td>
                    <td>
                      <input
                        className="input-field input-field--sm input-field--money"
                        inputMode="decimal"
                        value={x.preco}
                        onChange={(e) => alterar(item.id, "preco", e.target.value)}
                        placeholder="0,00"
                        aria-label={`Preço do item ${n + 1}`}
                      />
                    </td>
                    <td className="num">{preco ? formatMoeda(preco * item.quantidade) : <span className="muted">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5}>Total da proposta</td>
                <td className="num">{formatMoeda(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="card__footer text-sm text-muted">
          O preço é <strong>por unidade</strong>. Se o fornecedor mandou o total do item, divida pela quantidade antes de salvar.
        </div>
      </div>

      {erro && (
        <div className="alert alert--error">
          <Icone nome="alerta" /> <div>{erro}</div>
        </div>
      )}

      <div className="row" style={{ justifyContent: "flex-end" }}>
        <button type="button" className="btn btn--outline" onClick={() => router.back()}>
          Cancelar
        </button>
        <button type="submit" className="btn" disabled={salvando || preenchidos === 0}>
          {salvando ? <span className="spinner" /> : <Icone nome="check" />} Salvar proposta
        </button>
      </div>
    </form>
  );
}
