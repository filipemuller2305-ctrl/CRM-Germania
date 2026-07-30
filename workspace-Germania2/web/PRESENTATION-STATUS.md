# Estado da versão de apresentação

## Objetivo

Esta versão valida o visual, a navegação e os fluxos principais do SCG. Ela não representa o ambiente final de produção.

## O que está pronto para demonstração

- navegação completa entre todos os módulos;
- Meu Dia com prioridades operacionais;
- Central de Leads em Kanban;
- página completa do Lead, com aquisição e anotação no histórico;
- Pipeline de Oportunidades em Kanban;
- página completa da Oportunidade, com rastreabilidade e histórico;
- Agenda semanal e lista de atividades;
- página completa da Atividade;
- Pessoas e Perfil Comercial;
- Conversas em formato WhatsApp;
- Dashboard com filtros combináveis;
- Configurações e estado visual das integrações;
- layout responsivo e paleta pastel aprovada.

## Funcionalidades simuladas nesta fase

As seguintes ações funcionam apenas no estado local da tela e voltam ao estado inicial após atualizar a página:

- adicionar anotações;
- concluir ou reagendar uma Atividade;
- enviar mensagem na Central de Conversas;
- mover cards no Pipeline;
- criar Lead ou Oportunidade a partir de uma conversa;
- salvar configurações.

Essas ações serão conectadas aos casos de uso e repositórios do pacote `../scg` na próxima etapa.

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
- o SCG não replica o histórico operacional do CORP.

## Migração para a versão conectada

1. expor os casos de uso do pacote `../scg` por uma API da aplicação;
2. substituir o provedor demonstrativo em `src/data/scg-data.ts`;
3. conectar autenticação e perfis de acesso;
4. persistir anotações, movimentações e atividades;
5. ligar o Dashboard às consultas agregadas reais;
6. homologar WhatsApp e, posteriormente, CORP;
7. executar migração e limpeza dos dados de demonstração;
8. realizar testes de aceite com usuários antes da produção.

## Incompatibilidades e pendências de negócio

- a API do CORP ainda não está disponível;
- o provedor definitivo do WhatsApp ainda não foi escolhido;
- permissões detalhadas por perfil ainda precisam ser aprovadas;
- regras finais de duplicidade de Leads/Oportunidades por produto aguardam decisão;
- gatilhos automáticos de renovação, cross-selling e Customer Success aguardam decisão;
- pop-ups de alerta estão planejados, mas não fazem parte desta apresentação;
- valores, datas e pessoas exibidos são demonstrativos.
