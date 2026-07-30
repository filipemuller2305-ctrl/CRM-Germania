export type LeadStatus =
  | "Novo"
  | "Contatado"
  | "Em conversa"
  | "Qualificado"
  | "Convertido"
  | "Descartado"
  | "Arquivado";
export type OpportunityStage =
  | "Diagnóstico"
  | "Cotação"
  | "Proposta enviada"
  | "Negociação";
export type ActivityStatus = "Agendada" | "Concluída" | "Cancelada";

export type PersonRecord = {
  id: string;
  initials: string;
  name: string;
  email: string;
  phone: string;
  type: "Pessoa física" | "Pessoa jurídica";
  owner: string;
  since: string;
  preferredContact: string;
  important: string;
  products: string[];
  profile: Array<{ category: string; value: string }>;
};

export type LeadRecord = {
  id: string;
  personId: string;
  personName: string;
  product: string;
  status: LeadStatus;
  source: string;
  channel: string;
  campaign: string;
  owner: string;
  createdAt: string;
  lastContact: string;
  notes: string[];
};

export type OpportunityRecord = {
  id: string;
  personId: string;
  personName: string;
  product: string;
  stage: OpportunityStage;
  owner: string;
  value: number;
  createdAt: string;
  sourceLeadId?: string;
  creationSource: string;
  activityId?: string;
  notes: string[];
};

export type ActivityRecord = {
  id: string;
  personId: string;
  personName: string;
  opportunityId?: string;
  leadId?: string;
  title: string;
  type: "Ligação" | "WhatsApp" | "E-mail" | "Reunião" | "Videochamada";
  status: ActivityStatus;
  owner: string;
  date: string;
  dateLabel: string;
  time: string;
  alert: string;
  objective: string;
};

export const people: PersonRecord[] = [
  {
    id: "lucas",
    initials: "LF",
    name: "Lucas Ferreira",
    email: "lucas.ferreira@email.com",
    phone: "(11) 98765-4321",
    type: "Pessoa física",
    owner: "Mariana",
    since: "Março de 2021",
    preferredContact: "WhatsApp à tarde",
    important: "A esposa participa das decisões e também utiliza o veículo.",
    products: ["Seguro Auto"],
    profile: [
      { category: "Família", value: "Casado; a esposa participa das decisões." },
      { category: "Preferência", value: "Prefere mensagens por WhatsApp à tarde." },
      { category: "Patrimônio", value: "Possui um veículo e apartamento próprio." },
      { category: "Objetivo futuro", value: "Pretende incluir a filha como condutora no próximo ano." },
    ],
  },
  {
    id: "ana",
    initials: "AP",
    name: "Ana Paula Silva",
    email: "ana.paula@email.com",
    phone: "(11) 94555-2211",
    type: "Pessoa física",
    owner: "Mariana",
    since: "Agosto de 2018",
    preferredContact: "Ligação pela manhã",
    important: "Prioriza assistência rápida e carro reserva por depender do veículo para trabalhar.",
    products: ["Seguro Auto", "Seguro Residencial"],
    profile: [
      { category: "Família", value: "Casada, dois filhos e um cachorro." },
      { category: "Preferência", value: "Prefere ligação pela manhã." },
      { category: "Relacionamento", value: "Costuma indicar familiares." },
      { category: "Objetivo futuro", value: "Pretende trocar o veículo em dezembro." },
    ],
  },
  {
    id: "vitta",
    initials: "CV",
    name: "Clínica Vitta",
    email: "contato@clinicavitta.com.br",
    phone: "(11) 3344-5566",
    type: "Pessoa jurídica",
    owner: "Paulo",
    since: "Novo relacionamento",
    preferredContact: "E-mail para documentos",
    important: "Patrícia centraliza as informações e o sócio aprova a contratação.",
    products: [],
    profile: [
      { category: "Relacionamento", value: "Patrícia é o contato operacional; Dr. Eduardo aprova." },
      { category: "Preferência", value: "Documentos por e-mail e alinhamentos por WhatsApp." },
      { category: "Patrimônio", value: "Equipamentos médicos são o principal risco percebido." },
      { category: "Objetivo futuro", value: "Planeja abrir uma segunda unidade." },
    ],
  },
  {
    id: "marina",
    initials: "MS",
    name: "Marina Santos",
    email: "marina.santos@email.com",
    phone: "(11) 97333-4455",
    type: "Pessoa física",
    owner: "Paulo",
    since: "Janeiro de 2023",
    preferredContact: "WhatsApp",
    important: "Busca proteção familiar e prefere analisar propostas junto com o marido.",
    products: ["Seguro Residencial"],
    profile: [
      { category: "Família", value: "Casada e possui um filho de quatro anos." },
      { category: "Preferência", value: "Prefere comparativos resumidos por WhatsApp." },
      { category: "Relacionamento", value: "O marido participa da decisão." },
      { category: "Objetivo futuro", value: "Quer ampliar a proteção familiar." },
    ],
  },
  {
    id: "delta",
    initials: "DT",
    name: "Delta Transportes",
    email: "seguros@deltatransportes.com.br",
    phone: "(11) 4400-8800",
    type: "Pessoa jurídica",
    owner: "Carla",
    since: "Novembro de 2016",
    preferredContact: "E-mail com cópia ao financeiro",
    important: "A renovação da frota exige validação do gestor operacional e do financeiro.",
    products: ["Seguro Frota", "Seguro de Vida", "Seguro Empresarial"],
    profile: [
      { category: "Relacionamento", value: "Ricardo valida a frota; Fernanda aprova o financeiro." },
      { category: "Preferência", value: "Propostas por e-mail com cópia ao financeiro." },
      { category: "Patrimônio", value: "Frota em expansão e dois centros de distribuição." },
      { category: "Objetivo futuro", value: "Planeja adquirir oito veículos no próximo semestre." },
    ],
  },
];

export const leads: LeadRecord[] = [
  {
    id: "LG-118",
    personId: "vitta",
    personName: "Clínica Vitta",
    product: "Seguro Empresarial",
    status: "Em conversa",
    source: "Google",
    channel: "WhatsApp",
    campaign: "Proteção Empresarial",
    owner: "Paulo",
    createdAt: "Hoje, 08:52",
    lastContact: "há 18 min",
    notes: ["Busca cobertura para equipamentos e responsabilidade civil."],
  },
  {
    id: "LG-121",
    personId: "ana",
    personName: "Ana Paula Silva",
    product: "Seguro Auto",
    status: "Qualificado",
    source: "Google",
    channel: "WhatsApp",
    campaign: "Seguro Auto Julho",
    owner: "Mariana",
    createdAt: "Hoje, 09:18",
    lastContact: "há 7 min",
    notes: ["Gostaria de cotação com cobertura para menores condutores."],
  },
  {
    id: "LG-123",
    personId: "lucas",
    personName: "Lucas Ferreira",
    product: "Seguro Auto",
    status: "Novo",
    source: "Instagram",
    channel: "WhatsApp",
    campaign: "Seguro Auto Julho",
    owner: "Mariana",
    createdAt: "Hoje, 10:06",
    lastContact: "sem contato",
    notes: [],
  },
  {
    id: "LG-124",
    personId: "marina",
    personName: "Marina Santos",
    product: "Seguro de Vida",
    status: "Contatado",
    source: "Indicação",
    channel: "Ligação",
    campaign: "Vida em Família",
    owner: "Paulo",
    createdAt: "Ontem, 16:40",
    lastContact: "ontem",
    notes: ["Marido participa da decisão."],
  },
];

export const opportunities: OpportunityRecord[] = [
  {
    id: "OP-104",
    personId: "lucas",
    personName: "Lucas Ferreira",
    product: "Seguro Auto",
    stage: "Diagnóstico",
    owner: "Mariana",
    value: 2850,
    createdAt: "28 jul. 2026",
    sourceLeadId: "LG-110",
    creationSource: "Lead convertido",
    activityId: "AT-102",
    notes: ["Esposa também utilizará o veículo."],
  },
  {
    id: "OP-088",
    personId: "ana",
    personName: "Ana Paula Silva",
    product: "Seguro Auto",
    stage: "Proposta enviada",
    owner: "Mariana",
    value: 3420,
    createdAt: "24 jul. 2026",
    creationSource: "Renovação",
    activityId: "AT-101",
    notes: ["Carro reserva é prioridade."],
  },
  {
    id: "OP-096",
    personId: "marina",
    personName: "Marina Santos",
    product: "Seguro de Vida",
    stage: "Negociação",
    owner: "Paulo",
    value: 1680,
    createdAt: "22 jul. 2026",
    sourceLeadId: "LG-099",
    creationSource: "Lead convertido",
    activityId: "AT-103",
    notes: ["Cliente analisará a proposta com o marido."],
  },
  {
    id: "OP-112",
    personId: "delta",
    personName: "Delta Transportes",
    product: "Seguro Frota",
    stage: "Cotação",
    owner: "Carla",
    value: 42800,
    createdAt: "27 jul. 2026",
    creationSource: "Renovação",
    notes: ["Aguardando relação final dos veículos."],
  },
  {
    id: "OP-101",
    personId: "vitta",
    personName: "Clínica Vitta",
    product: "Seguro Empresarial",
    stage: "Diagnóstico",
    owner: "Paulo",
    value: 8900,
    createdAt: "29 jul. 2026",
    creationSource: "Demanda espontânea",
    notes: ["Equipamentos médicos concentram o maior risco."],
  },
];

export const activities: ActivityRecord[] = [
  {
    id: "AT-101",
    personId: "ana",
    personName: "Ana Paula Silva",
    opportunityId: "OP-088",
    title: "Retorno para Ana Paula",
    type: "Ligação",
    status: "Agendada",
    owner: "Mariana",
    date: "2026-07-30",
    dateLabel: "Hoje",
    time: "09:00",
    alert: "Atrasada",
    objective: "Explicar as alternativas e esclarecer a franquia.",
  },
  {
    id: "AT-102",
    personId: "lucas",
    personName: "Lucas Ferreira",
    opportunityId: "OP-104",
    title: "Diagnóstico com Lucas Ferreira",
    type: "Ligação",
    status: "Agendada",
    owner: "Mariana",
    date: "2026-07-30",
    dateLabel: "Hoje",
    time: "10:30",
    alert: "15 minutos antes",
    objective: "Entender prioridades, perfil de uso e cobertura atual.",
  },
  {
    id: "AT-103",
    personId: "marina",
    personName: "Marina Santos",
    opportunityId: "OP-096",
    title: "Follow-up com Marina Santos",
    type: "WhatsApp",
    status: "Agendada",
    owner: "Paulo",
    date: "2026-07-30",
    dateLabel: "Hoje",
    time: "14:00",
    alert: "30 minutos antes",
    objective: "Confirmar se a cliente analisou a proposta com o marido.",
  },
  {
    id: "AT-104",
    personId: "vitta",
    personName: "Clínica Vitta",
    leadId: "LG-118",
    title: "Reunião com Clínica Vitta",
    type: "Videochamada",
    status: "Agendada",
    owner: "Paulo",
    date: "2026-07-30",
    dateLabel: "Hoje",
    time: "16:00",
    alert: "1 hora antes",
    objective: "Levantar riscos, equipamentos e responsabilidade civil.",
  },
  {
    id: "AT-105",
    personId: "delta",
    personName: "Delta Transportes",
    opportunityId: "OP-112",
    title: "Confirmar recebimento da frota",
    type: "E-mail",
    status: "Concluída",
    owner: "Carla",
    date: "2026-07-30",
    dateLabel: "Hoje",
    time: "08:15",
    alert: "Sem alerta",
    objective: "Confirmar o recebimento da relação atualizada de veículos.",
  },
  {
    id: "AT-106",
    personId: "delta",
    personName: "Delta Transportes",
    opportunityId: "OP-112",
    title: "Reunião de validação da frota",
    type: "Reunião",
    status: "Agendada",
    owner: "Carla",
    date: "2026-07-31",
    dateLabel: "Amanhã",
    time: "10:00",
    alert: "30 minutos antes",
    objective: "Validar a frota final com o gestor operacional.",
  },
];

export const dashboardRecords = [
  { id: "LG-031", type: "Lead", person: "Ana Paula Silva", month: "2026-04", date: "03 abr. 2026", source: "Google", channel: "WhatsApp", campaign: "Seguro Auto Abril", product: "Seguro Auto", status: "Convertido", owner: "Mariana" },
  { id: "OP-072", type: "Oportunidade", person: "Ana Paula Silva", month: "2026-04", date: "03 abr. 2026", source: "Google", channel: "WhatsApp", campaign: "Seguro Auto Abril", product: "Seguro Auto", status: "Ganho", owner: "Mariana" },
  { id: "LG-034", type: "Lead", person: "Bruno Lima", month: "2026-04", date: "08 abr. 2026", source: "Instagram", channel: "WhatsApp", campaign: "Seguro Auto Abril", product: "Seguro Auto", status: "Perdido", owner: "Mariana" },
  { id: "OP-076", type: "Oportunidade", person: "Solar Engenharia", month: "2026-04", date: "14 abr. 2026", source: "Google", channel: "Formulário", campaign: "Proteção Empresarial", product: "Seguro Empresarial", status: "Ganho", owner: "Carla" },
  { id: "LG-042", type: "Lead", person: "Clínica Vitta", month: "2026-05", date: "06 mai. 2026", source: "Google", channel: "WhatsApp", campaign: "Proteção Empresarial", product: "Seguro Empresarial", status: "Convertido", owner: "Paulo" },
  { id: "OP-081", type: "Oportunidade", person: "Clínica Vitta", month: "2026-05", date: "06 mai. 2026", source: "Google", channel: "WhatsApp", campaign: "Proteção Empresarial", product: "Seguro Empresarial", status: "Em andamento", owner: "Paulo" },
  { id: "LG-053", type: "Lead", person: "Marina Santos", month: "2026-05", date: "19 mai. 2026", source: "Indicação", channel: "WhatsApp", campaign: "Vida em Família", product: "Seguro de Vida", status: "Convertido", owner: "Paulo" },
  { id: "OP-096", type: "Oportunidade", person: "Marina Santos", month: "2026-05", date: "19 mai. 2026", source: "Indicação", channel: "WhatsApp", campaign: "Vida em Família", product: "Seguro de Vida", status: "Ganho", owner: "Paulo" },
  { id: "LG-061", type: "Lead", person: "Ateliê Aurora", month: "2026-06", date: "11 jun. 2026", source: "Instagram", channel: "WhatsApp", campaign: "Proteção Empresarial", product: "Seguro Empresarial", status: "Convertido", owner: "Carla" },
  { id: "OP-101", type: "Oportunidade", person: "Ateliê Aurora", month: "2026-06", date: "11 jun. 2026", source: "Instagram", channel: "WhatsApp", campaign: "Proteção Empresarial", product: "Seguro Empresarial", status: "Perdido", owner: "Carla" },
  { id: "LG-074", type: "Lead", person: "Rafael Costa", month: "2026-07", date: "09 jul. 2026", source: "Site", channel: "Formulário", campaign: "Seguro Auto Julho", product: "Seguro Auto", status: "Em andamento", owner: "Mariana" },
  { id: "OP-112", type: "Oportunidade", person: "Delta Transportes", month: "2026-07", date: "22 jul. 2026", source: "Carteira", channel: "E-mail", campaign: "Renovações da Carteira", product: "Seguro Empresarial", status: "Em andamento", owner: "Carla" },
] as const;
