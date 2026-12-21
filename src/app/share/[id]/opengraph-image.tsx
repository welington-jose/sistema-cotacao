import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";
import { formatCotacaoNumero } from "@/lib/format";
import { MARCA } from "@/lib/marca";

// Cartão de prévia do link (WhatsApp, e-mail): mostra quem está pedindo a cotação. Link com prévia
// e nome da empresa conhecida passa mais confiança para o fornecedor do que um link "cru".

export const alt = "Pedido de cotação";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await prisma.cotacao.findUnique({
    where: { id },
    select: { numero: true, titulo: true, _count: { select: { itens: true } }, user: { select: { nomeEmpresa: true, name: true, logoBase64: true } } },
  });
  const empresa = c?.user.nomeEmpresa || c?.user.name || "Pedido de cotação";
  const logo = c?.user.logoBase64 && /^data:image\/(png|jpe?g);base64,/i.test(c.user.logoBase64) ? c.user.logoBase64 : null;
  const itens = c?._count.itens ?? 0;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f0fdfa", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          {logo ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <img src={logo} width={160} height={160} style={{ objectFit: "contain", background: "#fff", borderRadius: 24, padding: 12 }} />
          ) : (
            <div style={{ width: 160, height: 160, borderRadius: 24, background: "#0f766e", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 700 }}>
              {empresa.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 30, color: "#0f766e", fontWeight: 700 }}>{`PEDIDO DE COTAÇÃO${c ? ` Nº ${formatCotacaoNumero(c.numero)}` : ""}`}</div>
            <div style={{ fontSize: 60, color: "#0f172a", fontWeight: 700, lineHeight: 1.1, marginTop: 8 }}>{empresa.slice(0, 60)}</div>
          </div>
        </div>
        {c && (
          <div style={{ fontSize: 40, color: "#334155", marginTop: 48, display: "flex" }}>
            {`${c.titulo.slice(0, 70)} · ${itens} ${itens === 1 ? "item" : "itens"}`}
          </div>
        )}
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", fontSize: 28, color: "#475569" }}>
          <div style={{ display: "flex" }}>Responda sem cadastro e sem senha</div>
          <div style={{ display: "flex" }}>{MARCA.nome}</div>
        </div>
      </div>
    ),
    size,
  );
}
