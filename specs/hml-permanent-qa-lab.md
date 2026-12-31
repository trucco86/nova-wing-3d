# Laboratório permanente de homologação

## Comportamento

- Host exato `hml.nova-wing-preview.pages.dev` abre Testar Fases QA na home; DEV e previews autorizados continuam funcionando. Produção, native e domínios semelhantes permanecem sem acesso.
- O laboratório usa o jogo integrado, não uma fixture: dez setores; início, subchefe, chefe e túnel de Europa quando aplicável; evolução, chassi, arma, RPG e Berserk; sessão sem save ou ranking.
- Verificar cenário de subchefe, chefe e início no motor real, retorno ao menu; no mobile abrir mandala RPG e ativar/fechar suas categorias. Não criar atalhos fictícios. Transição cidade-espaço continua pendente como entrada dedicada.
- A publicação só é comprovada no host fixo quando BUILD.txt corresponde ao SHA/ref e versão esperados, com menu visível e teste de browser real. Credential ausente bloqueia deploy HML, nunca equivale a sucesso. Testes no preview de PR não substituem smoke no endereço fixo.
- Conservar histórico HML: 121 arquivos presentes na main; 85 blobs coincidentes, 36 com revisões posteriores. Não fazer force push ou reintroduzir código antigo. Manter produção na v1.27.191 até nova autorização de gameplay.

## Gates

Regressão unitária e harness com hostname exato, bloqueio em produção e native, isolamento de save/ranking. FULL (quality e seis shards browser); smoke pós-deploy desktop/mobile com evidência real. Verificar configuração pública e saídas sem mutações de ranking. A revisão humana de gameplay continua obrigatória.
