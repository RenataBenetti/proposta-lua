
# Edição de Orçamentos e Numeração Sequencial

## Resumo

Adicionar a possibilidade de editar orçamentos existentes e implementar numeração sequencial automática salva no banco de dados.

## O que muda para o usuário

- Na listagem de orçamentos, aparecerá um botão de **editar** (ícone de lápis) ao lado do botão de visualizar
- Ao clicar em editar, o formulário abrirá preenchido com os dados do orçamento existente
- Cada orçamento receberá um **número sequencial automático** (1, 2, 3...) salvo no banco de dados ao ser criado
- O número aparecerá na listagem e na proposta impressa

## Detalhes técnicos

### 1. Migração do banco de dados

Adicionar coluna `numero` na tabela `orcamentos`:

```sql
ALTER TABLE orcamentos ADD COLUMN numero serial;
```

Isso cria uma coluna com auto-incremento. Os orçamentos existentes receberão números automaticamente.

### 2. Hook `useOrcamentos.ts` - Adicionar mutation de atualização

Criar `useUpdateOrcamento` que:
- Atualiza os dados do orçamento na tabela `orcamentos`
- Remove os itens antigos de `orcamento_itens` (pelo `orcamento_id`)
- Insere os novos itens
- Invalida a query cache

### 3. Rota de edição no `App.tsx`

Adicionar rota `/orcamentos/:id/editar` apontando para o mesmo componente de formulário (renomeado/adaptado).

### 4. Refatorar `NovoOrcamento.tsx` para suportar edição

- Renomear para `OrcamentoForm.tsx` (ou manter o nome e adicionar lógica condicional)
- Aceitar um parâmetro de rota opcional `:id`
- Se `id` estiver presente, carregar o orçamento existente com `useOrcamento(id)` e preencher o formulário
- Alterar o título da página: "Criar orçamento" vs "Editar orçamento"
- No salvamento: chamar `useUpdateOrcamento` em vez de `useCreateOrcamento` quando em modo edição

### 5. Listagem `Orcamentos.tsx`

- Substituir a numeração calculada pelo campo `numero` do banco
- Adicionar botão de editar (ícone de lápis) linkando para `/orcamentos/:id/editar`

### 6. Proposta `Proposta.tsx`

- Exibir o número do orçamento no cabeçalho da proposta (ex: "Proposta Comercial #5")

### Arquivos modificados

- `src/hooks/useOrcamentos.ts` - adicionar `useUpdateOrcamento`
- `src/pages/NovoOrcamento.tsx` - adaptar para criar e editar
- `src/pages/Orcamentos.tsx` - botão editar + usar campo `numero`
- `src/pages/Proposta.tsx` - exibir número
- `src/App.tsx` - nova rota de edição
