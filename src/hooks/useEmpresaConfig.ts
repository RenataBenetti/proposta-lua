import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";

type EmpresaConfig = Tables<"empresa_config">;

export function useEmpresaConfig() {
  return useQuery({
    queryKey: ["empresa_config"],
    queryFn: async () => {
      const { data, error } = await supabase.from("empresa_config").select("*").maybeSingle();
      if (error) throw error;
      return data as EmpresaConfig | null;
    },
  });
}

export function useSaveEmpresaConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (config: Partial<EmpresaConfig>) => {
      const { data: existing } = await supabase.from("empresa_config").select("id").maybeSingle();
      
      if (existing) {
        const { data, error } = await supabase
          .from("empresa_config")
          .update(config)
          .eq("id", existing.id)
          .select()
          .single();
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from("empresa_config")
          .insert(config as TablesInsert<"empresa_config">)
          .select()
          .single();
        if (error) throw error;
        return data;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["empresa_config"] }),
  });
}

export function useUploadLogo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const ext = file.name.split(".").pop();
      const fileName = `logo-${Date.now()}.${ext}`;
      const filePath = `logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("empresa-assets")
        .upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("empresa-assets")
        .getPublicUrl(filePath);

      const logoUrl = urlData.publicUrl;

      // Save URL to empresa_config
      const { data: existing } = await supabase.from("empresa_config").select("id").maybeSingle();
      if (existing) {
        await supabase.from("empresa_config").update({ logo_url: logoUrl }).eq("id", existing.id);
      } else {
        await supabase.from("empresa_config").insert({ logo_url: logoUrl } as TablesInsert<"empresa_config">);
      }

      return logoUrl;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["empresa_config"] }),
  });
}
