import { useParams, Link } from "react-router-dom";
import { useOrcamento } from "@/hooks/useOrcamentos";
import { useEmpresaConfig } from "@/hooks/useEmpresaConfig";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function PropostaPage() {
  const { id } = useParams();
  const { data: orcamento, isLoading } = useOrcamento(id);
  const { data: empresa } = useEmpresaConfig();

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!orcamento) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Orçamento não encontrado</p>
      </div>
    );
  }

  const dataFormatada = format(new Date(orcamento.data_criacao), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  const cidadeAssinatura = (orcamento as any).cidade || (empresa as any)?.cidade || "";

  return (
    <div className="min-h-screen bg-background">
      {/* Toolbar */}
      <div className="no-print sticky top-0 z-10 flex items-center justify-between border-b bg-card px-6 py-3">
        <Button variant="ghost" asChild>
          <Link to="/"><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Link>
        </Button>
        <Button onClick={() => window.print()}>
          <Printer className="mr-2 h-4 w-4" />Imprimir / Salvar PDF
        </Button>
      </div>

      {/* Proposal content */}
      <div className="print-proposal mx-auto max-w-3xl p-8 md:p-12">
        <div className="rounded-lg border bg-card p-8 shadow-sm md:p-12 print:border-0 print:shadow-none print:p-0">

          {/* Logo */}
          {empresa?.logo_url && (
            <div className="mb-6">
              <img src={empresa.logo_url} alt="Logo" className="h-12 object-contain" />
            </div>
          )}

          {/* Título da proposta */}
          <h1 className="mb-6 text-xl font-bold text-foreground">
            {(orcamento as any).titulo_proposta || "Proposta Comercial"}
          </h1>

          {/* Destinatário */}
          <div className="mb-6 text-sm leading-relaxed">
            <p>
              <strong>Para:</strong> {orcamento.clientes?.empresa || orcamento.clientes?.nome}
            </p>
            {orcamento.clientes?.empresa && orcamento.clientes?.nome && (
              <p><strong>A/C:</strong> {orcamento.clientes.nome}</p>
            )}
          </div>

          {/* Objeto */}
          {(orcamento as any).objeto && (
            <div className="mb-6 text-sm leading-relaxed">
              <p className="font-bold mb-1">Objeto:</p>
              <p className="text-muted-foreground whitespace-pre-line">{(orcamento as any).objeto}</p>
            </div>
          )}

          {/* Itens como lista descritiva */}
          {orcamento.orcamento_itens && orcamento.orcamento_itens.length > 0 && (
            <div className="mb-6 text-sm">
              <p className="font-bold mb-2">Escopo dos serviços:</p>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                {orcamento.orcamento_itens.map((item) => (
                  <li key={item.id}>{item.descricao_item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Valor */}
          <div className="mb-6 text-sm">
            <p className="font-bold mb-2">Valor:</p>
            <table className="text-sm">
              <tbody>
                <tr>
                  <td className="pr-8 py-1">Valor total</td>
                  <td className="py-1 font-semibold text-right">{formatCurrency(orcamento.valor_total)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Condições de pagamento */}
          {orcamento.condicoes_pagamento && (
            <div className="mb-6 text-sm">
              <p className="font-bold mb-1">Condições de pagamento:</p>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                {orcamento.condicoes_pagamento.split("\n").filter(Boolean).map((line, i) => (
                  <li key={i}>{line.trim()}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Prazo de entrega */}
          {(orcamento as any).prazo_entrega && (
            <div className="mb-6 text-sm">
              <p className="font-bold mb-1">Prazo de entrega:</p>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                {(orcamento as any).prazo_entrega.split("\n").filter(Boolean).map((line: string, i: number) => (
                  <li key={i}>{line.trim()}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Validade */}
          {orcamento.validade && (
            <div className="mb-6 text-sm">
              <p className="font-bold mb-1">Validade:</p>
              <p className="text-muted-foreground">{orcamento.validade}</p>
            </div>
          )}

          {/* Observações */}
          {orcamento.observacoes_gerais && (
            <div className="mb-6 text-sm">
              <p className="font-bold mb-1">Observações:</p>
              <p className="text-muted-foreground whitespace-pre-line">{orcamento.observacoes_gerais}</p>
            </div>
          )}

          {/* Assinatura */}
          <div className="mt-12 text-sm">
            {cidadeAssinatura && (
              <p>{cidadeAssinatura}, {dataFormatada}</p>
            )}
            {!cidadeAssinatura && (
              <p>{dataFormatada}</p>
            )}
            <div className="mt-10 w-64">
              <div className="border-t border-foreground pt-2">
                <p className="font-semibold">
                  {(orcamento as any).nome_responsavel || (empresa as any)?.nome_responsavel || empresa?.nome_fantasia || ""}
                </p>
              </div>
            </div>
          </div>

          {/* Rodapé */}
          {empresa?.texto_rodape && (
            <div className="mt-8 border-t pt-4 text-xs text-muted-foreground">
              <p>{empresa.texto_rodape}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
