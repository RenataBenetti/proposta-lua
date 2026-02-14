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
        <div className="rounded-lg border bg-card p-8 shadow-sm md:p-12 print:border-0 print:shadow-none">
          {/* Header */}
          <div className="mb-8 flex items-start justify-between border-b pb-8">
            <div>
              {empresa?.logo_url && (
                <img src={empresa.logo_url} alt="Logo" className="mb-4 h-14 object-contain" />
              )}
              <h1 className="font-display text-2xl font-bold text-foreground">
                {empresa?.nome_fantasia || "Sua Empresa"}
              </h1>
              {empresa?.razao_social && (
                <p className="text-sm text-muted-foreground">{empresa.razao_social}</p>
              )}
              {empresa?.cnpj && (
                <p className="text-sm text-muted-foreground">CNPJ: {empresa.cnpj}</p>
              )}
            </div>
            <div className="text-right text-sm text-muted-foreground">
              {empresa?.endereco && <p>{empresa.endereco}</p>}
              {empresa?.email && <p>{empresa.email}</p>}
              {empresa?.telefone && <p>{empresa.telefone}</p>}
              {empresa?.site && <p>{empresa.site}</p>}
            </div>
          </div>

          {/* Proposal title */}
          <div className="mb-8">
            <h2 className="mb-1 font-display text-xl font-bold text-primary">PROPOSTA COMERCIAL</h2>
            <p className="text-sm text-muted-foreground">
              Data: {format(new Date(orcamento.data_criacao), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          </div>

          {/* Client info */}
          <div className="mb-8 rounded-lg bg-muted p-5">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Proposta para</h3>
            <p className="text-lg font-semibold">{orcamento.clientes?.nome}</p>
            {orcamento.clientes?.empresa && (
              <p className="text-muted-foreground">{orcamento.clientes.empresa}</p>
            )}
          </div>

          {/* Items table */}
          <div className="mb-8">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-primary">
                  <th className="pb-3 text-left font-semibold">Item</th>
                  <th className="pb-3 text-left font-semibold">Descrição</th>
                  <th className="pb-3 text-center font-semibold">Qtd.</th>
                  <th className="pb-3 text-right font-semibold">Valor unitário</th>
                  <th className="pb-3 text-right font-semibold">Valor total</th>
                </tr>
              </thead>
              <tbody>
                {orcamento.orcamento_itens?.map((item, i) => (
                  <tr key={item.id} className="border-b">
                    <td className="py-3 font-medium">{i + 1}</td>
                    <td className="py-3">{item.descricao_item}</td>
                    <td className="py-3 text-center">{item.quantidade}</td>
                    <td className="py-3 text-right">{formatCurrency(item.valor_unitario)}</td>
                    <td className="py-3 text-right font-medium">{formatCurrency(item.valor_total_item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="mb-8 flex justify-end">
            <div className="w-64 rounded-lg bg-primary p-4 text-primary-foreground">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Valor total</span>
                <span className="text-xl font-bold">{formatCurrency(orcamento.valor_total)}</span>
              </div>
            </div>
          </div>

          {/* Conditions */}
          <div className="mb-8 space-y-4 text-sm">
            {orcamento.validade && (
              <div>
                <h4 className="font-semibold">Validade</h4>
                <p className="text-muted-foreground">{orcamento.validade}</p>
              </div>
            )}
            {orcamento.condicoes_pagamento && (
              <div>
                <h4 className="font-semibold">Condições de pagamento</h4>
                <p className="text-muted-foreground">{orcamento.condicoes_pagamento}</p>
              </div>
            )}
            {orcamento.observacoes_gerais && (
              <div>
                <h4 className="font-semibold">Observações</h4>
                <p className="text-muted-foreground">{orcamento.observacoes_gerais}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          {empresa?.texto_rodape && (
            <div className="border-t pt-6 text-xs text-muted-foreground">
              <p>{empresa.texto_rodape}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
