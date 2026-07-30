# Estado da versão de apresentação

## Objetivo

Esta versão valida o visual, a navegação e os fluxos principais do SCG. Ela não representa o ambiente final de produção.

## O que está pronto para demonstração

- navegação completa entre todos os módulos;
- Meu Dia com prioridades operacionais;
- Central de Leads em Kanban;
- criação, movimentação e conversão de Leads;
- página completa do Lead, com aquisição e anotações no histórico;
- Pipeline de Oportunidades em Kanban;
- criação e movimentação de Oportunidades;
- página completa da Oportunidade, com rastreabilidade e histórico;
- Agenda semanal e lista de Atividades;
- criação, conclusão e reagendamento de Atividades;
- Pessoas e atualização do Perfil Comercial;
- Conversas em formato WhatsApp;
- Dashboard com filtros combináveis;
- Configurações e estado visual das integrações;
- layout responsivo e paleta pastel aprovada.

## Persistência da versão de apresentação

Os cinco fluxos priorizados usam uma camada central persistida no navegador:

- anotações no histórico de Leads e Oportunidades;
- criação, movimentação e conversão de Leads;
- criação e movimentação de Oportunidades;
- criação, conclusão e reagendamento de Atividades;
- atualização do Perfil Comercial.

Essas alterações sobrevivem à atualização da página no mesmo navegador. Elas ainda não são compartilhadas entre usuários ou dispositivos e não substituem a persistência definitiva no Supabase.

As seguintes ações continuam apenas como simulação visual:

- enviar mensagem na Central de Conversas;
- criar Lead ou Oportunidade a partir de uma conversa;
- salvar configurações.

Na versão conectada, a porta `src/data/scg-store.tsx` deverá chamar a API dos casos de uso do pacote `../scg`, sem expor credenciais do banco no navegador.

## Integrações

| Integração | Estado da apresentação | Dependência para produção |
|---|---|---|
| Supabase Cloud | ambiente de teste preparado | aplicar migrações finais, autenticação e políticas de acesso |
| CORP / Agger | aguardando API | documentação, credenciais, homologação e regras de sincronização |
| WhatsApp | interface validada | definição do provedor, webhook, templates e consentimentos |
| E-mail B2B | planejado | escolha do provedor e definição do fluxo comercial |

## Decisões preservadas

- Pessoa é a entidade permanente e central;
- Lead e Oportunidade são processos diferentes;
- aquisição do Lead e origem de criação da Oportunidade são informações distintas;
- `sourceLeadId` é opcional na Oportunidade;
- o histórico tratado numa negociação permanece na Oportunidade;
- o conhecimento permanente pertence ao Perfil Comercial da Pessoa;
- Atividade representa tanto uma ação futura quanto seu histórico após conclusão;
- não existe uma entidade separada de Próximo Passo;
- uma Oportunidade aberta recebe uma nova Atividade ao concluir a anterior;
- o SCG não replica o histórico operacional do CORP.

## Migração para a versão conectada

1. expor os casos de uso do pacote `../scg` por uma API da aplicação;
2. substituir a implementação demonstrativa em `src/data/scg-store.tsx` por uma porta de API;
3. conectar autenticação e perfis de acesso;
4. migrar a persistência local dos cinco fluxos para os repositórios do Supabase;
5. ligar o Dashboard às consultas agregadas reais;
6. homologar WhatsApp e, posteriormente, CORP;
7. executar migração e limpeza dos dados de demonstração;
8. realizar testes de aceite com usuários antes da produção.

## Incompatibilidades e pendências de negócio

- a API do CORP ainda não está disponível;
- o provedor definitivo do WhatsApp ainda não foi escolhido;
- permissões detalhadas por perfil ainda precisam ser aprovadas;
- regras finais de duplicidade de Leads e Oportunidades por produto aguardam decisão;
- gatilhos automáticos de renovação, cross-selling e Customer Success aguardam decisão;
- pop-ups de alerta estão planejados, mas não fazem parte desta apresentação;
- valores, datas e Pessoas exibidos são demonstrativos.
