import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type OpcaoPropostaTipo = "titulo" | "objeto" | "validade" | "condicoes_pagamento";

interface OpcaoProposta {
  id: string;
  tipo: string;
  valor: string;
  created_at: string;
}

export function useOpcoesProposta(tipo: OpcaoPropostaTipo) {
  return useQuery({
    queryKey: ["opcoes_proposta", tipo],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("opcoes_proposta" as any)
        .select("*")
        .eq("tipo", tipo)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as unknown as OpcaoProposta[];
    },
  });
}

export function useCreateOpcaoProposta() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ tipo, valor }: { tipo: OpcaoPropostaTipo; valor: string }) => {
      const { data, error } = await supabase
        .from("opcoes_proposta" as any)
        .insert({ tipo, valor })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["opcoes_proposta", variables.tipo] });
    },
  });
}

export function useDeleteOpcaoProposta() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, tipo }: { id: string; tipo: OpcaoPropostaTipo }) => {
      const { error } = await supabase
        .from("opcoes_proposta" as any)
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["opcoes_proposta", variables.tipo] });
    },
  });
}
