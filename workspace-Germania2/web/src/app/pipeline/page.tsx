"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { opportunities, type OpportunityRecord, type OpportunityStage } from "@/data/scg-data";

const stages: OpportunityStage[] = ["Diagnóstico", "Cotação", "Proposta enviada", "Negociação"];

function currency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

export default function PipelinePage() {
  const router = useRouter();
  const [items, setItems] = useState<OpportunityRecord[]>(opportunities);
  const [dragId, setDragId] = useState<string | null>(null);
  const columns = useMemo(
    () => stages.map((stage) => ({ stage, items: items.filter((item) => item.stage === stage) })),
    [items],
  );

  function moveOpportunity(stage: OpportunityStage) {
    if (!dragId) return;
    setItems((current) => current.map((item) => item.id === dragId ? { ...item, stage } : item));
    setDragId(null);
  }

  return (
    <div className="scg-page">
      <PageHeader
        title="Pipeline"
        description="Oportunidades em andamento, organizadas por etapa comercial."
        actions={<button className="scg-button scg-button-primary"><Plus size={14} />Nova oportunidade</button>}
      />

      <div className="scg-kanban">
        {columns.map(({ stage, items: stageItems }) => (
          <section
            key={stage}
            className="scg-kanban-column"
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => moveOpportunity(stage)}
          >
            <div className="scg-kanban-heading">
              <h2>{stage}</h2>
              <span className="scg-pill">{stageItems.length}</span>
            </div>
            <div className="scg-kanban-list">
              {stageItems.map((opportunity) => (
                <button
                  type="button"
                  key={opportunity.id}
                  draggable
                  onDragStart={() => setDragId(opportunity.id)}
                  onClick={() => router.push(`/pipeline/${opportunity.id}`)}
                  className="scg-card scg-kanban-card"
                  style={{ width: "100%", textAlign: "left", cursor: "grab" }}
                >
                  <div className="scg-card-top">
                    <strong>{opportunity.personName}</strong>
                    <span className="scg-muted" style={{ fontSize: 10 }}>{opportunity.id}</span>
                  </div>
                  <div className="scg-card-detail">
                    <span>{opportunity.product}</span>
                    <span>{opportunity.creationSource}</span>
                  </div>
                  <div className="scg-card-bottom">
                    <strong style={{ fontSize: 12 }}>{currency(opportunity.value)}</strong>
                    <span className="scg-muted" style={{ fontSize: 11 }}>{opportunity.owner}</span>
                  </div>
                  {opportunity.activityId ? <span className="scg-pill scg-pill-blue">Atividade agendada</span> : <span className="scg-pill scg-pill-amber">Sem atividade futura</span>}
                </button>
              ))}
              {stageItems.length === 0 ? <div className="scg-empty">Arraste uma oportunidade para esta etapa.</div> : null}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
