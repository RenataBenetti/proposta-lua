import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useClientes, useCreateCliente } from "@/hooks/useClientes";
import { useProdutosAtivos } from "@/hooks/useProdutos";
import { useCreateOrcamento, useUpdateOrcamento, useOrcamento } from "@/hooks/useOrcamentos";
import { useEmpresaConfig } from "@/hooks/useEmpresaConfig";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Save, Eye } from "lucide-react";
import SeletorOpcao from "@/components/SeletorOpcao";
import { agruparOpcoes, totalDaProposta } from "@/lib/opcoes";

interface OrcamentoItem {
  produto_id: string | null;
  descricao_item: string;
  quantidade: number;
  valor_unitario: number;
  opcao: string;
}

export default function NovoOrcamentoPage() {
  const { id } = useParams();
  const isEditing = !!id;
  const { data: orcamentoExistente, isLoading: loadingOrcamento } = useOrcamento(id);
  const { data: clientes } = useClientes();
  const { data: produtos } = useProdutosAtivos();
  const { data: empresaConfig } = useEmpresaConfig();
  const createOrcamento = useCreateOrcamento();
  const updateOrcamento = useUpdateOrcamento();
  const createCliente = useCreateCliente();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [clienteId, setClienteId] = useState("");
  const [tituloProposta, setTituloProposta] = useState("");
  const [objeto, setObjeto] = useState("");
  const [prazoEntrega, setPrazoEntrega] = useState("");
  const [nomeResponsavel, setNomeResponsavel] = useState("");
  const [cidade, setCidade] = useState("");
  const [validade, setValidade] = useState("Proposta válida por 10 dias");
  const [condicoes, setCondicoes] = useState("50% na assinatura, 50% na entrega");
  const [observacoes, setObservacoes] = useState("");
  const [itens, setItens] = useState<OrcamentoItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Pre-fill from existing orcamento when editing
  useEffect(() => {
    if (isEditing && orcamentoExistente && !loaded) {
      setClienteId(orcamentoExistente.cliente_id || "");
      setTituloProposta(orcamentoExistente.titulo_proposta || "");
      setObjeto(orcamentoExistente.objeto || "");
      setPrazoEntrega(orcamentoExistente.prazo_entrega || "");
      setNomeResponsavel(orcamentoExistente.nome_responsavel || "");
      setCidade(orcamentoExistente.cidade || "");
      setValidade(orcamentoExistente.validade || "Proposta válida por 10 dias");
      setCondicoes(orcamentoExistente.condicoes_pagamento || "");
      setObservacoes(orcamentoExistente.observacoes_gerais || "");
      setItens(
        (orcamentoExistente.orcamento_itens || []).map((item) => ({
          produto_id: item.produto_id,
          descricao_item: item.descricao_item,
          quantidade: item.quantidade,
          valor_unitario: item.valor_unitario,
          opcao: item.opcao || "",
        }))
      );
      setLoaded(true);
    }
  }, [isEditing, orcamentoExistente, loaded]);

  // Pre-fill from empresa config (only for new)
  useEffect(() => {
    if (!isEditing && empresaConfig) {
      if ((empresaConfig as any).nome_responsavel) setNomeResponsavel((empresaConfig as any).nome_responsavel);
      if ((empresaConfig as any).cidade) setCidade((empresaConfig as any).cidade);
    }
  }, [empresaConfig, isEditing]);

  // Quick new client modal
  const [clienteModal, setClienteModal] = useState(false);
  const [novoCliente, setNovoCliente] = useState({ nome: "", empresa: "", email: "", telefone: "" });

  const addItem = () => {
    setItens([...itens, { produto_id: null, descricao_item: "", quantidade: 1, valor_unitario: 0, opcao: "" }]);
  };

  const updateItem = (index: number, updates: Partial<OrcamentoItem>) => {
    setItens(itens.map((item, i) => (i === index ? { ...item, ...updates } : item)));
  };

  const removeItem = (index: number) => {
    setItens(itens.filter((_, i) => i !== index));
  };

  const selectProduto = (index: number, produtoId: string) => {
    const produto = produtos?.find((p) => p.id === produtoId);
    if (produto) {
      updateItem(index, {
        produto_id: produtoId,
        descricao_item: produto.descricao || produto.nome,
        valor_unitario: produto.valor_padrao,
      });
    }
  };

  const valorItem = (item: OrcamentoItem) => item.quantidade * item.valor_unitario;
  const grupos = agruparOpcoes(itens, valorItem);
  const subtotal = totalDaProposta(itens, valorItem);
  const nomesOpcoes = Array.from(new Set(itens.map((i) => i.opcao.trim()).filter(Boolean)));

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  const isSaving = createOrcamento.isPending || updateOrcamento.isPending;

  const handleSave = async (redirect?: string) => {
    if (!clienteId) {
      toast({ title: "Selecione um cliente", variant: "destructive" });
      return;
    }
    if (itens.length === 0) {
      toast({ title: "Adicione pelo menos um item", variant: "destructive" });
      return;
    }

    const payload = {
      cliente_id: clienteId,
      validade,
      condicoes_pagamento: condicoes,
      observacoes_gerais: observacoes,
      valor_total: subtotal,
      titulo_proposta: tituloProposta || undefined,
      objeto: objeto || undefined,
      prazo_entrega: prazoEntrega || undefined,
      nome_responsavel: nomeResponsavel || undefined,
      cidade: cidade || undefined,
      itens: itens.map((item) => ({
        ...item,
        opcao: item.opcao.trim() || null,
        valor_total_item: item.quantidade * item.valor_unitario,
      })),
    };

    try {
      let orcamentoId: string;
      if (isEditing) {
        const updated = await updateOrcamento.mutateAsync({ id: id!, data: payload });
        orcamentoId = updated.id;
      } else {
        const created = await createOrcamento.mutateAsync(payload);
        orcamentoId = created.id;
      }
      toast({ title: "Orçamento salvo com sucesso" });
      if (redirect === "proposta") {
        navigate(`/orcamentos/${orcamentoId}/proposta`);
      } else {
        navigate("/");
      }
    } catch {
      toast({ title: "Erro ao salvar orçamento, tente novamente", variant: "destructive" });
    }
  };

  const handleCreateCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const c = await createCliente.mutateAsync(novoCliente);
      setClienteId(c.id);
      setClienteModal(false);
      setNovoCliente({ nome: "", empresa: "", email: "", telefone: "" });
      toast({ title: "Cliente criado com sucesso" });
    } catch {
      toast({ title: "Erro ao criar cliente", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      {loadingOrcamento && isEditing ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : null}
      <div>
        <h1 className="font-display text-2xl font-bold">{isEditing ? "Editar orçamento" : "Criar orçamento"}</h1>
        <p className="text-sm text-muted-foreground">Monte a proposta para seu cliente</p>
      </div>

      {/* Dados da proposta */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Dados da proposta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Título da proposta</Label>
            <SeletorOpcao tipo="titulo" onSelect={setTituloProposta} />
            <Input value={tituloProposta} onChange={(e) => setTituloProposta(e.target.value)} placeholder="Ex: Proposta de Produção de Podcast" />
          </div>
          <div className="space-y-2">
            <Label>Objeto</Label>
            <SeletorOpcao tipo="objeto" onSelect={setObjeto} />
            <Textarea value={objeto} onChange={(e) => setObjeto(e.target.value)} placeholder="Descrição do serviço que será prestado" rows={3} />
          </div>
        </CardContent>
      </Card>

      {/* Cliente */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Cliente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="flex-1">
              <Select value={clienteId} onValueChange={setClienteId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes?.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nome} {c.empresa ? `(${c.empresa})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Dialog open={clienteModal} onOpenChange={setClienteModal}>
              <DialogTrigger asChild>
                <Button variant="outline"><Plus className="mr-2 h-4 w-4" />Novo cliente</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Novo cliente</DialogTitle></DialogHeader>
                <form onSubmit={handleCreateCliente} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Nome *</Label>
                    <Input value={novoCliente.nome} onChange={(e) => setNovoCliente({ ...novoCliente, nome: e.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Empresa</Label>
                    <Input value={novoCliente.empresa} onChange={(e) => setNovoCliente({ ...novoCliente, empresa: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>E-mail</Label>
                      <Input value={novoCliente.email} onChange={(e) => setNovoCliente({ ...novoCliente, email: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Telefone</Label>
                      <Input value={novoCliente.telefone} onChange={(e) => setNovoCliente({ ...novoCliente, telefone: e.target.value })} />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setClienteModal(false)}>Cancelar</Button>
                    <Button type="submit">Salvar</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Itens */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Itens do orçamento</CardTitle>
          <Button variant="outline" size="sm" onClick={addItem}>
            <Plus className="mr-2 h-4 w-4" />Adicionar item
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {itens.length === 0 && (
            <p className="py-8 text-center text-muted-foreground">Clique em "Adicionar item" para começar</p>
          )}
          <datalist id="opcoes-existentes">
            {nomesOpcoes.map((nome) => (
              <option key={nome} value={nome} />
            ))}
          </datalist>
          {itens.map((item, index) => (
            <div key={index} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-start gap-2">
                <div className="flex-1 space-y-3">
                  <div>
                    <Label>Produto</Label>
                    <Select value={item.produto_id || ""} onValueChange={(v) => selectProduto(index, v)}>
                      <SelectTrigger><SelectValue placeholder="Selecionar produto" /></SelectTrigger>
                      <SelectContent>
                        {produtos?.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.nome} — {formatCurrency(p.valor_padrao)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Descrição do item</Label>
                    <Textarea
                      value={item.descricao_item}
                      onChange={(e) => updateItem(index, { descricao_item: e.target.value })}
                      placeholder="Descrição que aparecerá na proposta"
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label>Opção (opcional)</Label>
                    <Input
                      list="opcoes-existentes"
                      value={item.opcao}
                      onChange={(e) => updateItem(index, { opcao: e.target.value })}
                      placeholder='Ex: Básico, Completo. Deixe vazio se vale para todas as opções'
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <Label>Quantidade</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantidade}
                        onChange={(e) => updateItem(index, { quantidade: parseInt(e.target.value) || 1 })}
                      />
                    </div>
                    <div>
                      <Label>Valor unitário (R$)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.valor_unitario}
                        onChange={(e) => updateItem(index, { valor_unitario: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div>
                      <Label>Valor total do item</Label>
                      <Input value={formatCurrency(item.quantidade * item.valor_unitario)} disabled className="bg-muted" />
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeItem(index)} className="mt-6">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Resumo */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Resumo do orçamento</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {grupos ? (
            <div className="space-y-2 rounded-lg bg-muted p-4">
              {grupos.map((g) => (
                <div key={g.nome} className="flex items-center justify-between">
                  <span className="font-semibold">Opção {g.nome}</span>
                  <span className="text-xl font-bold text-primary">{formatCurrency(g.total)}</span>
                </div>
              ))}
              <p className="text-xs text-muted-foreground">
                Na lista e no painel, a proposta vale a menor opção ({formatCurrency(subtotal)}).
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg bg-muted p-4">
              <span className="text-lg font-semibold">Total</span>
              <span className="text-2xl font-bold text-primary">{formatCurrency(subtotal)}</span>
            </div>
          )}
           <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Validade da proposta</Label>
              <SeletorOpcao tipo="validade" onSelect={setValidade} />
              <Input value={validade} onChange={(e) => setValidade(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Condições de pagamento</Label>
              <SeletorOpcao tipo="condicoes_pagamento" onSelect={setCondicoes} />
              <Textarea value={condicoes} onChange={(e) => setCondicoes(e.target.value)} rows={2} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Prazo de entrega</Label>
            <Textarea value={prazoEntrega} onChange={(e) => setPrazoEntrega(e.target.value)} placeholder="Ex: 15 dias úteis após aprovação" rows={2} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Cidade (assinatura)</Label>
              <Input value={cidade} onChange={(e) => setCidade(e.target.value)} placeholder="Ex: São Paulo" />
            </div>
            <div className="space-y-2">
              <Label>Nome do responsável</Label>
              <Input value={nomeResponsavel} onChange={(e) => setNomeResponsavel(e.target.value)} placeholder="Ex: João Silva - Diretor" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Observações gerais</Label>
            <Textarea value={observacoes} onChange={(e) => setObservacoes(e.target.value)} placeholder="Observações adicionais para a proposta" rows={3} />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-end">
        <Button variant="outline" onClick={() => handleSave()} disabled={isSaving}>
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? "Salvando..." : "Salvar rascunho"}
        </Button>
        <Button onClick={() => handleSave("proposta")} disabled={isSaving}>
          <Eye className="mr-2 h-4 w-4" />
          Visualizar proposta
        </Button>
      </div>
    </div>
  );
}
