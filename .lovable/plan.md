

# Adaptar a Proposta ao Modelo Enviado

## O que muda

O modelo do documento enviado tem uma estrutura diferente da proposta atual. A pagina 2 do modelo e a referencia principal para o layout da proposta gerada pelo sistema. As principais diferencas sao:

**Layout do modelo (pagina 2):**
- Logo da empresa no topo esquerdo (menor, inline)
- Titulo da proposta em negrito (ex: "Proposta de Producao de Video")
- Bloco "Para:" com nome do cliente e "A/C" (aos cuidados)
- Secao "Objeto:" descrevendo o servico
- Secoes descritivas dos itens agrupadas por categoria (Pre producao, Gravacao, Pos producao) em formato de lista com bullets
- Tabela de valor simples com subtotal, encargos e total
- Condicoes de pagamento em lista
- Prazo de entrega em lista
- Validade da proposta
- Data e assinatura do responsavel no final

**Diferenca da proposta atual:**
- A proposta atual usa uma tabela de itens com colunas (Item, Descricao, Qtd, Valor unitario, Valor total)
- O modelo usa um formato mais "documento/carta comercial" com secoes descritivas e valores resumidos ao final

## Plano de implementacao

### 1. Adicionar novos campos ao banco de dados

Adicionar campos na tabela `orcamentos` para suportar a estrutura do modelo:
- `titulo_proposta` (text, nullable) - ex: "Proposta de Producao de Video"
- `objeto` (text, nullable) - descricao do objeto da proposta
- `prazo_entrega` (text, nullable) - prazo de entrega
- `nome_responsavel` (text, nullable) - nome e cargo de quem assina
- `cidade` (text, nullable) - cidade para o rodape da assinatura

Adicionar campo na tabela `empresa_config`:
- `cidade` (text, nullable) - cidade padrao da empresa
- `nome_responsavel` (text, nullable) - nome e cargo do responsavel padrao

### 2. Atualizar formulario de criacao de orcamento (NovoOrcamento.tsx)

Adicionar os novos campos ao formulario:
- Campo "Titulo da proposta" (com placeholder sugestivo)
- Campo "Objeto" (textarea para descrever o servico)
- Campo "Prazo de entrega" (textarea)
- Os campos cidade e nome_responsavel podem vir pre-preenchidos das configuracoes da empresa

### 3. Atualizar hook useOrcamentos.ts

Incluir os novos campos na interface `CreateOrcamentoData` e nas queries.

### 4. Redesenhar a pagina Proposta.tsx

Reescrever o layout para seguir o modelo enviado:

- **Cabecalho**: Logo da empresa no topo esquerdo, tamanho moderado
- **Titulo**: Titulo da proposta em negrito (ex: "Proposta de Producao de Video")
- **Destinatario**: "Para: [empresa/nome do cliente]" e "A/C [nome do contato]"
- **Objeto**: Secao com descricao do servico
- **Itens do orcamento**: Exibidos como secoes descritivas com bullets (agrupados pela descricao), nao mais como tabela com colunas
- **Valor**: Tabela simples com valor, encargos (se houver) e total, alinhada a direita
- **Condicoes de pagamento**: Lista com bullets
- **Prazo de entrega**: Lista com bullets
- **Validade da proposta**: Texto simples
- **Assinatura**: Cidade + data + nome do responsavel

Manter o estilo clean, fundo branco, sem bordas excessivas, pensado para impressao em PDF pelo navegador.

### 5. Atualizar pagina de Configuracoes

Adicionar campos para cidade e nome/cargo do responsavel que assina as propostas.

### 6. Atualizar estilos de impressao (index.css)

Ajustar CSS de impressao para garantir que o layout fique limpo e profissional ao exportar como PDF.

## Detalhes tecnicos

- **Migracao SQL**: Adicionar colunas `titulo_proposta`, `objeto`, `prazo_entrega`, `nome_responsavel`, `cidade` na tabela `orcamentos` e `cidade`, `nome_responsavel` na tabela `empresa_config`
- **Arquivos modificados**: `src/pages/Proposta.tsx`, `src/pages/NovoOrcamento.tsx`, `src/pages/Configuracoes.tsx`, `src/hooks/useOrcamentos.ts`, `src/hooks/useEmpresaConfig.ts`, `src/index.css`
- **Nenhuma dependencia nova** sera adicionada

