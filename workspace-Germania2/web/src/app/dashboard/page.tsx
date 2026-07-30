"use client";

import { BarChart3, Filter, Search, SlidersHorizontal, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { dashboardRecords } from "@/data/scg-data";

type DashboardTab = "overview" | "analysis";

function unique(key: keyof (typeof dashboardRecords)[number]) {
  return Array.from(new Set(dashboardRecords.map((item) => item[key]))).sort();
}

export default function DashboardPage() {
  const [tab, setTab] = useState<DashboardTab>("overview");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({
    month: "",
    type: "",
    source: "",
    channel: "",
    campaign: "",
    product: "",
    owner: "",
    status: "",
  });

  const filtered = useMemo(() => {
    const text = query.toLowerCase();
    return dashboardRecords.filter((record) => {
      const matchesText = !text || Object.values(record).join(" ").toLowerCase().includes(text);
      const matchesFilters = Object.entries(filters).every(
        ([key, value]) => !value || record[key as keyof typeof record] === value,
      );
      return matchesText && matchesFilters;
    });
  }, [filters, query]);

  const leadCount = filtered.filter((item) => item.type === "Lead").length;
  const opportunityCount = filtered.filter((item) => item.type === "Oportunidade").length;
  const convertedCount = filtered.filter((item) => item.type === "Lead" && item.status === "Convertido").length;
  const wonCount = filtered.filter((item) => item.type === "Oportunidade" && item.status === "Ganho").length;
  const leadConversion = leadCount ? Math.round((convertedCount / leadCount) * 100) : 0;
  const opportunityConversion = opportunityCount ? Math.round((wonCount / opportunityCount) * 100) : 0;

  function setFilter(key: keyof typeof filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setFilters({ month: "", type: "", source: "", channel: "", campaign: "", product: "", owner: "", status: "" });
    setQuery("");
  }

  return (
    <div className="scg-page">
      <PageHeader
        title="Dashboard"
        description="Indicadores de aquisição e vendas, separados das configurações do sistema."
        actions={<span className="scg-pill">Dados da versão de apresentação</span>}
      />

      <div className="scg-toolbar">
        <div className="scg-tabs">
          <button type="button" onClick={() => setTab("overview")} className={`scg-button${tab === "overview" ? " is-selected" : ""}`}>
            <BarChart3 size={14} /> Visão geral
          </button>
          <button type="button" onClick={() => setTab("analysis")} className={`scg-button${tab === "analysis" ? " is-selected" : ""}`}>
            <SlidersHorizontal size={14} /> Análises
          </button>
        </div>
      </div>

      {tab === "overview" ? (
        <>
          <section className="scg-stat-grid scg-stat-grid-four">
            <div className="scg-card scg-stat">
              <span className="scg-stat-label">Leads captados</span>
              <strong className="scg-stat-value">{leadCount}</strong>
              <p className="scg-stat-context">{convertedCount} convertidos em oportunidade</p>
            </div>
            <div className="scg-card scg-stat">
              <span className="scg-stat-label">Conversão de Leads</span>
              <strong className="scg-stat-value">{leadConversion}%</strong>
              <p className="scg-stat-context">Aquisição → Oportunidade</p>
            </div>
            <div className="scg-card scg-stat">
              <span className="scg-stat-label">Oportunidades</span>
              <strong className="scg-stat-value">{opportunityCount}</strong>
              <p className="scg-stat-context">{wonCount} negócios ganhos</p>
            </div>
            <div className="scg-card scg-stat">
              <span className="scg-stat-label">Conversão de Oportunidades</span>
              <strong className="scg-stat-value">{opportunityConversion}%</strong>
              <p className="scg-stat-context">Oportunidade → Venda</p>
            </div>
          </section>

          <div className="scg-two-column">
            <section className="scg-card scg-card-section">
              <div className="scg-section-heading"><div><h2>Leads por origem</h2><p>Qualidade e volume dos principais canais de aquisição.</p></div><TrendingUp size={18} className="scg-muted" /></div>
              <div className="scg-bar-list">
                {unique("source").map((source) => {
                  const count = dashboardRecords.filter((item) => item.type === "Lead" && item.source === source).length;
                  const max = dashboardRecords.filter((item) => item.type === "Lead").length;
                  return (
                    <div className="scg-bar-row" key={source}>
                      <span>{source}</span>
                      <div className="scg-progress"><span style={{ width: `${(count / max) * 100}%` }} /></div>
                      <strong>{count}</strong>
                    </div>
                  );
                })}
              </div>
            </section>
            <section className="scg-card scg-card-section">
              <div className="scg-section-heading"><div><h2>Motivos e resultados</h2><p>Separação entre aquisição e venda.</p></div></div>
              <div className="scg-result-list">
                <div><span className="scg-dot is-green" /><span>Leads convertidos</span><strong>{convertedCount}</strong></div>
                <div><span className="scg-dot is-blue" /><span>Oportunidades ganhas</span><strong>{wonCount}</strong></div>
                <div><span className="scg-dot is-rose" /><span>Processos perdidos</span><strong>{dashboardRecords.filter((item) => item.status === "Perdido").length}</strong></div>
                <div><span className="scg-dot is-amber" /><span>Em andamento</span><strong>{dashboardRecords.filter((item) => item.status === "Em andamento").length}</strong></div>
              </div>
            </section>
          </div>
        </>
      ) : (
        <div className="scg-stack">
          <section className="scg-card scg-card-section">
            <div className="scg-section-heading">
              <div><h2>Pesquisa avançada</h2><p>Ex.: leads vindos do WhatsApp ou oportunidades criadas em abril.</p></div>
              <Filter size={18} className="scg-muted" />
            </div>
            <div className="scg-filter-grid">
              <label className="scg-search-box scg-filter-search">
                <Search size={15} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar pessoa, campanha ou ID" aria-label="Pesquisa livre" />
              </label>
              <label className="scg-label">Período
                <select className="scg-select" value={filters.month} onChange={(event) => setFilter("month", event.target.value)}>
                  <option value="">Todos</option>
                  <option value="2026-04">Abril de 2026</option>
                  <option value="2026-05">Maio de 2026</option>
                  <option value="2026-06">Junho de 2026</option>
                  <option value="2026-07">Julho de 2026</option>
                </select>
              </label>
              {([
                ["type", "Tipo", ["Lead", "Oportunidade"]],
                ["source", "Origem", unique("source")],
                ["channel", "Canal", unique("channel")],
                ["campaign", "Campanha", unique("campaign")],
                ["product", "Produto", unique("product")],
                ["owner", "Responsável", unique("owner")],
                ["status", "Status", unique("status")],
              ] as Array<[keyof typeof filters, string, readonly string[]]>).map(([key, label, values]) => (
                <label className="scg-label" key={key}>{label}
                  <select className="scg-select" value={filters[key]} onChange={(event) => setFilter(key, event.target.value)}>
                    <option value="">Todos</option>
                    {values.map((value) => <option key={value}>{value}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <div className="scg-actions" style={{ justifyContent: "space-between", marginTop: 14 }}>
              <span className="scg-pill">{filtered.length} resultados</span>
              <button type="button" className="scg-button" onClick={clearFilters}>Limpar filtros</button>
            </div>
          </section>

          <section className="scg-stat-grid scg-stat-grid-four">
            <div className="scg-card scg-stat"><span className="scg-stat-label">Leads</span><strong className="scg-stat-value">{leadCount}</strong></div>
            <div className="scg-card scg-stat"><span className="scg-stat-label">Oportunidades</span><strong className="scg-stat-value">{opportunityCount}</strong></div>
            <div className="scg-card scg-stat"><span className="scg-stat-label">Conversão de Leads</span><strong className="scg-stat-value">{leadConversion}%</strong></div>
            <div className="scg-card scg-stat"><span className="scg-stat-label">Conversão de OPs</span><strong className="scg-stat-value">{opportunityConversion}%</strong></div>
          </section>

          <section className="scg-card scg-table-wrap">
            <table className="scg-table">
              <thead>
                <tr><th>ID</th><th>Tipo</th><th>Pessoa</th><th>Data</th><th>Origem</th><th>Canal</th><th>Campanha</th><th>Produto</th><th>Status</th><th>Responsável</th></tr>
              </thead>
              <tbody>
                {filtered.map((record) => (
                  <tr key={record.id}>
                    <td><strong>{record.id}</strong></td><td>{record.type}</td><td>{record.person}</td><td>{record.date}</td>
                    <td>{record.source}</td><td>{record.channel}</td><td>{record.campaign}</td><td>{record.product}</td>
                    <td><span className="scg-pill">{record.status}</span></td><td>{record.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length ? <div className="scg-empty">Nenhum resultado para os filtros selecionados.</div> : null}
          </section>
        </div>
      )}
    </div>
  );
}
