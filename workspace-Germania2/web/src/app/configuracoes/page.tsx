"use client";

import {
  Activity,
  Cloud,
  Database,
  Mail,
  MessageCircle,
  PlugZap,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";

type SettingsTab = "general" | "users" | "commercial" | "activities" | "integrations" | "data";

const tabs: Array<{ id: SettingsTab; label: string; icon: typeof Settings2 }> = [
  { id: "general", label: "Geral", icon: Settings2 },
  { id: "users", label: "Usuários e acessos", icon: Users },
  { id: "commercial", label: "Comercial", icon: SlidersHorizontal },
  { id: "activities", label: "Atividades e alertas", icon: Activity },
  { id: "integrations", label: "Integrações", icon: PlugZap },
  { id: "data", label: "Dados", icon: Database },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("integrations");

  return (
    <div className="scg-page">
      <PageHeader
        title="Configurações"
        description="Parâmetros do sistema, acessos e integrações — separados do Dashboard."
        actions={<span className="scg-pill scg-pill-blue">Ambiente de teste</span>}
      />

      <div className="scg-settings-layout">
        <aside className="scg-card scg-settings-menu">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`scg-settings-item${tab === item.id ? " is-active" : ""}`}>
                <Icon size={16} /> {item.label}
              </button>
            );
          })}
        </aside>

        <section className="scg-stack">
          {tab === "integrations" ? <Integrations /> : null}
          {tab === "general" ? (
            <SettingsSection title="Configurações gerais" description="Identidade e preferências básicas do SCG.">
              <div className="scg-form-grid">
                <label className="scg-label">Nome do ambiente<input className="scg-input" defaultValue="SCG · Apresentação da Diretoria" /></label>
                <label className="scg-label">Fuso horário<select className="scg-select" defaultValue="America/Sao_Paulo"><option>America/Sao_Paulo</option></select></label>
                <label className="scg-label">Idioma<select className="scg-select" defaultValue="pt-BR"><option>pt-BR</option></select></label>
                <label className="scg-label">Moeda<select className="scg-select" defaultValue="BRL"><option>BRL · Real brasileiro</option></select></label>
              </div>
            </SettingsSection>
          ) : null}
          {tab === "users" ? (
            <SettingsSection title="Usuários e acessos" description="Perfis previstos para a evolução do controle de acesso.">
              <div className="scg-role-grid">
                {["Consultor Comercial", "Gestor Comercial", "Administrativo / Backoffice", "Administrador do Sistema"].map((role) => (
                  <div className="scg-role-card" key={role}><ShieldCheck size={18} /><strong>{role}</strong><span>Permissões detalhadas serão delimitadas em uma etapa futura.</span></div>
                ))}
              </div>
            </SettingsSection>
          ) : null}
          {tab === "commercial" ? (
            <SettingsSection title="Parâmetros comerciais" description="Configuração futura de pipelines, estágios, produtos, origens, canais e campanhas.">
              <div className="scg-chip-list">{["Pipelines", "Estágios", "Produtos", "Origens", "Canais", "Campanhas", "Motivos de perda"].map((item) => <span key={item} className="scg-pill">{item}</span>)}</div>
              <p className="scg-context-note">Esses cadastros serão administráveis sem alterar o domínio principal.</p>
            </SettingsSection>
          ) : null}
          {tab === "activities" ? (
            <SettingsSection title="Atividades e alertas" description="A Activity é a única entidade de planejamento e histórico.">
              <div className="scg-form-grid">
                <label className="scg-label">Alerta padrão<select className="scg-select" defaultValue="30"><option value="15">15 minutos antes</option><option value="30">30 minutos antes</option><option value="60">1 hora antes</option></select></label>
                <label className="scg-label">Horário comercial<select className="scg-select" defaultValue="8-18"><option value="8-18">08:00 às 18:00</option></select></label>
              </div>
              <div className="scg-highlight"><strong>Próxima evolução</strong><p>Alertas em pop-up no CRM, sem criar uma entidade separada de “Próximo Passo”.</p></div>
            </SettingsSection>
          ) : null}
          {tab === "data" ? (
            <SettingsSection title="Dados e ambiente" description="Controles para distinguir demonstração e produção.">
              <div className="scg-integration-row"><span className="scg-integration-icon"><Cloud size={18} /></span><span className="scg-integration-copy"><strong>Supabase Cloud</strong><small>Base de teste preparada para a demonstração.</small></span><span className="scg-pill">Conectado · teste</span></div>
              <div className="scg-highlight"><strong>Proteção da versão final</strong><p>O ambiente de apresentação não deve ser confundido com produção. Migração e limpeza de dados serão tratadas antes do lançamento final.</p></div>
            </SettingsSection>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function SettingsSection({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="scg-card scg-card-section">
      <div className="scg-section-heading"><div><h2>{title}</h2><p>{description}</p></div></div>
      {children}
      <div className="scg-actions" style={{ justifyContent: "flex-end", marginTop: 18 }}>
        <button type="button" className="scg-button scg-button-primary">Salvar alterações</button>
      </div>
    </section>
  );
}

function Integrations() {
  const items = [
    { icon: Database, name: "CORP / Agger", description: "Fonte oficial de propostas, apólices, endossos, seguradoras e financeiro.", status: "Aguardando API", kind: "amber" },
    { icon: MessageCircle, name: "WhatsApp", description: "Conversas, respostas e criação assistida de Pessoas, Leads e Oportunidades.", status: "Em validação", kind: "blue" },
    { icon: Mail, name: "Central de e-mails", description: "Planejada para a futura operação comercial B2B.", status: "Planejada", kind: "blue" },
    { icon: Cloud, name: "Supabase Cloud", description: "Infraestrutura de dados do ambiente de teste.", status: "Conectado · teste", kind: "green" },
  ] as const;

  return (
    <SettingsSection title="Integrações" description="Conectores externos ficam em Configurações, sem ocupar o Dashboard.">
      <div className="scg-integration-list">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div className="scg-integration-row" key={item.name}>
              <span className="scg-integration-icon"><Icon size={18} /></span>
              <span className="scg-integration-copy"><strong>{item.name}</strong><small>{item.description}</small></span>
              <span className={`scg-pill${item.kind === "amber" ? " scg-pill-amber" : item.kind === "blue" ? " scg-pill-blue" : ""}`}>{item.status}</span>
              <button type="button" className="scg-button">Configurar</button>
            </div>
          );
        })}
      </div>
      <div className="scg-highlight"><strong>Separação SCG × ERP</strong><p>O SCG permanece responsável pelo domínio comercial. O CORP continuará sendo a fonte de verdade dos dados operacionais do seguro.</p></div>
    </SettingsSection>
  );
}
