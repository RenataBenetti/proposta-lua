import { useState, useEffect } from "react";
import { useEmpresaConfig, useSaveEmpresaConfig } from "@/hooks/useEmpresaConfig";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function ConfiguracoesPage() {
  const { data: config, isLoading } = useEmpresaConfig();
  const saveConfig = useSaveEmpresaConfig();
  const { toast } = useToast();

  const [form, setForm] = useState({
    nome_fantasia: "",
    razao_social: "",
    cnpj: "",
    endereco: "",
    email: "",
    telefone: "",
    site: "",
    redes_sociais: "",
    logo_url: "",
    texto_rodape: "",
    cidade: "",
    nome_responsavel: "",
  });

  useEffect(() => {
    if (config) {
      setForm({
        nome_fantasia: config.nome_fantasia || "",
        razao_social: config.razao_social || "",
        cnpj: config.cnpj || "",
        endereco: config.endereco || "",
        email: config.email || "",
        telefone: config.telefone || "",
        site: config.site || "",
        redes_sociais: config.redes_sociais || "",
        logo_url: config.logo_url || "",
        texto_rodape: config.texto_rodape || "",
        cidade: (config as any).cidade || "",
        nome_responsavel: (config as any).nome_responsavel || "",
      });
    }
  }, [config]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveConfig.mutateAsync(form);
      toast({ title: "Configurações salvas com sucesso" });
    } catch {
      toast({ title: "Erro ao salvar configurações", variant: "destructive" });
    }
  };

  const set = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Configurações da empresa</h1>
        <p className="text-sm text-muted-foreground">Dados que aparecerão nas propostas</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Dados da empresa</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Nome fantasia</Label>
                <Input value={form.nome_fantasia} onChange={(e) => set("nome_fantasia", e.target.value)} placeholder="Nome da empresa" />
              </div>
              <div className="space-y-2">
                <Label>Razão social</Label>
                <Input value={form.razao_social} onChange={(e) => set("razao_social", e.target.value)} placeholder="Razão social" />
              </div>
              <div className="space-y-2">
                <Label>CNPJ</Label>
                <Input value={form.cnpj} onChange={(e) => set("cnpj", e.target.value)} placeholder="00.000.000/0000-00" />
              </div>
              <div className="space-y-2">
                <Label>Endereço</Label>
                <Input value={form.endereco} onChange={(e) => set("endereco", e.target.value)} placeholder="Endereço completo" />
              </div>
              <div className="space-y-2">
                <Label>E-mail</Label>
                <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="contato@empresa.com" />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input value={form.telefone} onChange={(e) => set("telefone", e.target.value)} placeholder="(00) 00000-0000" />
              </div>
              <div className="space-y-2">
                <Label>Site</Label>
                <Input value={form.site} onChange={(e) => set("site", e.target.value)} placeholder="https://www.empresa.com" />
              </div>
              <div className="space-y-2">
                <Label>Redes sociais</Label>
                <Input value={form.redes_sociais} onChange={(e) => set("redes_sociais", e.target.value)} placeholder="@empresa" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>URL do logotipo</Label>
              <Input value={form.logo_url} onChange={(e) => set("logo_url", e.target.value)} placeholder="https://exemplo.com/logo.png" />
              {form.logo_url && (
                <div className="mt-2">
                  <img src={form.logo_url} alt="Logo" className="h-16 rounded-md object-contain" onError={(e) => (e.currentTarget.style.display = "none")} />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Texto padrão de rodapé da proposta</Label>
              <Textarea value={form.texto_rodape} onChange={(e) => set("texto_rodape", e.target.value)} placeholder="Termos, condições ou observações padrão que aparecerão no rodapé das propostas" rows={4} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Cidade (assinatura das propostas)</Label>
                <Input value={form.cidade} onChange={(e) => set("cidade", e.target.value)} placeholder="Ex: São Paulo" />
              </div>
              <div className="space-y-2">
                <Label>Nome/cargo do responsável</Label>
                <Input value={form.nome_responsavel} onChange={(e) => set("nome_responsavel", e.target.value)} placeholder="Ex: João Silva - Diretor" />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={saveConfig.isPending}>
                {saveConfig.isPending ? "Salvando..." : "Salvar configurações"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
