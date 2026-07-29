# Migração: NextStep para Activity

## Decisão

Agenda e histórico passam a usar uma única entidade: `Activity`.

- `agendada`: ação futura;
- `concluida`: ação realizada e preservada no histórico;
- `cancelada`: ação que não será executada;
- atraso: condição derivada de `scheduledDate`, sem alterar o status.

## Migração de dados

A migração `0004_unify_activity_and_next_step.sql`:

1. amplia `activity_type` com `tarefa`;
2. adiciona ciclo de vida e campos de agenda em `activities`;
3. preserva as atividades históricas como `concluida`;
4. copia todos os registros de `next_steps` para `activities`;
5. converte `expirado` e `pendente` para `agendada`;
6. remove a tabela `next_steps` e seu enum antigo;
7. adiciona constraints e índices do novo modelo.

Faça backup antes de executar. A migração remove a estrutura antiga após copiar
os dados e deve ser aplicada junto com esta versão da aplicação.

## Incompatibilidades de API

| Antes | Agora |
|---|---|
| `nextStep` | `nextActivity` |
| `nextStepId` | `activityId` |
| `generateNextStep` | `scheduleNextActivity` |
| `createNewNextStep` | `scheduleNextActivity` |
| `CompleteNextStepUseCase` | `CompleteActivityUseCase` |
| `dueDate` / `dueTime` | `scheduledDate` / `scheduledTime` |
| eventos `next_step.*` | eventos `activity.scheduled`, `activity.completed` e `activity.overdue` |

## Fronteira com o ERP

Nada muda na separação de responsabilidades. O SCG mantém atividades, agenda,
relacionamento e execução comercial. Propostas, apólices, endossos, emissões e
financeiro continuam pertencendo ao ERP e não são replicados por esta migração.

## Pendências de negócio

- decidir se atividades pessoais, sem Lead ou Oportunidade, poderão ser
  recorrentes;
- definir a política de edição depois da conclusão;
- definir permissões para cancelamento e reagendamento;
- definir SLA e notificações por tipo de atividade;
- validar o horário e fuso padrão para alertas.
