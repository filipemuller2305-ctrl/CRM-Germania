-- Unifica agenda e historico na entidade activities.
-- IMPORTANTE: esta migracao e incompatível com clientes que ainda enviam
-- nextStep/createNewNextStep. Atualize a aplicacao junto com o banco.

BEGIN;

ALTER TYPE activity_type RENAME TO activity_type_legacy;
CREATE TYPE activity_type AS ENUM (
  'tarefa',
  'ligacao',
  'whatsapp',
  'email',
  'reuniao',
  'visita',
  'mensagem',
  'anotacao'
);
ALTER TABLE activities
  ALTER COLUMN type TYPE activity_type
  USING type::text::activity_type;
DROP TYPE activity_type_legacy;

CREATE TYPE activity_status AS ENUM (
  'agendada',
  'concluida',
  'cancelada'
);

ALTER TABLE activities
  ADD COLUMN objective text,
  ADD COLUMN status activity_status NOT NULL DEFAULT 'concluida',
  ADD COLUMN scheduled_date date,
  ADD COLUMN scheduled_time time,
  ADD COLUMN completed_at timestamptz,
  ADD COLUMN cancelled_at timestamptz;

UPDATE activities
SET completed_at = created_at
WHERE completed_at IS NULL;

INSERT INTO activities (
  person_id,
  opportunity_id,
  owner_id,
  type,
  description,
  objective,
  status,
  scheduled_date,
  scheduled_time,
  created_at,
  completed_at,
  cancelled_at
)
SELECT
  opportunities.person_id,
  next_steps.opportunity_id,
  next_steps.owner_id,
  'tarefa'::activity_type,
  next_steps.description,
  next_steps.objective,
  CASE next_steps.status
    WHEN 'concluido' THEN 'concluida'::activity_status
    WHEN 'cancelado' THEN 'cancelada'::activity_status
    ELSE 'agendada'::activity_status
  END,
  next_steps.due_date,
  next_steps.due_time,
  next_steps.created_at,
  CASE
    WHEN next_steps.status = 'concluido'
      THEN COALESCE(next_steps.completed_at, next_steps.created_at)
    ELSE NULL
  END,
  CASE
    WHEN next_steps.status = 'cancelado'
      THEN COALESCE(next_steps.completed_at, next_steps.created_at)
    ELSE NULL
  END
FROM next_steps
JOIN opportunities ON opportunities.id = next_steps.opportunity_id;

DROP TABLE next_steps;
DROP TYPE next_step_status;

CREATE INDEX idx_act_owner ON activities(owner_id);
CREATE INDEX idx_act_status ON activities(status);
CREATE INDEX idx_act_scheduled_due ON activities(status, scheduled_date);

ALTER TABLE activities
  ADD CONSTRAINT activities_valid_lifecycle CHECK (
    (
      status = 'agendada'
      AND scheduled_date IS NOT NULL
      AND completed_at IS NULL
      AND cancelled_at IS NULL
    )
    OR (
      status = 'concluida'
      AND completed_at IS NOT NULL
      AND cancelled_at IS NULL
    )
    OR (
      status = 'cancelada'
      AND completed_at IS NULL
      AND cancelled_at IS NOT NULL
    )
  ),
  ADD CONSTRAINT activities_scheduled_description CHECK (
    status <> 'agendada'
    OR nullif(btrim(description), '') IS NOT NULL
  );

COMMIT;
