# SCG Web

Frontend oficial do Sistema Comercial Germânia, criado para validar a experiência do produto com a diretoria antes da conexão definitiva com os serviços de produção.

## Princípios da interface

- visual minimalista, com poucas cores em tons pastéis;
- foco em fluidez, legibilidade e baixo cansaço visual;
- funis limpos, sem indicadores analíticos misturados ao trabalho operacional;
- Leads, Oportunidades, Atividades e Pessoas abertos em páginas completas;
- Dashboard separado de Configurações;
- SCG como domínio comercial e CORP/Agger como fonte de verdade operacional.

## Módulos

- **Meu Dia:** prioridades, atrasos, Atividades do dia e novos Leads;
- **Central de Leads:** Kanban exclusivo de captação e qualificação;
- **Pipeline:** Kanban de Oportunidades, com Atividade futura visível no card;
- **Conversas:** validação visual do WhatsApp e criação assistida de processos;
- **Agenda:** visão semanal no estilo Teams e lista de programadas e concluídas;
- **Pessoas:** cadastro permanente, Perfil Comercial e processos relacionados;
- **Dashboard:** análise por período, tipo, origem, canal, campanha, produto, responsável e status;
- **Configurações:** parâmetros, acessos, Atividades, integrações e dados.

## Limite de dados

As páginas leem os tipos e dados iniciais pela porta `src/data/scg-data.ts`. Os fluxos interativos usam `src/data/scg-store.tsx`, que centraliza o estado e persiste a demonstração no navegador.

Ao ligar o frontend aos casos de uso reais de `../scg`, a troca deve acontecer nesse limite. As páginas não devem importar diretamente repositórios, Drizzle, Supabase ou o CORP.

Nesta versão, sobrevivem à atualização da página:

- anotações em históricos;
- criação, movimentação e conversão de Leads;
- criação e movimentação de Oportunidades;
- criação, conclusão e reagendamento de Atividades;
- atualização do Perfil Comercial.

Os dados permanecem locais ao navegador e são exclusivamente demonstrativos.

## Execução

```bash
pnpm install
pnpm dev
```

Para a apresentação:

```env
NEXT_PUBLIC_DATA_MODE=demo
```

## Validação

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Consulte [PRESENTATION-STATUS.md](./PRESENTATION-STATUS.md) antes de demonstrar o sistema.
