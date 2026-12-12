import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function NovaSenhaPage() {
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [loading, setLoading] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [expirou, setExpirou] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // O link do e-mail cria uma sessão de recuperação; esperamos ela antes de mostrar o formulário.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((evento, session) => {
      if (evento === "PASSWORD_RECOVERY" || (evento === "SIGNED_IN" && session)) setPronto(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setPronto(true);
    });
    const t = setTimeout(() => setExpirou(true), 5000);
    return () => {
      sub.subscription.unsubscribe();
      clearTimeout(t);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (senha.length < 8) {
      toast({ title: "A senha precisa ter pelo menos 8 caracteres", variant: "destructive" });
      return;
    }
    if (senha !== confirmacao) {
      toast({ title: "As senhas não são iguais", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: senha });
    setLoading(false);
    if (error) {
      toast({ title: "Erro ao salvar a senha", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Senha alterada com sucesso" });
    navigate("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-sidebar p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src="/cristal-logo.png" alt="Cristal Studios" className="mx-auto mb-2 h-32 w-auto object-contain" />
          <CardTitle className="sr-only">Cristal Studios</CardTitle>
          <CardDescription>Defina sua nova senha</CardDescription>
        </CardHeader>
        <CardContent>
          {pronto ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nova-senha">Nova senha</Label>
                <Input id="nova-senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo de 8 caracteres" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmar-senha">Repita a nova senha</Label>
                <Input id="confirmar-senha" type="password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Salvando..." : "Salvar nova senha"}
              </Button>
            </form>
          ) : expirou ? (
            <div className="space-y-4 text-center text-sm text-muted-foreground">
              <p>Este link expirou ou já foi usado. Peça um novo na tela de login.</p>
              <Button className="w-full" onClick={() => navigate("/auth")}>Ir para o login</Button>
            </div>
          ) : (
            <div className="flex justify-center py-6">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
