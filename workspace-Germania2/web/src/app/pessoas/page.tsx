"use client";

import Link from "next/link";
import { Building2, Plus, Search, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { useScgStore } from "@/data/scg-store";

export default function PeoplePage() {
  const { activities, leads, opportunities, people } = useScgStore();
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const value = query.toLowerCase();
    return people.filter((person) =>
      [person.name, person.email, person.phone, person.owner, ...person.products]
        .join(" ")
        .toLowerCase()
        .includes(value),
    );
  }, [people, query]);

  return (
    <div className="scg-page">
      <PageHeader
        title="Pessoas"
        description="Cadastro permanente, perfil comercial e relacionamento ao longo do tempo."
        actions={<button type="button" className="scg-button scg-button-primary"><Plus size={15} /> Nova pessoa</button>}
      />

      <div className="scg-toolbar">
        <label className="scg-search-box scg-search-wide">
          <Search size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nome, telefone, e-mail, responsável ou produto"
            aria-label="Buscar pessoas"
          />
        </label>
        <span className="scg-pill">{filtered.length} pessoas encontradas</span>
      </div>

      <section className="scg-card scg-people-list">
        {filtered.map((person) => {
          const personLeads = leads.filter((lead) => lead.personId === person.id);
          const personOpportunities = opportunities.filter((opportunity) => opportunity.personId === person.id);
          const nextActivity = activities.find((activity) => activity.personId === person.id && activity.status === "Agendada");
          return (
            <Link key={person.id} href={`/pessoas/${person.id}`} className="scg-person-row">
              <span className="scg-avatar">{person.initials}</span>
              <span className="scg-person-main">
                <strong>{person.name}</strong>
                <small>{person.email} · {person.phone}</small>
              </span>
              <span className="scg-person-metric">
                <small>Relacionamento</small>
                <strong>{person.since}</strong>
              </span>
              <span className="scg-person-metric">
                <small>Processos</small>
                <strong>{personLeads.length} Lead · {personOpportunities.length} OP</strong>
              </span>
              <span className="scg-person-metric">
                <small>Próxima atividade</small>
                <strong>{nextActivity ? `${nextActivity.dateLabel}, ${nextActivity.time}` : "Sem atividade"}</strong>
              </span>
              <span className="scg-person-type">
                {person.type === "Pessoa jurídica" ? <Building2 size={14} /> : <UserRound size={14} />}
                {person.type}
              </span>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
