# Campos predefinidos em Configurações + Correção do erro 404

## Resumo

Duas mudanças:

1. **Correção do 404**: O link "Voltar" na proposta aponta para `/orcamentos`, mas a listagem está na rota `/`. Vamos corrigir isso.
2. **Opções predefinidas**: Criar uma seção em Configurações onde você pode cadastrar quantas opções quiser para: Título da Proposta, Objeto, Validade da Proposta e Condições de Pagamento. Na tela de criar/editar orçamento, esses campos terão um seletor com as opções cadastradas (com possibilidade de digitar texto livre também).

## Como vai funcionar

- Em **Configurações**, abaixo dos dados da empresa, aparecerá uma nova seção "Textos padrão para propostas" com 4 grupos (Título, Objeto, Validade, Condições de Pagamento).
- Cada grupo permite adicionar, editar e remover opções de texto.
- Na tela de **criar/editar orçamento**, os campos Título, Objeto, Validade e Condições terão um seletor dropdown com as opções cadastradas, mas ainda permitindo edição livre do texto.

## Detalhes técnicos

### 1. Correção do 404

- Arquivo `src/pages/Proposta.tsx`, linha 41: trocar o link de `/orcamentos` para `/`.

### 2. Nova tabela no banco de dados

Criar tabela `opcoes_proposta`:

```text
id         uuid (PK, default gen_random_uuid())
tipo       text (valores: 'titulo', 'objeto', 'validade', 'condicoes_pagamento')
valor      text (o texto da opção)
created_at timestamptz (default now())
```

Com RLS habilitado permitindo CRUD para usuários autenticados.

### 3. Novo hook `useOpcoesProposta.ts`

- `useOpcoesProposta(tipo)` - busca opções filtradas por tipo
- `useCreateOpcaoProposta()` - cria nova opção
- `useDeleteOpcaoProposta()` - remove opção

### 4. Atualização de `Configuracoes.tsx`

Adicionar seção com 4 grupos de opções. Cada grupo terá:

- Lista das opções existentes (com botão de remover)
- Campo de texto + botão "Adicionar" para inserir nova opção

### 5. Atualização de `NovoOrcamento.tsx`

Para os campos Título, Objeto, Validade e Condições de Pagamento:

- Adicionar um seletor acima do campo de texto com as opções cadastradas
- Ao selecionar uma opção, o texto é preenchido no campo
- O campo permanece editável para personalização

### Arquivos modificados

- `src/pages/Proposta.tsx` - corrigir link "Voltar"
- Nova migração SQL - criar tabela `opcoes_proposta`
- `src/hooks/useOpcoesProposta.ts` - novo hook
- `src/pages/Configuracoes.tsx` - seção de opções predefinidas
- `src/pages/NovoOrcamento.tsx` - seletor de opções nos campos