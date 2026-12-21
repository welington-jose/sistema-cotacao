import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAcesso } from "@/lib/acesso";
import { carregarCotacaoDoUsuario } from "@/lib/analise";
import { formatCotacaoNumero } from "@/lib/format";
import LancarResposta from "./LancarResposta";

export const metadata = { title: "Lançar resposta" };

export default async function LancarRespostaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await exigirAcesso();
  const cotacao = await carregarCotacaoDoUsuario(id, user.id);
  if (!cotacao) notFound();
  const numero = formatCotacaoNumero(cotacao.numero);

  return (
    <div className="container animate-fade-in">
      <div className="breadcrumb">
        <Link href="/">Cotações</Link> <span>/</span> <Link href={`/cotacao/${cotacao.id}`}>Nº {numero}</Link> <span>/</span>{" "}
        <span>Lançar resposta</span>
      </div>
      <div className="page-header">
        <div>
          <div className="page-header__eyebrow">Cotação Nº {numero}</div>
          <h1 className="page-header__title">Lançar resposta do fornecedor</h1>
          <p className="mt-1">
            O fornecedor respondeu pelo WhatsApp, e-mail ou telefone? Cole a mensagem dele e o sistema preenche os preços. Depois é só conferir e salvar.
          </p>
        </div>
      </div>
      <LancarResposta
        cotacaoId={cotacao.id}
        itens={cotacao.itens.map((i) => ({
          id: i.id,
          nome: i.produto.nome,
          quantidade: i.quantidade,
          unidade: i.produto.unidade || "un",
          marca: i.marca,
        }))}
      />
    </div>
  );
}
