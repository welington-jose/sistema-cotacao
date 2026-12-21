"use client";

import { useTransition } from "react";
import Icone from "@/components/Icone";
import { excluirResposta } from "../../actions/cotacoes";

export default function ExcluirProposta({ id, fornecedor }: { id: string; fornecedor: string }) {
  const [pendente, start] = useTransition();
  return (
    <button
      type="button"
      className="btn btn--sm btn--ghost"
      disabled={pendente}
      title="Excluir esta proposta"
      aria-label={`Excluir a proposta de ${fornecedor}`}
      onClick={() => {
        if (!confirm(`Excluir a proposta de ${fornecedor}? Isso não pode ser desfeito.`)) return;
        start(async () => {
          const r = await excluirResposta(id);
          if (!r.ok) alert(r.erro);
        });
      }}
    >
      <Icone nome="lixo" tamanho={15} />
    </button>
  );
}
