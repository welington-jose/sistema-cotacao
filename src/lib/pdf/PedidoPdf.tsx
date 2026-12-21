import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { CotacaoCompleta } from "../analise";
import { formatCotacaoNumero, formatData, formatDocumento, formatNumero, formatTelefone } from "../format";
import { MARCA } from "../marca";

// PDF do pedido de cotação (A4 retrato): a lista numerada que vai para o fornecedor que prefere arquivo.
// Tem colunas em branco para ele anotar e as instruções de como responder (link ou número + preço).

const cor = { marca: "#0f766e", texto: "#0f172a", suave: "#475569", mudo: "#64748b", borda: "#cbd5e1", fundo: "#f8fafc" };

const s = StyleSheet.create({
  page: { paddingTop: 28, paddingBottom: 44, paddingHorizontal: 32, fontFamily: "Helvetica", fontSize: 9, color: cor.texto },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottomWidth: 2, borderBottomColor: cor.marca, marginBottom: 14 },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: { width: 64, height: 40, objectFit: "contain" },
  empresa: { fontSize: 11, fontFamily: "Helvetica-Bold" },
  empresaInfo: { fontSize: 7.5, color: cor.mudo, marginTop: 2 },
  docTitulo: { fontSize: 14, fontFamily: "Helvetica-Bold", color: cor.marca, textAlign: "right" },
  docSub: { fontSize: 8, color: cor.suave, textAlign: "right", marginTop: 2 },
  titulo: { fontSize: 13, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  sub: { fontSize: 8.5, color: cor.suave, marginBottom: 10 },
  obs: { fontSize: 8.5, backgroundColor: cor.fundo, padding: 8, borderRadius: 4, marginBottom: 12 },
  tabela: { borderWidth: 1, borderColor: cor.borda, borderRadius: 4, marginBottom: 14 },
  linha: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: cor.borda, minHeight: 22, alignItems: "center" },
  th: { backgroundColor: cor.fundo, paddingVertical: 5, paddingHorizontal: 6, fontSize: 7, fontFamily: "Helvetica-Bold", color: cor.mudo, textTransform: "uppercase" },
  td: { paddingVertical: 5, paddingHorizontal: 6, fontSize: 9 },
  branco: { borderLeftWidth: 1, borderLeftColor: cor.borda, alignSelf: "stretch" },
  num: { textAlign: "right" },
  centro: { textAlign: "center" },
  negrito: { fontFamily: "Helvetica-Bold" },
  pequeno: { fontSize: 7.5, color: cor.mudo },
  comoResponder: { borderWidth: 1, borderColor: cor.marca, borderRadius: 6, padding: 10 },
  comoTitulo: { fontSize: 10, fontFamily: "Helvetica-Bold", color: cor.marca, marginBottom: 4 },
  rodape: { position: "absolute", bottom: 18, left: 32, right: 32, flexDirection: "row", justifyContent: "space-between", fontSize: 7, color: cor.mudo, borderTopWidth: 1, borderTopColor: cor.borda, paddingTop: 6 },
});

const L = { n: "7%", item: "37%", qtd: "14%", marca: "16%", preco: "13%", oferta: "13%" };

function logoSuportado(logo: string | null | undefined) {
  return Boolean(logo && /^data:image\/(png|jpe?g);base64,/i.test(logo));
}

export function PedidoPdf({ cotacao, link }: { cotacao: CotacaoCompleta; link: string }) {
  const numero = formatCotacaoNumero(cotacao.numero);
  const empresa = cotacao.user.nomeEmpresa || cotacao.user.name || "";
  const info = [
    cotacao.user.documento ? formatDocumento(cotacao.user.documento) : null,
    cotacao.user.telefone ? formatTelefone(cotacao.user.telefone) : null,
    cotacao.user.email,
  ]
    .filter(Boolean)
    .join("  ·  ");

  return (
    <Document title={`Pedido de cotação ${numero}`} author={empresa} creator={MARCA.nome} producer={MARCA.nome}>
      <Page size="A4" style={s.page}>
        <View style={s.header} fixed>
          <View style={s.headerLeft}>
            {logoSuportado(cotacao.user.logoBase64) && (
              // eslint-disable-next-line jsx-a11y/alt-text
              <Image src={cotacao.user.logoBase64!} style={s.logo} />
            )}
            <View>
              <Text style={s.empresa}>{empresa}</Text>
              {info ? <Text style={s.empresaInfo}>{info}</Text> : null}
            </View>
          </View>
          <View>
            <Text style={s.docTitulo}>Pedido de Cotação</Text>
            <Text style={s.docSub}>Nº {numero}  ·  {formatData(cotacao.createdAt)}</Text>
          </View>
        </View>

        <Text style={s.titulo}>{cotacao.titulo}</Text>
        <Text style={s.sub}>
          {cotacao.itens.length} item(ns)
          {cotacao.prazoResposta ? `  ·  responder até ${formatData(cotacao.prazoResposta)}` : ""}
        </Text>
        {cotacao.observacoes ? <Text style={s.obs}>Observações: {cotacao.observacoes}</Text> : null}

        <View style={s.tabela}>
          <View style={s.linha} fixed>
            <Text style={[s.th, s.centro, { width: L.n }]}>Nº</Text>
            <Text style={[s.th, { width: L.item }]}>Item</Text>
            <Text style={[s.th, s.num, { width: L.qtd }]}>Quantidade</Text>
            <Text style={[s.th, { width: L.marca }]}>Marca pref.</Text>
            <Text style={[s.th, s.num, { width: L.preco }]}>Preço unit.</Text>
            <Text style={[s.th, { width: L.oferta }]}>Marca ofert.</Text>
          </View>
          {cotacao.itens.map((item, n) => (
            <View key={item.id} style={s.linha} wrap={false}>
              <Text style={[s.td, s.centro, s.negrito, { width: L.n }]}>{n + 1}</Text>
              <View style={[s.td, { width: L.item }]}>
                <Text>{item.produto.nome}</Text>
                {item.produto.descricao ? <Text style={s.pequeno}>{item.produto.descricao}</Text> : null}
              </View>
              <Text style={[s.td, s.num, { width: L.qtd }]}>
                {formatNumero(item.quantidade)} {item.produto.unidade || "un"}
              </Text>
              <Text style={[s.td, { width: L.marca }]}>{item.marca || "—"}</Text>
              <View style={[s.branco, { width: L.preco }]} />
              <View style={[s.branco, { width: L.oferta }]} />
            </View>
          ))}
        </View>

        <View style={s.comoResponder} wrap={false}>
          <Text style={s.comoTitulo}>Como responder</Text>
          <Text>1) Pelo link, sem cadastro e sem senha: {link}</Text>
          <Text style={{ marginTop: 4 }}>
            2) Ou pelo WhatsApp/e-mail: escreva só o número do item e o preço de cada unidade, um por linha. Exemplo:
          </Text>
          <Text style={[s.negrito, { marginTop: 3, marginLeft: 10 }]}>1 120,00</Text>
          <Text style={[s.negrito, { marginLeft: 10 }]}>2 85,50</Text>
          <Text style={[s.pequeno, { marginTop: 4 }]}>Pode pular o item que não tiver. Informe também prazo de entrega e forma de pagamento.</Text>
        </View>

        <View style={s.rodape} fixed>
          <Text>
            {empresa} · Cotação Nº {numero}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
