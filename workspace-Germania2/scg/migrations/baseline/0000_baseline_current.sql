CREATE TYPE "public"."activity_status" AS ENUM('agendada', 'concluida', 'cancelada');--> statement-breakpoint
CREATE TYPE "public"."activity_type" AS ENUM('tarefa', 'ligacao', 'whatsapp', 'email', 'reuniao', 'visita', 'mensagem', 'anotacao');--> statement-breakpoint
CREATE TYPE "public"."contact_source" AS ENUM('google', 'instagram', 'facebook', 'indicacao', 'base_clientes', 'evento', 'prospeccao_ativa', 'outro');--> statement-breakpoint
CREATE TYPE "public"."cross_sell_status" AS ENUM('sugerida', 'convertida', 'descartada');--> statement-breakpoint
CREATE TYPE "public"."cs_stage_status" AS ENUM('pendente', 'concluido', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."cs_stage_type" AS ENUM('boas_vindas', 'confirmacao_apolice', 'primeiro_contato', 'pesquisa_satisfacao', 'acompanhamento', 'renovacao_futura');--> statement-breakpoint
CREATE TYPE "public"."entry_channel" AS ENUM('whatsapp', 'formulario_site', 'telefone', 'email', 'direct_instagram', 'presencial', 'importacao', 'outro');--> statement-breakpoint
CREATE TYPE "public"."lead_discard_reason" AS ENUM('sem_interesse', 'fora_do_perfil', 'contato_invalido', 'duplicado', 'nao_respondeu', 'outro');--> statement-breakpoint
CREATE TYPE "public"."lead_status" AS ENUM('novo', 'em_qualificacao', 'convertido', 'descartado', 'arquivado');--> statement-breakpoint
CREATE TYPE "public"."opportunity_close_outcome" AS ENUM('renovou_outra_corretora', 'renovou_direto_banco_seguradora', 'contratou_protecao_veicular', 'nao_renovou_seguro', 'nao_foi_possivel_concluir', 'cancelamento_erro_duplicidade');--> statement-breakpoint
CREATE TYPE "public"."opportunity_loss_reason" AS ENUM('preco', 'cobertura', 'condicao_pagamento', 'relacionamento_outra_empresa', 'nao_respondeu', 'desistiu', 'vendeu_ou_nao_possui_bem', 'risco_recusado', 'documentacao_incompleta', 'outro');--> statement-breakpoint
CREATE TYPE "public"."opportunity_status" AS ENUM('aberta', 'ganha', 'perdida', 'cancelada');--> statement-breakpoint
CREATE TYPE "public"."opportunity_type" AS ENUM('novo_negocio', 'renovacao', 'recuperacao', 'cross_sell', 'demanda_direta');--> statement-breakpoint
CREATE TYPE "public"."person_status" AS ENUM('ativa', 'inativa');--> statement-breakpoint
CREATE TYPE "public"."person_type" AS ENUM('PF', 'PJ');--> statement-breakpoint
CREATE TYPE "public"."product_source" AS ENUM('manual', 'erp');--> statement-breakpoint
CREATE TYPE "public"."product_status" AS ENUM('ativa', 'vencida', 'cancelada', 'em_cotacao');--> statement-breakpoint
CREATE TYPE "public"."scheduled_commercial_return_status" AS ENUM('pendente', 'processado', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."stage_kind" AS ENUM('open', 'won', 'lost');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('consultor', 'gestor', 'admin');--> statement-breakpoint
CREATE TABLE "activities" (
	"id" serial PRIMARY KEY NOT NULL,
	"person_id" integer NOT NULL,
	"lead_id" integer,
	"opportunity_id" integer,
	"owner_id" integer,
	"type" "activity_type" NOT NULL,
	"description" text,
	"objective" text,
	"status" "activity_status" DEFAULT 'concluida' NOT NULL,
	"scheduled_date" date,
	"scheduled_time" time,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	CONSTRAINT "activities_single_process" CHECK (NOT ("activities"."lead_id" IS NOT NULL AND "activities"."opportunity_id" IS NOT NULL)),
	CONSTRAINT "activities_valid_lifecycle" CHECK ((
        ("activities"."status" = 'agendada' AND "activities"."scheduled_date" IS NOT NULL AND "activities"."completed_at" IS NULL AND "activities"."cancelled_at" IS NULL)
        OR
        ("activities"."status" = 'concluida' AND "activities"."completed_at" IS NOT NULL AND "activities"."cancelled_at" IS NULL)
        OR
        ("activities"."status" = 'cancelada' AND "activities"."completed_at" IS NULL AND "activities"."cancelled_at" IS NOT NULL)
      )),
	CONSTRAINT "activities_scheduled_description" CHECK ("activities"."status" <> 'agendada' OR nullif(btrim("activities"."description"), '') IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "cross_sell_suggestions" (
	"id" serial PRIMARY KEY NOT NULL,
	"person_id" integer NOT NULL,
	"product_type_id" integer NOT NULL,
	"reason" text,
	"status" "cross_sell_status" DEFAULT 'sugerida' NOT NULL,
	"opportunity_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_success_stages" (
	"id" serial PRIMARY KEY NOT NULL,
	"person_id" integer NOT NULL,
	"opportunity_id" integer NOT NULL,
	"owner_id" integer,
	"stage" "cs_stage_type" NOT NULL,
	"status" "cs_stage_status" DEFAULT 'pendente' NOT NULL,
	"due_date" date,
	"completed_at" timestamp with time zone,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"person_id" integer NOT NULL,
	"name" text NOT NULL,
	"mime_type" text,
	"storage_key" text,
	"size_bytes" integer,
	"notes" text,
	"uploaded_by" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "erp_sync_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"entity" text NOT NULL,
	"external_id" text,
	"person_id" integer,
	"direction" text DEFAULT 'inbound' NOT NULL,
	"status" text NOT NULL,
	"message" text,
	"payload" jsonb,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" serial PRIMARY KEY NOT NULL,
	"person_id" integer NOT NULL,
	"product_type_id" integer,
	"source" "contact_source" NOT NULL,
	"channel" "entry_channel" NOT NULL,
	"campaign" text,
	"referred_by_person_id" integer,
	"source_detail" text,
	"captured_by_id" integer NOT NULL,
	"owner_id" integer,
	"status" "lead_status" DEFAULT 'novo' NOT NULL,
	"opportunity_id" integer,
	"discard_reason" "lead_discard_reason",
	"discard_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"qualification_started_at" timestamp with time zone,
	"qualified_at" timestamp with time zone,
	"converted_at" timestamp with time zone,
	"discarded_at" timestamp with time zone,
	"archived_at" timestamp with time zone,
	CONSTRAINT "leads_no_self_referral" CHECK ("leads"."referred_by_person_id" IS NULL OR "leads"."referred_by_person_id" <> "leads"."person_id"),
	CONSTRAINT "leads_indication_identified" CHECK ("leads"."source" <> 'indicacao' OR "leads"."referred_by_person_id" IS NOT NULL OR nullif(btrim("leads"."source_detail"), '') IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "opportunities" (
	"id" serial PRIMARY KEY NOT NULL,
	"person_id" integer NOT NULL,
	"lead_id" integer,
	"person_product_id" integer,
	"cross_sell_suggestion_id" integer,
	"product_type_id" integer NOT NULL,
	"pipeline_id" integer NOT NULL,
	"stage_id" integer NOT NULL,
	"owner_id" integer NOT NULL,
	"created_by_id" integer,
	"type" "opportunity_type" NOT NULL,
	"estimated_value" numeric(12, 2),
	"probability" integer DEFAULT 50 NOT NULL,
	"source" "contact_source" NOT NULL,
	"channel" "entry_channel" NOT NULL,
	"campaign" text,
	"referred_by_person_id" integer,
	"source_detail" text,
	"renewal_key" text,
	"recovery_key" text,
	"status" "opportunity_status" DEFAULT 'aberta' NOT NULL,
	"close_outcome" "opportunity_close_outcome",
	"loss_reason" "opportunity_loss_reason",
	"close_notes" text,
	"next_expiration_date" date,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_movement_at" timestamp with time zone DEFAULT now() NOT NULL,
	"closed_at" timestamp with time zone,
	CONSTRAINT "opportunities_origin_consistency" CHECK (("opportunities"."lead_id" IS NULL OR "opportunities"."type" = 'novo_negocio')
        AND ("opportunities"."type" <> 'renovacao' OR ("opportunities"."person_product_id" IS NOT NULL AND "opportunities"."renewal_key" IS NOT NULL))
        AND ("opportunities"."type" = 'renovacao' OR ("opportunities"."person_product_id" IS NULL AND "opportunities"."renewal_key" IS NULL))
        AND ("opportunities"."type" <> 'recuperacao' OR "opportunities"."recovery_key" IS NOT NULL)
        AND ("opportunities"."type" = 'recuperacao' OR "opportunities"."recovery_key" IS NULL)),
	CONSTRAINT "opportunities_no_self_referral" CHECK ("opportunities"."referred_by_person_id" IS NULL OR "opportunities"."referred_by_person_id" <> "opportunities"."person_id"),
	CONSTRAINT "opportunities_close_details_consistency" CHECK ((
          "opportunities"."status" = 'perdida'
          AND "opportunities"."close_outcome" IS NOT NULL
          AND "opportunities"."loss_reason" IS NOT NULL
          AND nullif(btrim("opportunities"."close_notes"), '') IS NOT NULL
        ) OR (
          "opportunities"."status" = 'cancelada'
          AND "opportunities"."close_outcome" = 'cancelamento_erro_duplicidade'
          AND "opportunities"."loss_reason" IS NULL
          AND nullif(btrim("opportunities"."close_notes"), '') IS NOT NULL
        ) OR "opportunities"."status" IN ('aberta', 'ganha')),
	CONSTRAINT "opportunities_external_expiration_required" CHECK ("opportunities"."close_outcome" NOT IN (
          'renovou_outra_corretora',
          'renovou_direto_banco_seguradora',
          'contratou_protecao_veicular'
        ) OR "opportunities"."next_expiration_date" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "people" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" "person_type" DEFAULT 'PF' NOT NULL,
	"phone" text,
	"whatsapp" text,
	"email" text,
	"document" text,
	"status" "person_status" DEFAULT 'ativa' NOT NULL,
	"relationship_owner_id" integer,
	"notes" text,
	"erp_customer_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "person_products" (
	"id" serial PRIMARY KEY NOT NULL,
	"person_id" integer NOT NULL,
	"product_type_id" integer NOT NULL,
	"policy_number" text,
	"insurer" text,
	"status" "product_status" DEFAULT 'ativa' NOT NULL,
	"start_date" date,
	"renewal_date" date,
	"premium_value" numeric(12, 2),
	"erp_policy_id" text,
	"source" "product_source" DEFAULT 'manual' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pipeline_stages" (
	"id" serial PRIMARY KEY NOT NULL,
	"pipeline_id" integer NOT NULL,
	"name" text NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"kind" "stage_kind" DEFAULT 'open' NOT NULL,
	"color" text DEFAULT '#64748b' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pipelines" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_types" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"icon" text DEFAULT 'shield' NOT NULL,
	"cross_sell_rules" jsonb DEFAULT '[]'::jsonb,
	CONSTRAINT "product_types_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "scheduled_commercial_returns" (
	"id" serial PRIMARY KEY NOT NULL,
	"person_id" integer NOT NULL,
	"source_opportunity_id" integer NOT NULL,
	"created_opportunity_id" integer,
	"product_type_id" integer NOT NULL,
	"owner_id" integer NOT NULL,
	"close_outcome" "opportunity_close_outcome" NOT NULL,
	"next_expiration_date" date NOT NULL,
	"scheduled_for" date NOT NULL,
	"notes" text NOT NULL,
	"status" "scheduled_commercial_return_status" DEFAULT 'pendente' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	CONSTRAINT "scheduled_return_external_outcome" CHECK ("scheduled_commercial_returns"."close_outcome" IN (
        'renovou_outra_corretora',
        'renovou_direto_banco_seguradora',
        'contratou_protecao_veicular'
      )),
	CONSTRAINT "scheduled_return_45_days_before" CHECK ("scheduled_commercial_returns"."scheduled_for" = "scheduled_commercial_returns"."next_expiration_date" - 45),
	CONSTRAINT "scheduled_return_notes_required" CHECK (nullif(btrim("scheduled_commercial_returns"."notes"), '') IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "timeline_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"person_id" integer NOT NULL,
	"lead_id" integer,
	"opportunity_id" integer,
	"actor_id" integer,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text,
	"role" "user_role" DEFAULT 'consultor' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_opportunity_id_opportunities_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cross_sell_suggestions" ADD CONSTRAINT "cross_sell_suggestions_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cross_sell_suggestions" ADD CONSTRAINT "cross_sell_suggestions_product_type_id_product_types_id_fk" FOREIGN KEY ("product_type_id") REFERENCES "public"."product_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cross_sell_suggestions" ADD CONSTRAINT "cross_sell_suggestions_opportunity_id_opportunities_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_success_stages" ADD CONSTRAINT "customer_success_stages_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_success_stages" ADD CONSTRAINT "customer_success_stages_opportunity_id_opportunities_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_success_stages" ADD CONSTRAINT "customer_success_stages_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "erp_sync_log" ADD CONSTRAINT "erp_sync_log_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_product_type_id_product_types_id_fk" FOREIGN KEY ("product_type_id") REFERENCES "public"."product_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_referred_by_person_id_people_id_fk" FOREIGN KEY ("referred_by_person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_captured_by_id_users_id_fk" FOREIGN KEY ("captured_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_person_product_id_person_products_id_fk" FOREIGN KEY ("person_product_id") REFERENCES "public"."person_products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_product_type_id_product_types_id_fk" FOREIGN KEY ("product_type_id") REFERENCES "public"."product_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_pipeline_id_pipelines_id_fk" FOREIGN KEY ("pipeline_id") REFERENCES "public"."pipelines"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_stage_id_pipeline_stages_id_fk" FOREIGN KEY ("stage_id") REFERENCES "public"."pipeline_stages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_referred_by_person_id_people_id_fk" FOREIGN KEY ("referred_by_person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "people" ADD CONSTRAINT "people_relationship_owner_id_users_id_fk" FOREIGN KEY ("relationship_owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "person_products" ADD CONSTRAINT "person_products_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "person_products" ADD CONSTRAINT "person_products_product_type_id_product_types_id_fk" FOREIGN KEY ("product_type_id") REFERENCES "public"."product_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pipeline_stages" ADD CONSTRAINT "pipeline_stages_pipeline_id_pipelines_id_fk" FOREIGN KEY ("pipeline_id") REFERENCES "public"."pipelines"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_commercial_returns" ADD CONSTRAINT "scheduled_commercial_returns_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_commercial_returns" ADD CONSTRAINT "scheduled_commercial_returns_source_opportunity_id_opportunities_id_fk" FOREIGN KEY ("source_opportunity_id") REFERENCES "public"."opportunities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_commercial_returns" ADD CONSTRAINT "scheduled_commercial_returns_created_opportunity_id_opportunities_id_fk" FOREIGN KEY ("created_opportunity_id") REFERENCES "public"."opportunities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_commercial_returns" ADD CONSTRAINT "scheduled_commercial_returns_product_type_id_product_types_id_fk" FOREIGN KEY ("product_type_id") REFERENCES "public"."product_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_commercial_returns" ADD CONSTRAINT "scheduled_commercial_returns_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_opportunity_id_opportunities_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_act_person" ON "activities" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "idx_act_lead" ON "activities" USING btree ("lead_id");--> statement-breakpoint
CREATE INDEX "idx_act_opportunity" ON "activities" USING btree ("opportunity_id");--> statement-breakpoint
CREATE INDEX "idx_act_owner" ON "activities" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "idx_act_status" ON "activities" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_act_scheduled_due" ON "activities" USING btree ("status","scheduled_date");--> statement-breakpoint
CREATE INDEX "idx_cs_person" ON "cross_sell_suggestions" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "idx_cs_status" ON "cross_sell_suggestions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_css_person" ON "customer_success_stages" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "idx_css_opportunity" ON "customer_success_stages" USING btree ("opportunity_id");--> statement-breakpoint
CREATE INDEX "idx_css_status" ON "customer_success_stages" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_css_due" ON "customer_success_stages" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "idx_leads_person" ON "leads" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "idx_leads_owner_status" ON "leads" USING btree ("owner_id","status");--> statement-breakpoint
CREATE INDEX "idx_leads_source_channel" ON "leads" USING btree ("source","channel");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_leads_opportunity_unique" ON "leads" USING btree ("opportunity_id");--> statement-breakpoint
CREATE INDEX "idx_opp_person" ON "opportunities" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "idx_opp_status" ON "opportunities" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_opp_stage" ON "opportunities" USING btree ("stage_id");--> statement-breakpoint
CREATE INDEX "idx_opp_pipeline" ON "opportunities" USING btree ("pipeline_id");--> statement-breakpoint
CREATE INDEX "idx_opp_owner" ON "opportunities" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "idx_opp_last_movement" ON "opportunities" USING btree ("last_movement_at");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_opp_lead_unique" ON "opportunities" USING btree ("lead_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_opp_renewal_key_unique" ON "opportunities" USING btree ("renewal_key");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_opp_recovery_key_unique" ON "opportunities" USING btree ("recovery_key");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_opp_cross_sell_unique" ON "opportunities" USING btree ("cross_sell_suggestion_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_people_document_unique" ON "people" USING btree ("document");--> statement-breakpoint
CREATE INDEX "idx_people_relationship_owner" ON "people" USING btree ("relationship_owner_id");--> statement-breakpoint
CREATE INDEX "idx_people_status" ON "people" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_people_name" ON "people" USING btree ("name");--> statement-breakpoint
CREATE INDEX "idx_pp_person" ON "person_products" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "idx_pp_renewal" ON "person_products" USING btree ("renewal_date");--> statement-breakpoint
CREATE INDEX "idx_pp_status" ON "person_products" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_stage_pipeline_order" ON "pipeline_stages" USING btree ("pipeline_id","order");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_commercial_return_source_unique" ON "scheduled_commercial_returns" USING btree ("source_opportunity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_commercial_return_created_opportunity_unique" ON "scheduled_commercial_returns" USING btree ("created_opportunity_id");--> statement-breakpoint
CREATE INDEX "idx_commercial_return_due" ON "scheduled_commercial_returns" USING btree ("status","scheduled_for");--> statement-breakpoint
CREATE INDEX "idx_commercial_return_person" ON "scheduled_commercial_returns" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "idx_timeline_person_created" ON "timeline_events" USING btree ("person_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_timeline_lead" ON "timeline_events" USING btree ("lead_id");--> statement-breakpoint
CREATE INDEX "idx_timeline_opportunity" ON "timeline_events" USING btree ("opportunity_id");--> statement-breakpoint
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.cross_sell_suggestions ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.customer_success_stages ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.erp_sync_log ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.people ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.person_products ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.pipeline_stages ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.pipelines ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.product_types ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.scheduled_commercial_returns ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
