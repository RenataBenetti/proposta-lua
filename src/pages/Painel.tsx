import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  differenceInCalendarDays,
  format,
  startOfMonth,
  subMonths,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { MessageCircle } from "lucide-react";
import { useOrcamentos } from "@/hooks/useOrcamentos";
import { STATUS_EM_ABERTO, STATUS_LISTA, STATUS_MAP } from "@/lib/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    v,
  );

function linkWhatsApp(telefone: string | null | undefined, mensagem: string) {
  const digitos = (telefone || "").replace(/\D/g, "");
  if (!digitos) return null;
  const numero = digitos.length <= 11 ? `55${digitos}` : digitos;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

export default function PainelPage() {
  const { data: orcamentos, isLoading } = useOrcamentos();
  const [diasParado, setDiasParado] = useState("0");
  const [statusFiltro, setStatusFiltro] = useState("aberto");

  const resumo = useMemo(() => {
    const lista = orcamentos ?? [];
    const soma = (l: typeof lista) => l.reduce((t, o) => t + o.valor_total, 0);
    const abertos = lista.filter((o) => STATUS_EM_ABERTO.includes(o.status));
    const aprovados = lista.filter((o) => o.status === "aprovado");
    const inicioMes = startOfMonth(new Date());
    const dataAprovacao = (o: (typeof lista)[number]) =>
      new Date(o.data_aprovacao ?? o.data_criacao);
    const aprovadosMes = aprovados.filter((o) => dataAprovacao(o) >= inicioMes);

    const porStatus = STATUS_LISTA.map((st) => {
      const doStatus = lista.filter((o) => o.status === st);
      return { status: st, qtd: doStatus.length, valor: soma(doStatus) };
    });

    const meses = Array.from({ length: 6 }, (_, i) =>
      startOfMonth(subMonths(new Date(), 5 - i)),
    );
    const porMes = meses.map((inicio) => {
      const chave = format(inicio, "yyyy-MM");
      // Aprovadas contam no mês em que foram aprovadas; as demais, no mês em que foram criadas.
      const doMes = lista.filter(
        (o) =>
          format(
            o.status === "aprovado" ? dataAprovacao(o) : new Date(o.data_criacao),
            "yyyy-MM",
          ) === chave,
      );
      return {
        mes: format(inicio, "MMM/yy", { locale: ptBR }),
        Aprovados: soma(doMes.filter((o) => o.status === "aprovado")),
        "Em aberto": soma(
          doMes.filter((o) => STATUS_EM_ABERTO.includes(o.status)),
        ),
        Recusados: soma(doMes.filter((o) => o.status === "recusado")),
      };
    });

    return {
      total: lista.length,
      valorTotal: soma(lista),
      taxa: lista.length ? (aprovados.length / lista.length) * 100 : 0,
      valorAberto: soma(abertos),
      qtdAbertos: abertos.length,
      valorAprovadosMes: soma(aprovadosMes),
      qtdAprovadosMes: aprovadosMes.length,
      ticketAprovado: aprovados.length ? soma(aprovados) / aprovados.length : 0,
      porStatus,
      porMes,
    };
  }, [orcamentos]);

  const followUps = useMemo(() => {
    const limite = Number(diasParado);
    return (orcamentos ?? [])
      .filter((o) =>
        statusFiltro === "todos"
          ? true
          : statusFiltro === "aberto"
            ? STATUS_EM_ABERTO.includes(o.status)
            : o.status === statusFiltro,
      )
      .map((o) => ({
        orc: o,
        dias: differenceInCalendarDays(new Date(), new Date(o.data_criacao)),
      }))
      .filter((x) => x.dias >= limite)
      .sort((a, b) => b.orc.valor_total - a.orc.valor_total);
  }, [orcamentos, diasParado, statusFiltro]);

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
        <h1 className="font-display text-2xl font-bold">Painel</h1>
        <p className="text-sm text-muted-foreground">
          Resultados e propostas que precisam de retorno
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Todos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{resumo.total}</p>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(resumo.valorTotal)}
            </p>
          </CardContent>
        </Card>
        {resumo.porStatus.map(({ status, qtd, valor }) => (
          <Card key={status}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {STATUS_MAP[status].label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{qtd}</p>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(valor)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Em aberto
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(resumo.valorAberto)}
            </p>
            <p className="text-xs text-muted-foreground">
              {resumo.qtdAbertos} propostas aguardando
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Aprovado neste mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(resumo.valorAprovadosMes)}
            </p>
            <p className="text-xs text-muted-foreground">
              {resumo.qtdAprovadosMes} propostas
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Taxa de aprovação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{resumo.taxa.toFixed(0)}%</p>
            <p className="text-xs text-muted-foreground">
              de {resumo.total} propostas feitas
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ticket médio aprovado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(resumo.ticketAprovado)}
            </p>
            <p className="text-xs text-muted-foreground">
              por proposta aprovada
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Últimos 6 meses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resumo.porMes}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="mes" tickLine={false} axisLine={false} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={60}
                  tickFormatter={(v) =>
                    v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                  }
                />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar
                  dataKey="Aprovados"
                  fill="hsl(19 100% 50%)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="Em aberto"
                  fill="hsl(0 0% 70%)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="Recusados"
                  fill="hsl(0 70% 55%)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base">Propostas</CardTitle>
            <p className="text-sm text-muted-foreground">
              Das maiores para as menores. Use o WhatsApp para dar retorno.
            </p>
          </div>
          <div className="flex gap-2">
            <Select value={statusFiltro} onValueChange={setStatusFiltro}>
              <SelectTrigger className="w-[170px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os status</SelectItem>
                <SelectItem value="aberto">Em aberto</SelectItem>
                {STATUS_LISTA.map((st) => (
                  <SelectItem key={st} value={st}>
                    {STATUS_MAP[st].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={diasParado} onValueChange={setDiasParado}>
              <SelectTrigger className="w-[190px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Qualquer idade</SelectItem>
                <SelectItem value="3">Há 3+ dias</SelectItem>
                <SelectItem value="7">Há 7+ dias</SelectItem>
                <SelectItem value="15">Há 15+ dias</SelectItem>
                <SelectItem value="30">Há 30+ dias</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {!followUps.length ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Nenhuma proposta com esses filtros.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Nº</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Idade</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {followUps.map(({ orc, dias }) => {
                  const nome = orc.clientes?.nome?.split(" ")[0] || "";
                  const wa = linkWhatsApp(
                    orc.clientes?.telefone,
                    `Olá${nome ? `, ${nome}` : ""}! Tudo bem? Passando para saber se você conseguiu avaliar a proposta nº ${orc.numero ?? ""} que enviamos. Posso ajudar com alguma dúvida?`,
                  );
                  const st = STATUS_MAP[orc.status];
                  return (
                    <TableRow key={orc.id}>
                      <TableCell>{orc.numero || "—"}</TableCell>
                      <TableCell className="font-medium">
                        {orc.clientes?.nome || "—"}
                      </TableCell>
                      <TableCell>{formatCurrency(orc.valor_total)}</TableCell>
                      <TableCell>
                        <Badge variant={st.variant}>{st.label}</Badge>
                      </TableCell>
                      <TableCell>
                        {dias} {dias === 1 ? "dia" : "dias"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {wa ? (
                            <Button size="sm" variant="outline" asChild>
                              <a href={wa} target="_blank" rel="noreferrer">
                                <MessageCircle className="mr-1 h-4 w-4" />{" "}
                                WhatsApp
                              </a>
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              sem telefone
                            </span>
                          )}
                          <Button size="sm" variant="ghost" asChild>
                            <Link to={`/orcamentos/${orc.id}/proposta`}>
                              Ver
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
