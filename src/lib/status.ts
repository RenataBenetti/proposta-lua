export type StatusOrcamento = "rascunho" | "enviado" | "aprovado" | "recusado";

export const STATUS_MAP: Record<
  StatusOrcamento,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  rascunho: { label: "Rascunho", variant: "secondary" },
  enviado: { label: "Enviado", variant: "outline" },
  aprovado: { label: "Aprovado", variant: "default" },
  recusado: { label: "Recusado", variant: "destructive" },
};

export const STATUS_LISTA = Object.keys(STATUS_MAP) as StatusOrcamento[];

// Propostas ainda sem resposta do cliente.
export const STATUS_EM_ABERTO: StatusOrcamento[] = ["rascunho", "enviado"];

// Aceita os nomes antigos ("realizado", "fechado", "cancelado") para não quebrar dados já salvos.
export function normalizeStatus(status: string | null | undefined): StatusOrcamento {
  switch (status) {
    case "enviado":
    case "aprovado":
    case "recusado":
    case "rascunho":
      return status;
    case "realizado":
    case "fechado":
      return "aprovado";
    case "cancelado":
      return "recusado";
    default:
      return "rascunho";
  }
}
