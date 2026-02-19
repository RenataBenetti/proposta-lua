import { useOpcoesProposta, OpcaoPropostaTipo } from "@/hooks/useOpcoesProposta";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Props {
  tipo: OpcaoPropostaTipo;
  onSelect: (valor: string) => void;
}

export default function SeletorOpcao({ tipo, onSelect }: Props) {
  const { data: opcoes } = useOpcoesProposta(tipo);

  if (!opcoes || opcoes.length === 0) return null;

  return (
    <Select onValueChange={onSelect}>
      <SelectTrigger className="h-8 text-xs">
        <SelectValue placeholder="Selecionar texto padrão" />
      </SelectTrigger>
      <SelectContent>
        {opcoes.map((op) => (
          <SelectItem key={op.id} value={op.valor}>
            {op.valor.length > 80 ? op.valor.slice(0, 80) + "…" : op.valor}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
