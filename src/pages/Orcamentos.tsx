import { useOrcamentos, useDeleteOrcamento, useUpdateOrcamentoStatus, useDuplicateOrcamento } from "@/hooks/useOrcamentos";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Eye, Trash2, FileText, Pencil, Copy } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { STATUS_MAP as statusMap, STATUS_LISTA } from "@/lib/status";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";


export default function OrcamentosPage() {
  const { data: orcamentos, isLoading } = useOrcamentos();
  const deleteOrcamento = useDeleteOrcamento();
  const updateStatus = useUpdateOrcamentoStatus();
  const duplicateOrcamento = useDuplicateOrcamento();
  const { toast } = useToast();
  const [filtro, setFiltro] = useState<string>("todos");
  const contagem = (st: string) => (orcamentos ?? []).filter((o) => st === "todos" || o.status === st).length;
  const visiveis = (orcamentos ?? []).filter((o) => filtro === "todos" || o.status === filtro);

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este orçamento?")) return;
    try {
      await deleteOrcamento.mutateAsync(id);
      toast({ title: "Orçamento excluído com sucesso" });
    } catch {
      toast({ title: "Erro ao excluir", variant: "destructive" });
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      const copia = await duplicateOrcamento.mutateAsync(id);
      toast({ title: `Cópia criada: orçamento nº ${copia.numero}` });
    } catch {
      toast({ title: "Erro ao duplicar", variant: "destructive" });
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Orçamentos</h1>
          <p className="text-sm text-muted-foreground">Gerencie seus orçamentos e propostas</p>
        </div>
        <Button asChild>
          <Link to="/orcamentos/novo">
            <Plus className="mr-2 h-4 w-4" />
            Criar orçamento
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["todos", ...STATUS_LISTA].map((st) => (
          <Button
            key={st}
            size="sm"
            variant={filtro === st ? "default" : "outline"}
            onClick={() => setFiltro(st)}
          >
            {st === "todos" ? "Todos" : statusMap[st as keyof typeof statusMap].label} ({contagem(st)})
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : !visiveis.length ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="mb-4 h-12 w-12 text-muted-foreground/50" />
              <p className="text-muted-foreground">Nenhum orçamento criado ainda</p>
              <Button asChild className="mt-4" variant="outline">
                <Link to="/orcamentos/novo">Criar primeiro orçamento</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Nº</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Valor total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visiveis.map((orc) => {
                  const status = statusMap[orc.status] || statusMap.rascunho;
                  return (
                    <TableRow key={orc.id}>
                      <TableCell>
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {(orc as any).numero || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {orc.clientes?.nome || "—"}
                      </TableCell>
                      <TableCell>
                        {format(new Date(orc.data_criacao), "dd/MM/yyyy", { locale: ptBR })}
                      </TableCell>
                      <TableCell>{formatCurrency(orc.valor_total)}</TableCell>
                      <TableCell>
                        <Select
                          value={orc.status}
                          onValueChange={async (value) => {
                            try {
                              await updateStatus.mutateAsync({ id: orc.id, status: value });
                              toast({ title: `Status alterado para ${statusMap[value]?.label || value}` });
                            } catch {
                              toast({ title: "Erro ao alterar status", variant: "destructive" });
                            }
                          }}
                        >
                          <SelectTrigger className="h-8 w-[130px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(statusMap).map(([key, { label }]) => (
                              <SelectItem key={key} value={key}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" asChild>
                            <Link to={`/orcamentos/${orc.id}/editar`}>
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon" title="Duplicar" onClick={() => handleDuplicate(orc.id)} disabled={duplicateOrcamento.isPending}>
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" asChild>
                            <Link to={`/orcamentos/${orc.id}/proposta`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(orc.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
