"use client";

import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { leads, type LeadStatus } from "@/data/scg-data";

const stages: LeadStatus[] = ["Novo", "Contatado", "Em conversa", "Qualificado"];

export default function LeadsPage() {
  const [search, setSearch] = useState("");
  const visible = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase("pt-BR");
    if (!normalized) return leads;
    return leads.filter((lead) =>
      [lead.personName, lead.product, lead.source, lead.channel, lead.campaign]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(normalized),
    );
  }, [search]);

  return (
    <div className="scg-page">
      <PageHeader
        title="Central de Leads"
        description="Captação, qualificação e conversão em um funil limpo."
        actions={<button className="scg-button scg-button-primary"><Plus size={14} />Novo lead</button>}
      />

      <div className="scg-toolbar">
        <label className="scg-label" style={{ width: "min(100%, 430px)" }}>
          Buscar no funil
          <span style={{ position: "relative" }}>
            <Search size={15} style={{ position: "absolute", left: 12, top: 13, color: "var(--muted)" }} />
            <input className="scg-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pessoa, produto, origem ou campanha" style={{ paddingLeft: 36 }} />
          </span>
        </label>
        <span className="scg-muted" style={{ fontSize: 12 }}>{visible.length} leads no funil</span>
      </div>

      <div className="scg-kanban">
        {stages.map((stage) => {
          const items = visible.filter((lead) => lead.status === stage);
          return (
            <section key={stage} className="scg-kanban-column">
              <div className="scg-kanban-heading">
                <h2>{stage}</h2>
                <span className="scg-pill">{items.length}</span>
              </div>
              <div className="scg-kanban-list">
                {items.map((lead) => (
                  <Link key={lead.id} href={`/leads/${lead.id}`} className="scg-card scg-kanban-card">
                    <div className="scg-card-top">
                      <strong>{lead.personName}</strong>
                      <span className="scg-muted" style={{ fontSize: 10 }}>{lead.id}</span>
                    </div>
                    <div className="scg-card-detail">
                      <span>{lead.product}</span>
                      <span>{lead.source} via {lead.channel}</span>
                      <span>{lead.campaign}</span>
                    </div>
                    <div className="scg-card-bottom">
                      <span className="scg-pill scg-pill-blue">{lead.lastContact}</span>
                      <span className="scg-muted" style={{ fontSize: 11 }}>{lead.owner}</span>
                    </div>
                  </Link>
                ))}
                {items.length === 0 ? <div className="scg-empty">Nenhum lead nesta etapa.</div> : null}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
