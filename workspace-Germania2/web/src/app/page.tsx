"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CircleCheck,
  Inbox,
  Phone,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useScgStore } from "@/data/scg-store";

export default function MyDayPage() {
  const { activities, leads, opportunities } = useScgStore();
  const overdue = activities.filter((activity) => activity.alert === "Atrasada");
  const scheduled = activities.filter(
    (activity) => activity.status === "Agendada" && activity.dateLabel === "Hoje",
  );
  const newLeads = leads.filter((lead) => lead.status === "Novo");

  return (
    <div className="scg-page">
      <PageHeader
        title="Meu Dia"
        description="O que precisa da sua atenção hoje, em ordem de prioridade."
        actions={
          <span className="scg-pill">
            <CircleCheck size={13} /> 30 de julho de 2026
          </span>
        }
      />

      <section className="scg-stat-grid">
        <div className="scg-card scg-stat">
          <span className="scg-stat-label">Atividades de hoje</span>
          <strong className="scg-stat-value">{scheduled.length}</strong>
          <p className="scg-stat-context">{overdue.length} precisa de atenção imediata</p>
        </div>
        <div className="scg-card scg-stat">
          <span className="scg-stat-label">Novos leads</span>
          <strong className="scg-stat-value">{newLeads.length}</strong>
          <p className="scg-stat-context">Ainda sem primeiro atendimento</p>
        </div>
        <div className="scg-card scg-stat">
          <span className="scg-stat-label">Oportunidades abertas</span>
          <strong className="scg-stat-value">{opportunities.length}</strong>
          <p className="scg-stat-context">R$ 59.650 em valor estimado</p>
        </div>
      </section>

      <div className="scg-two-column">
        <div className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading">
              <div>
                <h2>Prioridades</h2>
                <p>Comece pelo que está atrasado ou vence nas próximas horas.</p>
              </div>
              <AlertTriangle size={18} className="scg-muted" />
            </div>
            <div className="scg-priority-list">
              {scheduled.map((activity) => (
                <Link key={activity.id} href={`/agenda/${activity.id}`} className="scg-priority-row">
                  <span className="scg-icon-box"><Phone size={16} /></span>
                  <span className="scg-priority-copy">
                    <strong>{activity.title}</strong>
                    <span>{activity.opportunityId ?? activity.leadId} · {activity.objective}</span>
                  </span>
                  <span className={activity.alert === "Atrasada" ? "scg-pill scg-pill-rose" : "scg-pill"}>
                    {activity.time}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="scg-card scg-card-section">
            <div className="scg-section-heading">
              <div>
                <h2>Novos leads</h2>
                <p>Contatos que ainda precisam de primeiro atendimento.</p>
              </div>
              <Link href="/leads" className="scg-button scg-button-ghost">Abrir central <ArrowRight size={14} /></Link>
            </div>
            <div className="scg-priority-list">
              {newLeads.slice(0, 3).map((lead) => (
                <Link key={lead.id} href={`/leads/${lead.id}`} className="scg-priority-row">
                  <span className="scg-icon-box"><Inbox size={16} /></span>
                  <span className="scg-priority-copy">
                    <strong>{lead.personName}</strong>
                    <span>{lead.product} · {lead.source} via {lead.channel}</span>
                  </span>
                  <span className="scg-pill scg-pill-blue">{lead.status}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading">
              <div><h2>Ritmo do dia</h2><p>4 de 7 atividades concluídas.</p></div>
              <TrendingUp size={18} className="scg-muted" />
            </div>
            <div className="scg-progress"><span style={{ width: "57%" }} /></div>
          </section>
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading">
              <div><h2>Próximas horas</h2><p>Agenda resumida do período.</p></div>
              <CalendarClock size={18} className="scg-muted" />
            </div>
            <div className="scg-priority-list">
              {scheduled.slice(1).map((activity) => (
                <Link key={activity.id} href={`/agenda/${activity.id}`} className="scg-priority-row">
                  <span className="scg-priority-copy">
                    <strong>{activity.time} · {activity.title}</strong>
                    <span>{activity.owner}</span>
                  </span>
                  <ArrowRight size={14} className="scg-muted" />
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
