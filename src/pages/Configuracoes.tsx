import { useState, useEffect, useRef } from "react";
import { useEmpresaConfig, useSaveEmpresaConfig, useUploadLogo } from "@/hooks/useEmpresaConfig";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Upload, X } from "lucide-react";
import OpcoesPadraoSection from "@/components/OpcoesPadraoSection";

export default function ConfiguracoesPage() {
  const { data: config, isLoading } = useEmpresaConfig();
  const saveConfig = useSaveEmpresaConfig();
  const uploadLogo = useUploadLogo();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        cidade: config.cidade || "",
        nome_responsavel: config.nome_responsavel || "",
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

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadLogo.mutateAsync(file);
      setForm((prev) => ({ ...prev, logo_url: url }));
      toast({ title: "Logo enviado com sucesso" });
    } catch {
      toast({ title: "Erro ao enviar logo", variant: "destructive" });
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

            {/* Logo upload */}
            <div className="space-y-2">
              <Label>Logotipo da empresa</Label>
              <div className="flex items-center gap-4">
                {form.logo_url ? (
                  <div className="relative">
                    <img
                      src={form.logo_url}
                      alt="Logo"
                      className="h-16 rounded-md border object-contain bg-white p-2"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                    <button
                      type="button"
                      onClick={() => set("logo_url", "")}
                      className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground shadow-sm hover:bg-destructive/90"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : null}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoUpload}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadLogo.isPending}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {uploadLogo.isPending ? "Enviando..." : "Enviar logo"}
                  </Button>
                </div>
              </div>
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

      <OpcoesPadraoSection />
    </div>
  );
}
