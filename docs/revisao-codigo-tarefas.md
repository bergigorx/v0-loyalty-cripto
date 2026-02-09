# Tarefas sugeridas após revisão da base

## 1) Correção de nomenclatura (decisão sobre `crypto` x `cripto`)
- **Contexto validado:** `v0-loyalty-crypto-page` no README aponta para o identificador do projeto/repositório, enquanto `loyaltycripto.store` em `robots.txt`/`sitemap.xml` aponta para o domínio público ativo.
- **Conclusão:** não é necessariamente erro de digitação técnico; é uma diferença de contexto (slug de projeto vs domínio de produção).
- **Tarefa sugerida:** documentar explicitamente no README que o nome técnico do projeto usa `crypto` e o domínio ativo permanece `loyaltycripto.store`, evitando mudanças de domínio sem plano de migração SEO/redirect.

## 2) Correção de bug (segurança JWT)
- **Problema encontrado:** a função `validateJWT` aceitava qualquer token com três partes, sem verificar assinatura, expiração ou claims.
- **Risco:** tokens forjados poderiam ser aceitos como válidos.
- **Ação aplicada:** validação JWT reforçada com verificação criptográfica (`HS256`) com HMAC SHA-256 (`HS256`), incluindo suporte opcional a `iss`, `aud` e tolerância de relógio.

## 3) Ajuste de comentário/discrepância de documentação
- **Problema encontrado:** comentário em `next.config.js` mencionava geração estática, mas a opção configurada era `output: "standalone"`.
- **Ação aplicada:** comentário ajustado para refletir corretamente o comportamento real da opção de configuração.

## 4) Melhoria de teste
- **Problema encontrado:** não havia suíte de testes automatizados para utilitários críticos.
- **Ação aplicada:** inclusão de testes automatizados com `node:test` para validações de segurança e utilitários (`isValidEthereumAddress`, `isValidEmail`, `isValidBrazilianPhone`, `checkRateLimit`, `sanitizeObject` e `validateJWT`).
