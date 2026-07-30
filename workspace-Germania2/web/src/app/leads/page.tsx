"use client";

import { Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";
import { Modal } from "@/components/modal";
import { PageHeader } from "@/components/page-header";
import type { LeadStatus } from "@/data/scg-data";
import { useScgStore } from "@/data/scg-store";

const stages: LeadStatus[] = ["Novo", "Contatado", "Em conversa", "Qualificado"];

export default function LeadsPage() {
  const router = useRouter();
  const { leads, people, createLead, moveLead } = useScgStore();
  const [search, setSearch] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [personId, setPersonId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [product, setProduct] = useState("Seguro Auto");
  const [source, setSource] = useState("Google");
  const [channel, setChannel] = useState("WhatsApp");
  const [campaign, setCampaign] = useState("");
  const [owner, setOwner] = useState("Mariana");
  const [error, setError] = useState("");

  const visible = useMemo(() => {
    const active = leads.filter((lead) => stages.includes(lead.status));
    const normalized = search.trim().toLocaleLowerCase("pt-BR");
    if (!normalized) return active;
    return active.filter((lead) =>
      [lead.personName, lead.product, lead.source, lead.channel, lead.campaign]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(normalized),
    );
  }, [leads, search]);

  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const id = createLead({
        personId: personId || undefined,
        name: personId ? undefined : name,
        email,
        phone,
        product,
        source,
        channel,
        campaign,
        owner,
      });
      setModalOpen(false);
      router.push(`/leads/${id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível criar o Lead.");
    }
  }

  return (
    <div className="scg-page">
      <PageHeader
        title="Central de Leads"
        description="Captação, qualificação e conversão em um funil limpo."
        actions={
          <button type="button" className="scg-button scg-button-primary" onClick={() => setModalOpen(true)}>
            <Plus size={14} /> Novo lead
          </button>
        }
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
            <section
              key={stage}
              className="scg-kanban-column"
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (dragId) moveLead(dragId, stage);
                setDragId(null);
              }}
            >
              <div className="scg-kanban-heading">
                <h2>{stage}</h2>
                <span className="scg-pill">{items.length}</span>
              </div>
              <div className="scg-kanban-list">
                {items.map((lead) => (
                  <button
                    type="button"
                    key={lead.id}
                    draggable
                    onDragStart={() => setDragId(lead.id)}
                    onClick={() => router.push(`/leads/${lead.id}`)}
                    className="scg-card scg-kanban-card"
                    style={{ width: "100%", textAlign: "left", cursor: "grab" }}
                  >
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
                  </button>
                ))}
                {items.length === 0 ? <div className="scg-empty">Arraste um Lead para esta etapa.</div> : null}
              </div>
            </section>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Novo Lead" description="Cadastre uma nova tentativa de aquisição e mantenha a Pessoa como cadastro permanente.">
        <form className="scg-stack" onSubmit={submit}>
          <label className="scg-label">
            Pessoa
            <select className="scg-select" value={personId} onChange={(event) => setPersonId(event.target.value)}>
              <option value="">Criar nova Pessoa</option>
              {people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
            </select>
          </label>
          {!personId ? (
            <div className="scg-form-grid">
              <label className="scg-label">Nome<input className="scg-input" required value={name} onChange={(event) => setName(event.target.value)} /></label>
              <label className="scg-label">E-mail<input className="scg-input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              <label className="scg-label">Telefone<input className="scg-input" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
            </div>
          ) : null}
          <div className="scg-form-grid">
            <label className="scg-label">Produto<input className="scg-input" required value={product} onChange={(event) => setProduct(event.target.value)} /></label>
            <label className="scg-label">Responsável<input className="scg-input" required value={owner} onChange={(event) => setOwner(event.target.value)} /></label>
            <label className="scg-label">Origem<input className="scg-input" required value={source} onChange={(event) => setSource(event.target.value)} /></label>
            <label className="scg-label">Canal<input className="scg-input" required value={channel} onChange={(event) => setChannel(event.target.value)} /></label>
            <label className="scg-label">Campanha<input className="scg-input" value={campaign} onChange={(event) => setCampaign(event.target.value)} placeholder="Opcional" /></label>
          </div>
          {error ? <p className="scg-error">{error}</p> : null}
          <div className="scg-form-actions">
            <button type="button" className="scg-button" onClick={() => setModalOpen(false)}>Cancelar</button>
            <button type="submit" className="scg-button scg-button-primary"><Plus size={14} /> Criar Lead</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
