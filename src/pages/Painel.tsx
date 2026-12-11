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

// "realizado" e "fechado" contam como negócio ganho; "rascunho" é proposta em aberto;
// "cancelado" fica de fora das contas de aberto e ganho.
const STATUS_GANHOS = ["realizado", "fechado"];
const STATUS_LABEL: Record<string, string> = {
  rascunho: "Rascunho",
  realizado: "Realizado",
  fechado: "Fechado",
  cancelado: "Cancelado",
};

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
  const [diasParado, setDiasParado] = useState("3");
  const [statusFiltro, setStatusFiltro] = useState("aberto");

  const resumo = useMemo(() => {
    const lista = orcamentos ?? [];
    const ganhos = lista.filter((o) => STATUS_GANHOS.includes(o.status));
    const abertos = lista.filter(
      (o) => o.status !== "cancelado" && !STATUS_GANHOS.includes(o.status),
    );
    const soma = (l: typeof lista) => l.reduce((t, o) => t + o.valor_total, 0);
    const inicioMes = startOfMonth(new Date());
    const ganhosMes = ganhos.filter(
      (o) => new Date(o.data_criacao) >= inicioMes,
    );

    const meses = Array.from({ length: 6 }, (_, i) =>
      startOfMonth(subMonths(new Date(), 5 - i)),
    );
    const porMes = meses.map((inicio) => {
      const chave = format(inicio, "yyyy-MM");
      const doMes = lista.filter(
        (o) => format(new Date(o.data_criacao), "yyyy-MM") === chave,
      );
      return {
        mes: format(inicio, "MMM/yy", { locale: ptBR }),
        Ganhos: soma(doMes.filter((o) => STATUS_GANHOS.includes(o.status))),
        "Em aberto": soma(
          doMes.filter(
            (o) =>
              o.status !== "cancelado" && !STATUS_GANHOS.includes(o.status),
          ),
        ),
      };
    });

    return {
      total: lista.length,
      taxa: lista.length ? (ganhos.length / lista.length) * 100 : 0,
      valorAberto: soma(abertos),
      qtdAbertos: abertos.length,
      valorGanhosMes: soma(ganhosMes),
      qtdGanhosMes: ganhosMes.length,
      ticketGanho: ganhos.length ? soma(ganhos) / ganhos.length : 0,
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
            ? o.status === "rascunho"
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
              Fechado neste mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(resumo.valorGanhosMes)}
            </p>
            <p className="text-xs text-muted-foreground">
              {resumo.qtdGanhosMes} propostas
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Taxa de fechamento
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
              Ticket médio fechado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(resumo.ticketGanho)}
            </p>
            <p className="text-xs text-muted-foreground">
              por proposta fechada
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
                  dataKey="Ganhos"
                  fill="hsl(19 100% 50%)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="Em aberto"
                  fill="hsl(0 0% 70%)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base">Para dar retorno</CardTitle>
            <p className="text-sm text-muted-foreground">
              Das maiores para as menores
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
                <SelectItem value="realizado">Realizadas</SelectItem>
                <SelectItem value="fechado">Fechadas</SelectItem>
                <SelectItem value="cancelado">Canceladas</SelectItem>
              </SelectContent>
            </Select>
            <Select value={diasParado} onValueChange={setDiasParado}>
              <SelectTrigger className="w-[190px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Qualquer idade</SelectItem>
                <SelectItem value="3">Paradas há 3+ dias</SelectItem>
                <SelectItem value="7">Paradas há 7+ dias</SelectItem>
                <SelectItem value="15">Paradas há 15+ dias</SelectItem>
                <SelectItem value="30">Paradas há 30+ dias</SelectItem>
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
                  return (
                    <TableRow key={orc.id}>
                      <TableCell>{orc.numero || "—"}</TableCell>
                      <TableCell className="font-medium">
                        {orc.clientes?.nome || "—"}
                      </TableCell>
                      <TableCell>{formatCurrency(orc.valor_total)}</TableCell>
                      <TableCell>
                        {STATUS_LABEL[orc.status] ?? orc.status}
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
