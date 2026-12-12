import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [recuperando, setRecuperando] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast({ title: "Erro ao entrar", description: error.message, variant: "destructive" });
    } else {
      navigate("/");
    }
    setLoading(false);
  };

  const handleRecuperar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/nova-senha`,
    });
    if (error) {
      toast({ title: "Não foi possível enviar o e-mail", description: error.message, variant: "destructive" });
    } else {
      toast({
        title: "Confira seu e-mail",
        description: "Se o e-mail estiver liberado, você receberá um link para criar uma nova senha.",
      });
      setRecuperando(false);
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-sidebar p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src="/cristal-logo.png" alt="Cristal Studios" className="mx-auto mb-2 h-32 w-auto object-contain" />
          <CardTitle className="sr-only">Cristal Studios</CardTitle>
          <CardDescription>Sistema de orçamentos</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={recuperando ? handleRecuperar : handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-email">E-mail</Label>
              <Input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" required />
            </div>
            {!recuperando && (
              <div className="space-y-2">
                <Label htmlFor="login-password">Senha</Label>
                <Input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {recuperando ? (loading ? "Enviando..." : "Enviar link para nova senha") : loading ? "Entrando..." : "Entrar"}
            </Button>
            <button
              type="button"
              onClick={() => setRecuperando(!recuperando)}
              className="block w-full text-center text-sm text-primary hover:underline"
            >
              {recuperando ? "Voltar para o login" : "Esqueci minha senha"}
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Acesso restrito. Peça ao administrador para liberar seu e-mail.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
