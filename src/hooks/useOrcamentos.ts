import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import { normalizeStatus } from "@/lib/status";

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
      return (data as Orcamento[]).map((o) => ({ ...o, status: normalizeStatus(o.status) }));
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
    opcao?: string | null;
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
        .update({
          status,
          data_aprovacao: normalizeStatus(status) === "aprovado" ? new Date().toISOString() : null,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orcamentos"] }),
  });
}

export function useDuplicateOrcamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data: original, error } = await supabase
        .from("orcamentos")
        .select("*, orcamento_itens(*)")
        .eq("id", id)
        .single();
      if (error) throw error;

      const { data: copia, error: copiaError } = await supabase
        .from("orcamentos")
        .insert({
          cliente_id: original.cliente_id,
          validade: original.validade,
          condicoes_pagamento: original.condicoes_pagamento,
          observacoes_gerais: original.observacoes_gerais,
          valor_total: original.valor_total,
          titulo_proposta: original.titulo_proposta,
          objeto: original.objeto,
          prazo_entrega: original.prazo_entrega,
          nome_responsavel: original.nome_responsavel,
          cidade: original.cidade,
          status: "rascunho",
        })
        .select()
        .single();
      if (copiaError) throw copiaError;

      const itens = (original.orcamento_itens ?? []).map((item) => ({
        orcamento_id: copia.id,
        produto_id: item.produto_id,
        descricao_item: item.descricao_item,
        quantidade: item.quantidade,
        valor_unitario: item.valor_unitario,
        valor_total_item: item.valor_total_item,
        opcao: item.opcao,
      }));
      if (itens.length > 0) {
        const { error: itensError } = await supabase.from("orcamento_itens").insert(itens);
        if (itensError) throw itensError;
      }
      return copia;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orcamentos"] }),
  });
}
