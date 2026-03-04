import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";

type Orcamento = Tables<"orcamentos"> & {
  clientes?: Tables<"clientes"> | null;
  orcamento_itens?: Tables<"orcamento_itens">[];
};

export function useOrcamentos() {
  return useQuery({
    queryKey: ["orcamentos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orcamentos")
        .select("*, clientes(*)")
        .order("data_criacao", { ascending: false });
      if (error) throw error;
      return data as Orcamento[];
    },
  });
}

export function useOrcamento(id: string | undefined) {
  return useQuery({
    queryKey: ["orcamentos", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orcamentos")
        .select("*, clientes(*), orcamento_itens(*)")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data as Orcamento;
    },
  });
}

interface CreateOrcamentoData {
  cliente_id: string;
  validade: string;
  condicoes_pagamento: string;
  observacoes_gerais: string;
  valor_total: number;
  titulo_proposta?: string;
  objeto?: string;
  prazo_entrega?: string;
  nome_responsavel?: string;
  cidade?: string;
  itens: {
    produto_id: string | null;
    descricao_item: string;
    quantidade: number;
    valor_unitario: number;
    valor_total_item: number;
  }[];
}

export function useCreateOrcamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateOrcamentoData) => {
      const { itens, ...orcamento } = data;
      const { data: created, error } = await supabase
        .from("orcamentos")
        .insert(orcamento)
        .select()
        .single();
      if (error) throw error;

      if (itens.length > 0) {
        const itensWithOrcamentoId = itens.map((item) => ({
          ...item,
          orcamento_id: created.id,
        }));
        const { error: itensError } = await supabase
          .from("orcamento_itens")
          .insert(itensWithOrcamentoId);
        if (itensError) throw itensError;
      }

      return created;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orcamentos"] }),
  });
}

export function useUpdateOrcamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CreateOrcamentoData }) => {
      const { itens, ...orcamento } = data;
      const { data: updated, error } = await supabase
        .from("orcamentos")
        .update(orcamento)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;

      // Remove old items and insert new ones
      const { error: deleteError } = await supabase
        .from("orcamento_itens")
        .delete()
        .eq("orcamento_id", id);
      if (deleteError) throw deleteError;

      if (itens.length > 0) {
        const itensWithOrcamentoId = itens.map((item) => ({
          ...item,
          orcamento_id: id,
        }));
        const { error: itensError } = await supabase
          .from("orcamento_itens")
          .insert(itensWithOrcamentoId);
        if (itensError) throw itensError;
      }

      return updated;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orcamentos"] }),
  });
}

export function useDeleteOrcamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("orcamentos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orcamentos"] }),
  });
}

export function useUpdateOrcamentoStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("orcamentos")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orcamentos"] }),
  });
}
