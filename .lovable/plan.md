
# Proposta Multi-Paginas com Upload de Logo

## Resumo das mudancas

A proposta sera transformada de uma pagina unica para um documento multi-paginas fiel ao modelo enviado, com paginas fixas de apresentacao e upload de logo.

## 1. Criar bucket de armazenamento para assets da empresa

Criar um bucket de storage chamado `empresa-assets` (publico) para armazenar o logo e imagens da empresa. Criar politicas de RLS para permitir que usuarios autenticados facam upload e qualquer pessoa possa visualizar.

## 2. Copiar imagens do template para o projeto

Copiar as 4 imagens de paginas completas do template (capa laranja, pagina "sobre nos", pagina "portfolio video", pagina "estudio audio") para a pasta `public/proposta/` do projeto. Essas imagens serao usadas como as paginas fixas da proposta.

## 3. Upload de logo na pagina de Configuracoes

Adicionar na pagina de Configuracoes um componente de upload de imagem para o logo, em vez de depender de uma URL externa. O upload vai para o bucket `empresa-assets` e a URL publica e salva no campo `logo_url` da tabela `empresa_config`.

## 4. Redesenhar a pagina Proposta.tsx (multi-paginas)

A proposta tera a seguinte estrutura de paginas:

- **Pagina 1 (Capa)**: Imagem fixa da capa (fundo laranja com logo centralizado do template)
- **Pagina 2 (Proposta)**: Conteudo dinamico do orcamento - logo no topo, titulo, destinatario, objeto, itens, valores, condicoes, assinatura (conteudo atual mas com logo carregado do storage)
- **Pagina 3 (Sobre)**: Imagem fixa da pagina "40 anos a frente" com descricao da empresa e lista de servicos
- **Pagina 4 (ultima - Portfolio)**: Imagem fixa da pagina com fotos do estudio e frase de fechamento

Cada pagina tera `page-break-after: always` no CSS de impressao para garantir que cada uma ocupe uma pagina inteira no PDF.

Na tela (nao impressao), as paginas aparecerao empilhadas com separacao visual.

## 5. Lista numerada de orcamentos

Na pagina de listagem de orcamentos (`Orcamentos.tsx`), adicionar:
- Coluna de numero sequencial (baseado na posicao na lista, do mais antigo para o mais recente)
- A data ja e exibida, manter como esta
- Melhorar a tabela com numero visivel em destaque

## 6. Correcao do logo na proposta

O logo cadastrado atualmente e um link de compartilhamento do Google Drive, que nao funciona como imagem direta. Com o upload direto implementado, o usuario podera subir o logo e ele sera servido corretamente.

## Detalhes tecnicos

**Migracao SQL:**
- Criar bucket `empresa-assets` com acesso publico
- Criar politicas de storage para upload (autenticado) e leitura (publica)

**Arquivos novos:**
- `public/proposta/capa.jpg` - imagem da capa
- `public/proposta/sobre.jpg` - imagem "sobre nos"  
- `public/proposta/portfolio.jpg` - imagem portfolio/estudio
- `public/proposta/fechamento.jpg` - imagem de fechamento

**Arquivos modificados:**
- `src/pages/Proposta.tsx` - redesign completo com 4 paginas
- `src/pages/Configuracoes.tsx` - adicionar upload de logo
- `src/pages/Orcamentos.tsx` - adicionar numeracao sequencial
- `src/index.css` - CSS de impressao com page-break entre paginas
- `src/hooks/useEmpresaConfig.ts` - funcao auxiliar para upload de logo

**Nenhuma dependencia nova sera adicionada.**
