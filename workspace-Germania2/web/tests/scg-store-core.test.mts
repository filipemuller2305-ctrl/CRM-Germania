import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scgReducer, type ScgState } from "../src/data/scg-store-core.ts";

function state(): ScgState {
  return {
    version: 1,
    people: [{
      id: "pessoa-1",
      initials: "PS",
      name: "Pessoa de Teste",
      email: "teste@example.com",
      phone: "11999999999",
      type: "Pessoa física",
      owner: "Mariana",
      since: "Hoje",
      preferredContact: "WhatsApp",
      important: "",
      products: [],
      profile: [],
    }],
    leads: [{
      id: "LG-001",
      personId: "pessoa-1",
      personName: "Pessoa de Teste",
      product: "Seguro Auto",
      status: "Novo",
      source: "Google",
      channel: "WhatsApp",
      campaign: "Teste",
      owner: "Mariana",
      createdAt: "Agora",
      lastContact: "sem contato",
      notes: [],
    }],
    opportunities: [{
      id: "OP-001",
      personId: "pessoa-1",
      personName: "Pessoa de Teste",
      product: "Seguro Auto",
      stage: "Diagnóstico",
      owner: "Mariana",
      value: 1000,
      createdAt: "Hoje",
      creationSource: "Criação manual",
      activityId: "AT-001",
      notes: [],
    }],
    activities: [{
      id: "AT-001",
      personId: "pessoa-1",
      personName: "Pessoa de Teste",
      opportunityId: "OP-001",
      title: "Diagnóstico",
      type: "Ligação",
      status: "Agendada",
      owner: "Mariana",
      date: "2026-07-30",
      dateLabel: "Hoje",
      time: "09:00",
      alert: "30 minutos antes",
      objective: "Entender a necessidade.",
    }],
  };
}

describe("estado persistente da apresentação do SCG", () => {
  it("cria e movimenta Leads", () => {
    const created = scgReducer(state(), {
      type: "lead/create",
      lead: { ...state().leads[0], id: "LG-002" },
    });
    const moved = scgReducer(created, { type: "lead/move", id: "LG-002", status: "Qualificado" });
    assert.equal(moved.leads.find((lead) => lead.id === "LG-002")?.status, "Qualificado");
  });

  it("mantém anotações no histórico do Lead e da Oportunidade", () => {
    const leadState = scgReducer(state(), { type: "lead/note", id: "LG-001", note: "Solicitou menores condutores." });
    const opportunityState = scgReducer(leadState, { type: "opportunity/note", id: "OP-001", note: "Pediu ajuste na franquia." });
    assert.deepEqual(opportunityState.leads[0].notes, ["Solicitou menores condutores."]);
    assert.deepEqual(opportunityState.opportunities[0].notes, ["Pediu ajuste na franquia."]);
  });

  it("converte Lead em Oportunidade e cria a primeira Atividade atomicamente", () => {
    const current = state();
    const result = scgReducer(current, {
      type: "lead/convert",
      leadId: "LG-001",
      opportunity: { ...current.opportunities[0], id: "OP-002", sourceLeadId: "LG-001", activityId: "AT-002" },
      activity: { ...current.activities[0], id: "AT-002", opportunityId: "OP-002" },
    });
    assert.equal(result.leads[0].status, "Convertido");
    assert.equal(result.opportunities.at(-1)?.sourceLeadId, "LG-001");
    assert.equal(result.activities.at(-1)?.opportunityId, "OP-002");
  });

  it("cria e movimenta Oportunidades", () => {
    const current = state();
    const created = scgReducer(current, {
      type: "opportunity/create",
      opportunity: { ...current.opportunities[0], id: "OP-002", activityId: "AT-002" },
      activity: { ...current.activities[0], id: "AT-002", opportunityId: "OP-002" },
    });
    const moved = scgReducer(created, { type: "opportunity/move", id: "OP-002", stage: "Negociação" });
    assert.equal(moved.opportunities.find((opportunity) => opportunity.id === "OP-002")?.stage, "Negociação");
  });

  it("reagenda a mesma Atividade", () => {
    const result = scgReducer(state(), {
      type: "activity/reschedule",
      id: "AT-001",
      date: "2026-08-01",
      dateLabel: "01 ago.",
      time: "14:30",
      alert: "1 hora antes",
    });
    assert.deepEqual(
      { id: result.activities[0].id, status: result.activities[0].status, date: result.activities[0].date, time: result.activities[0].time },
      { id: "AT-001", status: "Agendada", date: "2026-08-01", time: "14:30" },
    );
  });

  it("conclui uma Atividade e vincula a próxima à Oportunidade", () => {
    const current = state();
    const result = scgReducer(current, {
      type: "activity/complete",
      id: "AT-001",
      nextActivity: { ...current.activities[0], id: "AT-002", title: "Retorno" },
    });
    assert.equal(result.activities.find((activity) => activity.id === "AT-001")?.status, "Concluída");
    assert.equal(result.opportunities[0].activityId, "AT-002");
  });

  it("atualiza o Perfil Comercial sem misturar o histórico dos processos", () => {
    const result = scgReducer(state(), {
      type: "person/profile-add",
      id: "pessoa-1",
      category: "Família",
      value: "Possui dois filhos.",
    });
    assert.deepEqual(result.people[0].profile, [{ category: "Família", value: "Possui dois filhos." }]);
    assert.deepEqual(result.leads[0].notes, []);
    assert.deepEqual(result.opportunities[0].notes, []);
  });
});
