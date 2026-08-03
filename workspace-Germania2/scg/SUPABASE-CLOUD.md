# Banco do SCG no Supabase

## Ambiente de desenvolvimento

- Provedor: Supabase
- Projeto: `pinwmgepfvzuekdqzudk`
- Região: South America (São Paulo)
- Região técnica: `sa-east-1`
- Estado inicial: banco vazio criado em 30/07/2026
- Estrutura instalada: 15 tabelas do domínio atual do SCG

Nenhuma senha, chave de API ou string de conexão deve ser salva no GitHub.

## Estrutura aplicada

Um banco novo deve receber, nesta ordem:

```text
migrations/baseline/0000_baseline_current.sql
migrations/baseline/0001_restore_circular_foreign_keys.sql
```

Essas migrações criam o modelo atual completo, incluindo:

- Pessoa como entidade central;
- Leads e sua aquisição;
- Oportunidades e suas origens;
- Atividades agendadas, concluídas e canceladas;
- retornos comerciais;
- produtos, pipelines e etapas;
- timeline, cross-selling e Customer Success;
- referências preparadas para o ERP;
- chaves, índices e validações do domínio.

Ela também habilita Row Level Security em todas as tabelas públicas. Como ainda
não existe uma decisão final sobre autenticação e permissões, nenhuma política
de acesso direto pelo navegador foi criada. O backend do SCG deverá acessar o
banco por uma conexão PostgreSQL segura configurada no servidor.

## Migrações antigas

Os arquivos abaixo são migrações de atualização para bancos que já possuíam o
modelo anterior:

```text
migrations/0002_lead_opportunity_domain.sql
migrations/0003_scheduled_commercial_returns.sql
migrations/0004_unify_activity_and_next_step.sql
```

Eles não devem ser executados depois da baseline em um banco novo.

Alterações futuras no arquivo `schema.ts` podem gerar novas migrações com:

```text
npx drizzle-kit@0.31.10 generate --config=drizzle.config.ts
```

## Configuração da aplicação

O backend lê a conexão pela variável:

```text
DATABASE_URL
```

O valor real deve ser cadastrado como segredo no serviço de hospedagem. O
arquivo `.env.example` contém apenas um modelo sem credenciais.

## Próximos passos antes de produção

1. Escolher o provedor de hospedagem do backend.
2. Configurar `DATABASE_URL` diretamente nesse provedor.
3. Definir autenticação e permissões dos quatro perfis do SCG.
4. Criar políticas de acesso somente se a aplicação passar a usar a Data API do
   Supabase diretamente.
5. Criar dados iniciais de produto, pipeline e etapas.
6. Ativar uma política de backup compatível com dados reais de clientes.
