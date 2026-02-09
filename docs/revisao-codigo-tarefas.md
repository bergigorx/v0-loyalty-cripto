# Tarefas sugeridas após revisão da base

## 1) Correção de erro de digitação
- **Problema encontrado:** há inconsistência de escrita da marca/domínio entre `crypto` e `cripto`, o que pode ser erro de digitação e causar confusão de identidade/produto.
- **Evidência:** o README referencia `v0-loyalty-crypto-page`, enquanto `robots.txt` e `sitemap.xml` usam `loyaltycripto.store`.
- **Tarefa sugerida:** validar a nomenclatura oficial com produto/marketing e padronizar os arquivos públicos (`README`, `robots.txt`, `sitemap.xml`, além de links internos).

## 2) Correção de bug
- **Problema encontrado:** a função `validateJWT` aceita qualquer token com três partes separadas por ponto como válido, sem validar assinatura, expiração ou claims.
- **Risco:** isso pode permitir que tokens forjados sejam tratados como autênticos.
- **Tarefa sugerida:** substituir a validação simplificada por validação criptográfica real (ex.: biblioteca JWT), com verificação de assinatura, `exp`, `iss` e `aud`.

## 3) Ajuste de comentário/discrepância de documentação
- **Problema encontrado:** o comentário em `next.config.js` afirma "Desabilitar a geração estática para evitar problemas com useSearchParams", porém a chave configurada é `output: "standalone"`, que trata de empacotamento/deploy e não desabilita geração estática.
- **Tarefa sugerida:** corrigir o comentário para refletir o comportamento real da configuração, ou alterar a configuração para a opção que realmente atenda ao objetivo descrito.

## 4) Melhoria de teste
- **Problema encontrado:** não há script de teste no `package.json`, o que dificulta garantir regressão para regras críticas (segurança e validações).
- **Tarefa sugerida:** adicionar stack de testes (Vitest/Jest) e cobrir inicialmente `lib/security-utils.ts` (`isValidEthereumAddress`, `isValidEmail`, `isValidBrazilianPhone`, `checkRateLimit`, `sanitizeObject`, e nova validação JWT).
