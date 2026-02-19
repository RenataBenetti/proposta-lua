import { useState } from "react";
import { useOpcoesProposta, useCreateOpcaoProposta, useDeleteOpcaoProposta, OpcaoPropostaTipo } from "@/hooks/useOpcoesProposta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2 } from "lucide-react";

const TIPOS: { tipo: OpcaoPropostaTipo; label: string; multiline?: boolean }[] = [
  { tipo: "titulo", label: "Título da Proposta" },
  { tipo: "objeto", label: "Objeto", multiline: true },
  { tipo: "validade", label: "Validade da Proposta" },
  { tipo: "condicoes_pagamento", label: "Condições de Pagamento", multiline: true },
];

function GrupoOpcoes({ tipo, label, multiline }: { tipo: OpcaoPropostaTipo; label: string; multiline?: boolean }) {
  const { data: opcoes, isLoading } = useOpcoesProposta(tipo);
  const createOpcao = useCreateOpcaoProposta();
  const deleteOpcao = useDeleteOpcaoProposta();
  const { toast } = useToast();
  const [novoValor, setNovoValor] = useState("");

  const handleAdd = async () => {
    if (!novoValor.trim()) return;
    try {
      await createOpcao.mutateAsync({ tipo, valor: novoValor.trim() });
      setNovoValor("");
    } catch {
      toast({ title: "Erro ao adicionar opção", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteOpcao.mutateAsync({ id, tipo });
    } catch {
      toast({ title: "Erro ao remover opção", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-3">
      <p className="font-medium text-sm">{label}</p>
      {isLoading ? (
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      ) : (
        <div className="space-y-2">
          {opcoes?.map((op) => (
            <div key={op.id} className="flex items-start gap-2 rounded-md border bg-muted/50 px-3 py-2 text-sm">
              <span className="flex-1 whitespace-pre-line">{op.valor}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 shrink-0"
                onClick={() => handleDelete(op.id)}
                disabled={deleteOpcao.isPending}
              >
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        {multiline ? (
          <Textarea
            value={novoValor}
            onChange={(e) => setNovoValor(e.target.value)}
            placeholder={`Nova opção de ${label.toLowerCase()}`}
            rows={2}
            className="flex-1"
          />
        ) : (
          <Input
            value={novoValor}
            onChange={(e) => setNovoValor(e.target.value)}
            placeholder={`Nova opção de ${label.toLowerCase()}`}
            className="flex-1"
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
        )}
        <Button variant="outline" size="sm" onClick={handleAdd} disabled={createOpcao.isPending || !novoValor.trim()}>
          <Plus className="mr-1 h-4 w-4" />Adicionar
        </Button>
      </div>
    </div>
  );
}

export default function OpcoesPadraoSection() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Textos padrão para propostas</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {TIPOS.map((t) => (
          <GrupoOpcoes key={t.tipo} tipo={t.tipo} label={t.label} multiline={t.multiline} />
        ))}
      </CardContent>
    </Card>
  );
}
