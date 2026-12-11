import { useParams, Link } from "react-router-dom";
import { useOrcamento } from "@/hooks/useOrcamentos";
import { useEmpresaConfig } from "@/hooks/useEmpresaConfig";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { agruparOpcoes } from "@/lib/opcoes";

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
  const cidadeAssinatura = orcamento.cidade || empresa?.cidade || "";

  return (
    <div className="min-h-screen bg-muted/50">
      {/* Toolbar */}
      <div className="no-print sticky top-0 z-10 flex items-center justify-between border-b bg-card px-6 py-3 shadow-sm">
        <Button variant="ghost" asChild>
          <Link to="/"><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Link>
        </Button>
        <Button onClick={() => window.print()}>
          <Printer className="mr-2 h-4 w-4" />Imprimir / Salvar PDF
        </Button>
      </div>

      {/* Multi-page proposal */}
      <div className="print-proposal mx-auto max-w-[816px] space-y-8 p-8 md:p-12">

        {/* ===== PAGE 1: COVER ===== */}
        <div className="proposal-page relative overflow-hidden rounded-lg shadow-lg print:shadow-none print:rounded-none">
          <img
            src="/proposta/capa.jpg"
            alt="Capa da proposta"
            className="block w-full"
          />
        </div>

        {/* ===== PAGE 2: PROPOSAL CONTENT ===== */}
        <div className="proposal-page rounded-lg border bg-card p-8 shadow-sm md:p-12 print:border-0 print:shadow-none print:p-8">
          
          {/* Logo header */}
          {empresa?.logo_url && (
            <div className="mb-8 border-b pb-6">
              <img src={empresa.logo_url} alt="Logo" style={{ height: '60px', maxHeight: '60px' }} className="proposal-logo object-contain" />
            </div>
          )}

          {/* Title */}
          <h1 className="mb-8 text-2xl font-bold text-foreground">
            {orcamento.titulo_proposta || "Proposta Comercial"}
            {(orcamento as any).numero ? ` #${(orcamento as any).numero}` : ""}
          </h1>

          {/* Recipient */}
          <div className="mb-6 text-sm leading-relaxed">
            <p><strong>Para:</strong> {orcamento.clientes?.empresa || orcamento.clientes?.nome}</p>
            {orcamento.clientes?.empresa && orcamento.clientes?.nome && (
              <p><strong>A/C:</strong> {orcamento.clientes.nome}</p>
            )}
          </div>

          {/* Object */}
          {orcamento.objeto && (
            <div className="mb-6 text-sm leading-relaxed">
              <p className="font-bold mb-1">Objeto:</p>
              <p className="text-muted-foreground whitespace-pre-line">{orcamento.objeto}</p>
            </div>
          )}

          {/* Items + Values */}
          {orcamento.orcamento_itens && orcamento.orcamento_itens.length > 0 && (
            <div className="mb-6 space-y-5 text-sm">
              {(
                agruparOpcoes(orcamento.orcamento_itens, (i) => i.valor_total_item)?.map((g) => ({
                  titulo: `Opção ${g.nome}`,
                  itens: g.itens,
                  total: g.total,
                })) ?? [
                  {
                    titulo: "",
                    itens: orcamento.orcamento_itens,
                    total: orcamento.valor_total,
                  },
                ]
              ).map((bloco, idx) => (
                <div key={idx}>
                  <p className="font-bold mb-2">
                    {bloco.titulo ? `Escopo dos serviços — ${bloco.titulo}:` : "Escopo dos serviços:"}
                  </p>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-1 font-semibold">Descrição</th>
                        <th className="text-right py-1 font-semibold">Valor</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bloco.itens.map((item) => (
                        <tr key={item.id} className="border-b border-muted">
                          <td className="py-1.5 pr-4 text-muted-foreground whitespace-pre-line">{item.descricao_item}</td>
                          <td className="py-1.5 text-right whitespace-nowrap">{formatCurrency(item.valor_total_item)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td className="py-2 pr-4 font-bold">{bloco.titulo ? `Total — ${bloco.titulo}` : "Total"}</td>
                        <td className="py-2 text-right font-bold whitespace-nowrap">{formatCurrency(bloco.total)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}

          {/* Payment conditions */}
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

          {/* Delivery timeline */}
          {orcamento.prazo_entrega && (
            <div className="mb-6 text-sm">
              <p className="font-bold mb-1">Prazo de entrega:</p>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                {orcamento.prazo_entrega.split("\n").filter(Boolean).map((line: string, i: number) => (
                  <li key={i}>{line.trim()}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Validity */}
          {orcamento.validade && (
            <div className="mb-6 text-sm">
              <p className="font-bold mb-1">Validade:</p>
              <p className="text-muted-foreground">{orcamento.validade}</p>
            </div>
          )}

          {/* Notes */}
          {orcamento.observacoes_gerais && (
            <div className="mb-6 text-sm">
              <p className="font-bold mb-1">Observações:</p>
              <div className="text-muted-foreground whitespace-pre-line" dangerouslySetInnerHTML={{ __html: orcamento.observacoes_gerais.replace(/\n/g, '<br/>') }} />
            </div>
          )}

          {/* Signature */}
          <div className="mt-12 text-sm">
            {cidadeAssinatura ? (
              <p>{cidadeAssinatura}, {dataFormatada}</p>
            ) : (
              <p>{dataFormatada}</p>
            )}
            <div className="mt-10 w-64">
              <div className="border-t border-foreground pt-2">
                <p className="font-semibold">
                  {orcamento.nome_responsavel || empresa?.nome_responsavel || empresa?.nome_fantasia || ""}
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          {empresa?.texto_rodape && (
            <div className="mt-8 border-t pt-4 text-xs text-muted-foreground">
              <p>{empresa.texto_rodape}</p>
            </div>
          )}
        </div>

        {/* ===== PAGE 3: PODCAST ===== */}
        <div className="proposal-page overflow-hidden rounded-lg shadow-lg print:shadow-none print:rounded-none">
          <img
            src="/proposta/portfolio.jpg"
            alt="Podcast e produção"
            className="block w-full"
          />
        </div>

        {/* ===== PAGE 5: ESTÚDIO ===== */}
        <div className="proposal-page overflow-hidden rounded-lg shadow-lg print:shadow-none print:rounded-none">
          <img
            src="/proposta/estudio.jpg"
            alt="Estúdio de áudio"
            className="block w-full"
          />
        </div>
      </div>
    </div>
  );
}
