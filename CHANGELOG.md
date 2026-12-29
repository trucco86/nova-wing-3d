# Histórico

## 1.27.200 — Continuidade do cinturão (candidata)

- Asteroides: reciclagem individual e continuidade visual, impactos reforçados. Candidata não homologada.

## 1.27.199 — Cinturão de asteroides (candidata)

- Asteroides: iluminação, remoção do globo e impactos de rochas. Candidata não homologada.

## 1.27.197 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.195 — Voo livre na arena orbital

- Corrige o vínculo instantâneo de Rok à nave: liberdade lateral e vertical, aproximação por fases e mira fixada. Candidata ainda não homologada.

## 1.27.193 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.192 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.191 — Combate no plano orbital do piloto

- Rok emerge do hangar e intercepta o corredor de voo do piloto, sem exigir uma descida para alcançar o chefe.
- Mira física e radar usam a altitude orbital real; ataques fixam o alvo na preparação e permitem esquiva.
- CI completa e homologação visual pendentes.

## 1.27.190 — Descarga elétrica encadeada do plasma

- Após 10 s de carga, o plasma teleguiado acerta o alvo principal e pode
  descarregar raios reais para até três inimigos comuns próximos, com dano decrescente.
- Os saltos respeitam alcance e obstrução, sem contornar blindagem de chefes
  ou multiplicar acertos no mesmo alvo.
- Raios em coordenadas do jogo reutilizam geometria e material; reinício
  limpa o efeito. CI e homologação visual pendentes.

## 1.27.189 — Continuidade das patrulhas orbitais

- Reforços aéreos rearmam a cadência existente quando a rota orbital está livre, sem criar spawns extras ou ultrapassar o limite de dificuldade.
- Formações acomodam-se à área de voo mesmo nas extremidades da tela, reduzindo sobreposição e mantendo os alvos alcançáveis.
- O trem, lançamento assistido, travessia, recuperação orbital e aviso do chefe preservam seus contratos. CI e homologação visual pendentes.

## 1.27.188 — Legibilidade da fase 1 e lançamento assistido

- Objetivo orbital persistente desde a resolução do combate urbano, lançamento assistido após sete segundos e travessia atmosférica de 22 segundos com progresso visível.
- Elimina a seta fixa e indica o perigo diretamente no maglev avariado, preservando a passagem e os hitboxes.
- Destroços com cabine, portas, faróis, propulsores, lajes e janelas proporcionais. Corrige transformação acumulada dos fragmentos da fachada.
- Candidata sujeita a CI completa e homologação funcional/visual.

## 1.27.187 — Candidata em preparação

- Contagem real de bombas no controle de toque, dano dedicado contra chefes e subchefes com durabilidade preservada.
- Plasma normal reforçado; carga web de dez segundos libera orbe elétrico teleguiado com reserva de dano própria.
- Caças interceptam a altitude do piloto durante subida e órbita; anéis acompanham a faixa de voo com variedade. Janela orbital mínima preservada mesmo após BOOST tardio.
- Candidata sujeita a CI completa e homologação funcional/visual.

## 1.27.186 — Cidade futurista colorida e otimização urbana

- Três distritos com néon arquitetônico ciano/jade, violeta/coral e âmbar/verde-água, pintura variada, céu de crepúsculo e sinalização luminosa no térreo.
- Reutiliza faixas, materiais, instâncias e luzes existentes, sem novas geometrias nem passes. Medium e High preservam a cidade funcional.
- Envia à GPU somente as matrizes dos pedestres animados, em vez de todo o lote de estruturas estáticas; preserva pausa e scroll.
- Candidata sujeita a CI completa e homologação visual.

## 1.27.185 — Five Cats: progressão visível e equipamento antecipado

- Primeiro pod no terceiro anel azul web; novos marcos no nono e décimo quinto.
- Upgrades visíveis da nave e tiros; capacetes 3D únicos e evolutivos para os cinco pilotos.
- Agrupa os 72 componentes de evolução máxima em três lotes de materiais no voo, sem reduzir geometria; oculta os acessórios da nave no robô e libera buffers substituídos.
- Candidata sujeita a CI completa e homologação visual.

## 1.27.184 — Rede viária e acabamento urbano

- Rodas em contato com o asfalto, tráfego à direita com faixas e velocidade próprias, ônibus na faixa exclusiva e faixa de serviço livre.
- Continuidade do tráfego terrestre nos tiles de 1.900 unidades; acabamento de asfalto, faixas, calçada e diversidade de pintura sem aumentar os 22 batches.
- Preserva maglev, patrulhas, eventos de destruição, pausa, transição orbital e demais fases. Candidata não homologada.

## 1.27.183 — Cidade funcional e legibilidade

- Retira nove passarelas antigas sem destino urbano por tile e seus volumes de colisão, mantendo viadutos superiores sustentados, conexões entre prédios e maglevs.
- Substitui obstáculos industriais genéricos da cidade por ônibus municipal avariado ou bloqueio de manutenção, com materiais, sinalização e colisões identificáveis.
- Instancia peças repetidas, preserva o intervalo dos encontros e os gates de subida/órbita. Candidata não homologada.

## 1.27.182 — Graphics 5.0: fachadas mais leves

- Janelas frontais densas e quentes da arquitetura Matrix mantêm todos os materiais e instâncias, substituindo seis faces por uma superfície equivalente.
- Corrige a atribuição de draws WebGL dos trens por distrito e composição, sem alterar sua visibilidade nem o teste de cruzamento.
- Comparação de triângulos no inventário e gate WebGL pareado com pixels, desktop e mobile. Candidata não homologada.

## 1.27.181 — Trens visíveis na aproximação

- Os trens do distrito inicial atravessam a avenida no enquadramento da nave, em vez de iniciar fora da tela.
- Ciclo e scrolling do distrito sincronizados para preservar a travessia nos próximos distritos; terminais cobertos e ocultação somente no interior mantidos.
- Regressão da câmera em retrato/paisagem, três linhas de visão sem geometria opaca à frente dos vagões e teste WebGL com inventário de draws. Candidata não homologada.

## 1.27.180 — Continuidade do maglev

- As duas vias elevadas passam por terminais técnicos cobertos, com tabuleiro contínuo, paredes e pilares ligados ao solo.
- As peças dos trens são ocultadas apenas quando a composição inteira está no terminal; o reinício não expõe o salto. Mantém velocidade, fase e qualidade gráfica.
- Três lotes instanciados por distrito; testes de geometria, reset, pausa e regressão WebGL em desktop e mobile. Candidata não homologada.

## 1.27.179 — Especialistas aéreos

- Drone de reconhecimento ágil e nave de ataque pesada com modelos, porte, resistência, aproximação e salvas distintos.
- A partir da terceira formação, substitui no máximo um acompanhante, sem aumentar o limite de caças simultâneos.
- Preserva patrulhas terrestres, trem, subchefe, Super Boost e rotas nativas; calcula hardpoints uma vez por salva. Candidata não homologada.

## 1.27.178 — Patrulhas urbanas e caças de portes distintos

- Moto e carro blindados hostis na abertura da cidade, com malhas e disparos próprios.
- Patrulhas limitadas a dois alvos terrestres; tampa de caças e gates cinematográficos preservados.
- Porte dos três caças da Fase 1 diferencia movimento e silhueta, com colisão ajustada à escala. Candidata não homologada.

## 1.27.177 — Handoff seguro da abertura

- Bloqueia alternância de intenção durante abertura e toques repetidos que acionariam Voltar/Pausa; demonstração informa seu retorno ao menu.
- Devolução de câmera e entradas ao jogo em um único fluxo; mantém abertura quando app está inativo.
- Evita realocar buffer WebGL cinematográfico a cada quadro e libera contexto isolado após a abertura. Candidata não homologada.

## 1.27.176 — Enquadramento urbano e patrulhas

- Caças e subchefe interceptam a faixa do piloto em vez de permanecer no centro; marcador projetado do subchefe.
- Patrulha leve após o impacto do trem e cadência inicial mais variada, sem remover os limites ativos.
- Nova regressão mede projeção da câmera em retrato/paisagem e extremos de voo; homologação visual e CI pendentes.

## 1.27.175 — Subchefe urbano e estabilidade de renderização

- Subchefe da Fase 1 após o trem, antes da decolagem; Super Boost aguarda resolução do confronto.
- Ajuste adaptativo considera travadas sustentadas abaixo de oito FPS; evita animar mecha oculto.
- Candidata não homologada.

## 1.27.174 — Patrulhas antecipadas e orçamento de intervalos

- Setores 4, 5, 6, 7, 9 e 10 abrem a janela de patrulhas aos seis segundos, preservando aproximação distante, teto de quatro caças durante a chegada e oito na arena.
- Cidade, Marte, asteroides e Saturno conservam seus percursos. Teste de rota normal mede primeiro contato e maior intervalo sem alvos até o subchefe em todos os setores.
- Candidata não homologada.

## 1.27.173 — Variedade de rajadas por papel e subchefe

- Caças e subchefes alternam três padrões laterais previsíveis por unidade, mantendo a assinatura inicial, a quantidade de projéteis, a cadência, o dano e os avisos de ataque. Candidata não homologada.

## 1.27.172 — Reconhecimento na subida e sincronização de contrato

- Um caça de reconhecimento antecipa o combate aéreo para quatro segundos após o esgotamento do Super Boost, sem abrir a janela dos mechas ou os perigos de superfície.
- A telemetria da Fase 1 passa a informar a janela de combate usando o relógio real da atmosfera.
- Teste de contrato dos setores posteriores atualizado para o limite intencional de nove segundos, preservando distância inicial, escalonamento e limites de disparo. CI e homologação visual pendentes.

## 1.27.171 — Patrulhas de aproximação e regressão dos dez setores

- Setores 4, 5, 6, 7, 9 e 10: patrulhas leves começam a aproximação aos 9 segundos, com teto de quatro caças ativos até a arena.
- Os subchefes, obstáculos e abertura da arena mantêm seus gatilhos; o percurso da cidade, de Marte, dos asteroides e de Saturno permanece independente.
- Harness de rota completa desde a entrada de cada setor até alcançar o subchefe, incluindo travessia física dos asteroides. CI e homologação visual pendentes.

## 1.27.170 — Candidata de ritmo e subchefes

- Ondas de 1 a 6 caças solicitados, com formações determinísticas e limites simultâneos preservados.
- Subchefes web entram na faixa de altitude do piloto; o setor 4 exige a resolução do subchefe antes do acesso ao reator.
- Testes direcionados e regressões do harness cobrem altitude, ondas, subida orbital e travas de progressão. Homologação completa pendente.

## 1.27.169 — Superfícies das janelas frontais (candidata)

- Fase 1: janelas frontais base, frias e âmbar compartilham uma superfície de dois triângulos, mantendo transformações, densidade, materiais, cores e chamadas de desenho.
- Skyline distante: vidros e acabamentos frontais subpixel também dispensam faces invisíveis, preservando o limite existente de 3% do QA114 após a redução do baseline urbano.
- Janelas laterais voltadas ao corredor preservam volume e paralaxe durante o voo.
- QA113: comparação High pareada exige redução mínima de 15% nos triângulos, nenhuma chamada adicional e menos de 2% de pixels materialmente alterados em desktop e mobile.
- Métricas em renderizador de software validam orçamento geométrico e pixels, não FPS em GPU física.

## 1.27.169 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.168 — Orçamento de renderização das fachadas (candidata)

- Fase 1: painéis de vidro e luzes de ocupação usam uma superfície instanciada, mantendo posição, materiais, cores e densidade; molduras preservam frente e relevos laterais, com faces traseiras e horizontais dispensadas.
- Skyline: evita o draw de acabamento fino distante quando sua faixa mais espessa fica abaixo de um pixel físico, com histerese e retorno em resolução superior.
- QA113: comparação pareada em cidade com semente fixa, contadores WebGL, capturas e limite de diferença de pixels. Métricas de submissão não representam FPS em GPU física.
- Candidata sujeita à validação completa, shards browser e gates de produção.

## 1.27.167 — Destruição urbana coerente da Fase 1

- Fase 1: adiciona trecho de guia maglev em queda com trilhos paralelos, travessas, viga estrutural, trilhos de energia e cabos rompidos.
- Trem descarrilado recebe portas, pods de levitação e acopladores para leitura clara dos vagões.
- Fragmentos de fachada passam a preservar janelas, lajes e nervuras estruturais; o diagnóstico de contato com o solo considera toda a geometria visível.
- Skybridges decorativas desconectadas são removidas do conceito do skyline; pontes ferroviárias jogáveis permanecem preservadas.
- Colisores de objetos em queda são alinhados às malhas visíveis, incluindo o novo guideway.
- Candidata em validação: build reproduzível e fast checks verdes; validação completa e shards browser são gates obrigatórios. Homologação visual High/Medium desktop/mobile ainda pendente.

## 1.27.166 — Iluminação arquitetônica quente da Fase 1

- Cidade: prioriza janelas âmbar e luzes arquitetônicas quentes, usando branco neutro como contraste e reduzindo o ciano dominante nas fachadas.
- Preserva os 756 pontos de luz de salas em High, os 84 pontos de ocupação em Medium e os nove lotes instanciados, sem criar colisores.
- Mantém a geometria, o tráfego, os trilhos maglev e a jogabilidade inalterados.
- Testes de regressão cobrem dominância âmbar, contagem total de salas, LOD e ausência de colisores.
- Candidata em preparação: build sincronizado, validação completa, Playwright desktop/mobile e comparação visual High/Medium ainda pendentes.
- Maglev: trilhos estendidos até portais em ±520; a rota só reinicia após a composição de três vagões ultrapassar o portal com margem mínima de 12 unidades.
- Decolagem: nave sem piscar durante a proteção inicial de três segundos após a cinemática; feedback de invulnerabilidade em combate permanece inalterado.

## 1.27.165 — Maglev, NOVA-7, áudio e combate (candidata)

- Fase 1: duas linhas maglev horizontais paralelas, terminais físicos e estação NOVA TRANSIT alinhada, com circulação contínua entre portais.
- NOVA-7: acabamento traseiro com escudos térmicos, costuras e LEDs, preservando a silhueta e os limites do modelo.
- Visual: reduz o halo da propulsão do jogador sem alterar o halo dos inimigos.
- Áudio: reforça os impactos dos disparos da nave e do mecha; Plasma Titan recebe camadas metálicas, médias e graves.
- Carga de plasma permanece mais contida que o impacto de liberação, mantendo a hierarquia sonora sem elevar o pico de volume.
- Chefes: adaptação alterna ataques físicos repetidos do Couraçado Ômega e de Marvin em ciclos consecutivos.
- HUD: cartão de chefe é reposicionado em mobile paisagem para não encobrir os marcadores de pontos fracos.
- Testes: rota maglev, estação, modelo NOVA-7, mix de áudio, headroom, limite de vozes, alternância de ataques e sobreposição persistente de HUD.
- Candidata em validação; homologação visual e auditiva humana e CI final ainda pendentes. Android/iOS nativos não fazem parte desta rodada.

## 1.27.164 — Maglev horizontal contínuo (candidata)

- Fase 1: substitui os trens longitudinais e o cruzamento curto por duas linhas maglev horizontais paralelas, com circulação em sentidos opostos.
- Os trilhos cobrem 920 unidades e terminam em pórticos físicos fora do enquadramento; cada trem percorre a rota completa de um portal ao outro antes de reiniciar fora da tela.
- A estação NOVA TRANSIT foi reorientada com duas plataformas laterais alinhadas às novas linhas, sem deixar a antiga estação longitudinal desconectada.
- Movimento determinístico por distância, sem teletransporte no trecho visível; Pause, reset e presets gráficos preservados.
- Mantém três vagões, veículos terrestres/aéreos, corredor de voo e ausência de novos colisores.
- Candidata 1.27.164: CI completa, capturas WebGL desktop/mobile e homologação visual ainda pendentes.

## 1.27.163 — Campaign Pilot e travessia do corredor de asteroides

- Adiciona jogador sintético para progressão de campanha, decisões de combate e compras.
- Corrige a estratégia de aproximação da fissura do setor 3 com rolagem sustentada da nave.
- Registra evidências de gameplay desktop/mobile e ângulo físico da manobra.
- Mantém como follow-up a redução dos 45 contatos com limites externos da caverna observados no teste.
- Candidata interna, pendente de CI final e homologação humana.

## 1.27.162 — Contra-ataque por esquiva e supers de equipe mais fortes

- Esquiva correta de ataque físico abre janela de contra-ataque de 4,5 s, com +35% de dano contra pontos vulneráveis e +0,5 energia tática.
- Plasma Titan e Five Cats Overdrive causam 3,6× o dano de casco anterior contra carcaça reforçada, sem ignorar geradores ou núcleo.
- Mantidas as durações de escudo (12 s), estase (11 s), Plasma Titan (8 s) e Five Cats Overdrive (10 s).
- Candidata para validação automatizada e homologação humana antes da publicação.

## 1.27.161 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.158 — QA175: desembarque 3D integrado à fase 4

- Incorpora a exploração da Devastador na própria missão 04, sem setor adicional, save ou ranking de exploração.
- Suspende voo, combate e relógio enquanto o piloto caminha em cena 3D; mantém joystick mobile, BOOST, câmera orbital, minimapa e giro 360.
- Exige CIRCUITOS, REFRIGERAÇÃO e MOTORES antes do retorno ao chefe original, com IDs únicos e proteção contra bypass.
- Preserva a retirada da coluna fantasma da v1.27.157, os recursos do piloto e a campanha; build nativo conserva o fluxo anterior.
- Candidata em homologação: testes visuais, navegador e publicação ainda pendentes.

## 1.27.157 — QA171: correção do eixo de entrada no reator da fase 4

- Remove a coluna visual de 215 unidades que não tinha colisão e atravessava a nave na entrada da arena; mantém estruturas reais nas laterais.
- Retira também a viga e os detalhes instanciados sobre o eixo aberto, sem mudar física, alvos, mecânicas ou sequência das fases.
- Adiciona regressão em Node sobre a geometria real da entrada e Playwright para capturas frontal e de flanco, em desktop e mobile.
- Exclui propositalmente a exploração e as três ativações dos módulos da PR #418; requer homologação visual e CI final antes de publicação.

## 1.27.156 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.155 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.154 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.153 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.152 — QA158: menos draw calls potenciais no centro urbano

- Batching dos seis suportes estáticos de holofotes por bloco de cidade com `InstancedMesh`, preservando geometrias, materiais, matrizes, feixes e lâmpadas animados.
- Mode Medium com três suportes por bloco; High com seis. Cada um dos dois blocos do cenário mantém suas próprias instâncias.
- Economia estrutural de cinco malhas por bloco (dez nos dois), não equivalente a ganho de FPS medido.
- Testes de transformações, LOD e clone do cenário; integração condicionada à CI full de seis shards no SHA final.

## 1.27.151 — QA157: menor alocação de memória no combate

- Reutiliza o eixo Y em quatro rotações de projéteis durante a órbita de chefes, evitando vetores temporários a cada atualização.
- Reutiliza a hitbox de pods durante a checagem de disparos hostis, preservando a colisão varrida e os bloqueios existentes.
- Testes Node específicos verificam equivalência de posição, velocidade e colisões, sem mudar RPG, HUD, pontuação, saves ou efeitos.
- Ganho de FPS ainda não quantificado em aparelho físico. Liberação condicionada à CI completa com seis shards, revisão e deploy em Pages.

## 1.27.150 — QA153 + QA154: fase cronometrada, cockpit e rádio

- Integra a QA153 (tempo ativo por fase, combos, bônus sem dano e por esquiva, troféus e itens felinos) à QA154.
- Cockpit mobile deslocado dos botões de toque e do retículo, com cronômetro acima dos pontos.
- Diálogos de Bia, Bob e Calvin em sequência após derrotar chefes comuns, com alertas críticos prioritários.
- Salto de luz visivelmente mais longo, sem alterar o período de oito segundos ou o encerramento especial da Devastador.
- Hangar pós-fase oferece acesso ao mapa logo após os créditos e não cobre os upgrades durante a rolagem.
- Teste específico QA154: 3/3 aprovado, incluindo 320×568, 390×844 e 844×390.
- **Candidata integrada apenas na branch QA153; aguardar CI completa consolidada e homologação antes de publicar na main.**

## 1.27.149 — QA153: tempo, combos e itens felinos

- Cronômetro de fase baseado em tempo ativo, preservando pausa normal e RPG radial.
- Bônus de até 600 pontos por velocidade, 400 por fase sem danos, multiplicador de combo por sequência de eliminações e +25 por esquivas reais próximas.
- Tela de resultado apresenta tempo, rapidez, bônus sem dano, combo máximo, esquivas e colecionáveis, preservando histórico local/ranking experimental.
- Itens felinos ATUM, PEIXE, RATINHO e SACHÊ substituem silhueta antiga de osso e concedem XP, escudo ou energia além dos pontos. IDs de save permanecem compatíveis.
- Quatro troféus adicionais (combos, esquivas e itens), tradução PT/EN/ES e novos testes de pontuação.
- **Candidata em homologação**: testes de navegador e visual móvel ainda são obrigatórios. Nenhum merge ou publicação sem QA.

## 1.27.148 — QA152: Colosso das Dunas sem asas genéricas da Fênix

- A screenshot de QA149 mostrou que o chefe marciano continuava usando 20 peças de asas do antigo modelo Stingray.
- O modelo base de Marte agora apresenta carapaça, suportes, atuadores e perfurador industrial, com sete peças no lugar das 20 asas.
- A Fênix Solar continua com as suas asas originais; seis pernas animadas, pontos fracos, armas e radar de Marte são preservados.
- A primeira comparação de screenshots mostrou diferença insuficiente; a segunda revisão verticaliza as duas pinças, eleva carapaça/visor e aproveita os seis dutos como chaminés, sem novos meshes ou draw calls.
- CI FULL, screenshot comparativa e QA mobile obrigatórios antes de liberar produção. PR Draft empilhada.

## 1.27.147 — QA151: alfa radial nativo na poeira de Marte

- Os screenshots da QA150 mostraram que o patch em onBeforeCompile não eliminou os quadrados de poeira; a PR QA150 permanece bloqueada visualmente.
- O único Points da tempestade usa agora uma DataTexture RGBA de 32x32 (4 KiB de dados), criada uma vez e compartilhada: alpha radial suave nativo, sem novos draws, sprites menores.
- Testes exigem textura real, cantos transparentes, centro visível, orçamento de 240 pontos e pausa intacta. Nova inspeção de screenshot e benchmark mobile obrigatórios.
- **PR Draft empilhada na QA150, sem merge/produção antes do gate visual.**

## 1.27.146 — QA150: poeira suave no pico da tempestade marciana

- Corrige as partículas da tempestade de areia que apareciam como quadrados amarelos nos screenshots reais do navegador, por meio de feather radial na PointsMaterial.
- Shader de fragmento usa gl_PointCoord sem texturas, draw calls ou objetos 3D adicionais; conserva as 240 partículas e os três planos de névoa.
- Sem alteração de vento, física, alertas ou RPG. Comparação visual e métricas mobile obrigatórias antes da publicação.
- **Draft empilhada em QA149, QA148 e integração QA138-146.**

## 1.27.145 — QA149: Colosso das Dunas com marcha articulada

- Seis pernas do escavador marciano ganham gait temporal, preparação da prensa vertical e perfurador, sem nova geometria ou draw calls.
- O HUD passa a nomear COLOSSO DAS DUNAS, mantendo os tipos de ataque e seus hitboxes e esquivas existentes.
- Cache WeakMap e tempo determinístico conservam pausa e reinício. Não altera RPG, geradores ou tiros.
- **PR Draft empilhada. CI e QA visual/mobile obrigatórias, sem produção.**

## 1.27.144 — QA148: tempestade de areia com profundidade e deriva contínua

- A fase 2 preserva três planos de névoa e 240 partículas, com novas camadas de poeira, linhas de areia e densidade mais próxima do solo, sem novos draws, texturas ou geometria.
- O campo de partículas não salta mais 150 unidades ao reiniciar a posição; nuvens respondem ao vento com deslocamento vertical e inclinação determinísticos.
- Sem alteração da física, do período da tempestade, da pausa tática ou da jogabilidade do RPG. Qualidade visual e custo real de GPU ainda exigem QA mobile.
- **PR Draft dependente da QA138-146. Sem produção até CI FULL e validação visual.**

## 1.27.143 — QA146: estações de maglev e outdoors em batches sem perder detalhes

- As três estações maglev preservam todos os 24 componentes estruturais e as mesmas posições/dimensões, renderizados em três lotes instanciados de metal, cobertura e sinalização no lugar de 24 meshes individuais. Metadados de estação permanecem acessíveis por nome.
- Os seis outdoors da infraestrutura premium preservam suas telas com propagandas individuais e beacons que pulsam independentemente. Somente 18 partes **estáticas** (seis painéis de suporte metálico e doze frisos neon) passam para dois lotes, preservando cor, material, geometria e posição.
- Duas cidades: menos 74 possíveis submissões de draw, sem reduzir a quantidade de triângulos, inimigos, distâncias, materiais premium ou física. O ganho real depende da câmera e deve ser medido em aparelho.
- Bounds das novas instâncias são calculados para frustum culling seguro. Sem luzes dinâmicas, colisores ou texturas adicionais.
- Testes de geometria/transform, clone próximo/distante, oscilação de luz, modos Medium/High e estabilidade dos recursos.
- Baseline do usuário para comparar: 34 FPS médio, p95 39ms, 1.385 draw calls p95, 837 geometrias (+449). A variação da contagem de geometrias permanece **hipótese a investigar**, não confirmação de vazamento.
- **PR Draft, sem merge e sem publicação em produção.**

## 1.27.142 — QA145: redução de draw calls por batch das naves de evacuação

- Medição real da fase 1 em HIGH no celular: 34,0 FPS médios, p95 39ms, 1.385 draw calls p95 e 1,66 milhão de triângulos p95, com escala adaptativa de 68%.
- Inventário da cena revelou 885 malhas potencialmente visíveis, com 702 apenas nos dois tiles urbanos e 406 objetos Mesh individuais.
- As 7 naves de evacuação de cada tile deixam de criar 49 Mesh individuais; mantêm os mesmos sete modelos completos e suas partes nas posições originais, renderizados em apenas 3 InstancedMesh separados por material.
- Dois tiles da cidade: 92 draw submissions potenciais a menos, mantendo as cores, geometria, posição, animação, detecção de qualidade, pausa, cena High/Medium e rota de voo.
- Redução de geometrias distintas, com placeholders de nave leves mantendo os IDs e sem adicionar hitboxes. Instâncias atualizadas uma vez por quadro e cache por tile em WeakMap.
- Instrumentação de contagem dos subgrupos da fase 1 e novos testes de regressão. Relatório de FPS passa a distinguir DPR físico do dispositivo e DPR interno renderizado, que pode cair a ~0,92 mesmo quando a tela anuncia DPR 3.
- Ganho real de FPS deve ser validado no celular e nos mesmos 35,42 segundos de baseline.
- **PR Draft, sem merge e sem produção.**

## 1.27.141 — QA144: antialiasing proporcional, bloom econômico e culling urbano

- Pós-processamento High desktop mantém o mesmo bloom (limiar, intensidade e dois passes blur) com limite de 300 mil pixels em seus targets intermediários, preservando efeitos cromáticos. Evita renderizar blur em resoluções além do necessário.
- MSAA do framebuffer High é 2x em viewport desktop com 1M ou mais pixels CSS e 4x em viewports menores; arquitetura, materiais, iluminação, texturas, VFX e passes não foram removidos.
- Os sete lotes estáticos de ruas e mobiliário urbano agora recebem bounds exatos de instância e frustum culling por lote; objetos animados (pedestres/vapor) mantêm sem culling para evitar pop-in.
- Pedestres, LEDs de rua e vapor com refs cacheadas por tile; cores de LED sem novas alocações de Color.
- Vapor High não calcula nem transfere instâncias quando o grupo está oculto em Medium, e é atualizado no retorno a High.
- Testes de bounds, culling, MSAA de tela pequena/grande, bloom, pause/qualidade, clone e regressão no QA122.
- **Não há medição física de FPS; PR Draft, sem merge ou produção.**

## 1.27.140 — QA143: Modo Alto eficiente sem reduzir materiais e arquitetura

- Limite de supersampling por área da tela em qualidade Alta: 3,7 milhões de pixels renderizados no desktop e 900 mil em dispositivos touch, antes da escala adaptativa. Os mesmos modelos 3D, sombras, shader, bloom, iluminação, MSAA e VFX continuam habilitados.
- O DPR é recalculado após resize/orientação de tela; resolução adaptativa reduz pixels sem trocar os materiais e lotes de detalhes Alto.
- Modo Alto selecionado manualmente deixa de alternar silenciosamente para Médio após queda extrema de FPS; Auto mantém o fallback existente.
- Cidade: a atualização visual reutiliza referências dos dois tiles, sem múltiplas buscas recursivas por quadro.
- Painéis comerciais: cores das seis marcas e beacons são pré-calculados e cacheados via WeakMap para cada tile; zero novos THREE.Color no loop de animação.
- Cidade industrial: rotores e grupo de alta qualidade acessados via cache do tile, sem buscas por cena em todo frame.
- Testes para limite de pixels, orientação, pausa, preferência explícita e determinismo das fachadas. Medição de FPS em aparelho físico ainda necessária.
- **PR Draft. Nenhum merge ou publicação em produção.**

## 1.27.139 — QA142: fachadas premium e animação leve de tráfego

- Cidade distante: 42 torres recebem nervuras metálicas anexadas, dois contornos de coroas por torre e seis andares com três janelas independentes. O orçamento permanece nos mesmos 9 batches de instancing: detalhes novos reutilizam os grupos de bridges, crowns e duas luzes de qualidade Alta.
- Em qualidade Média, 84 janelas ocupadas continuam visíveis como na QA141; Alto passa a destacar 756 janelas distribuídas por células e não por faixas contínuas.
- Tráfego urbano: matrizes locais de 22 partes agrupadas cacheadas em WeakMap, sem recomputar transformações por veículo, sem busca recursiva de grupos no loop, sem objeto transitório para posição por veículo.
- Qualidade Média atualiza apenas carros visíveis; ao entrar em Alta, todas as instâncias adicionais são populadas no frame de troca para impedir flashes na origem.
- Física, rotas, números e cores dos veículos, simulação por distância e pause/replay preservados. Sem luzes dinâmicas e sem colisões adicionais.
- Testes QA142 e critérios de benchmark em dispositivo real.
- **PR Draft, sem merge/deploy em produção.**

## 1.27.138 — QA141: fachadas luminosas e grande monumento urbano premium

- Megasestrutura do horizonte com duas torres ocupadas, passarelas suportadas, colunas de luz, fachada frontal e lateral, vigas de suporte, núcleo central e sinalização circular mais detalhados.
- Todas as janelas estruturais e acabamentos foram reagrupados em quatro batches padrão e dois de precisão High, mantendo o anel físico existente: 5 draws no Médio e 7 no Alto, em lugar de dezenas de pequenas malhas independentes.
- Prédios distantes da cidade com duas faixas de janelas realmente iluminadas em cada uma das 42 torres, mesmo no Médio; glazing com acabamento físico claro e emissividade discreta.
- Skyline de fundo do Horizon com faixas existentes de luz visíveis também no Médio, e assinatura central da cidade com janelas modeladas dentro dos 3 meshes já compartilhados.
- Instâncias estáticas, zero luzes dinâmicas adicionais, zero novos colliders, qualidade Alto/Médio mantida; testes automáticos e medições de FPS/dispositivos reais obrigatórias antes de aprovação.
- **PR Draft, sem merge e sem deploy de produção.**

## 1.27.137 — QA140: geologia premium de asteroides, Europa e Netuno

- Asteroides: rocha com fraturas e depósitos minerais esculpidos e pintados na geometria existente; duas variações de material físico, sem criar mais geometrias, instâncias ou draws.
- Europa: cristas das geleiras com fissuras, estratos gelados e contraste de neve dentro dos 35 vértices e cores já existentes; vento congelado invisível não recebe atualização por quadro.
- Netuno: nuvens com gradientes gelados e ondas de altitude nas cores de vértice, reutilizando a geometria, materiais e batches instalados. Sombreamento azul profundo com emissão sutil.
- Navegação: varredura dos obstáculos de asteroides preserva física e usa endpoint reutilizado em vez de objeto temporário a cada frame.
- Testes de orçamento de triângulos/partículas, determinismo, colisões e materiais. FPS em dispositivos físicos ainda não medido.
- **PR Draft apenas para QA. Sem merge ou deploy em produção.**

## 1.27.136 — QA139: anéis premium de Saturno e vistas planetárias sem custo redundante

- Consolidação de três faixas do sistema de anéis de Saturno em shader analítico C/B/A: mesmos efeitos de Cassini, sem três meshes, três materiais ou três draw calls adicionais.
- Mantém a inclinação física dos anéis e a oclusão correta atrás do planeta, sem alterar física ou combate.
- Animações de planetas, nuvens e céu cacheiam referências de cena em WeakMap, sem buscas recursivas a cada quadro.
- Saída hiperespacial pré-calcula o XY de 96 partículas uma vez, atualiza apenas o Z e ignora computação quando invisível.
- Fragmentos de gelo de Saturno pré-calculam suas propriedades estáticas de posição, escala e rotação; o movimento de passagem continua determinístico.
- Tests de redução de draws, clonagem, qualidade e replay. Medições FPS em dispositivo real ainda são necessárias.
- **Somente PR de QA, sem merge ou deploy de produção.**

## QA138 (trilha de gráficos, incorporada à 1.27.143): Marte visual premium com orçamento de render controlado

- Shader de Marte com crateras direcionais, manchas basálticas e terminador mais físico, sem novas malhas, texturas, passes ou amostras de ruído coerente.
- Terreno com faixas eólicas de sedimento calculadas durante a geração de vértices, sem aumentar geometria e sem impacto no loop de render.
- Caches WeakMap das referências do cenário, tempestade e órbita eliminam arrays temporários e buscas recursivas a cada quadro.
- Desliga animações visuais quando a tempestade não está ativa, mantendo exatamente 240 partículas e três bancos de poeira.
- Testes de orçamento, estabilidade, clone e reset. Desempenho de hardware físico ainda deve ser medido.
- **QA sem merge ou deploy em produção.**

## 1.27.135 — QA140: menu RPG radial e pausa tática mobile

- Primeira abertura radial com quatro categorias: Armas, Especiais, Berserk e Utilitários. Ações ficam agrupadas em painel compacto semitransparente e o botão fechado é circular.
- Ao abrir no mobile, a simulação (tempo, movimento, tiros, colisões, chefes, tempestades e dano) é congelada sem interromper a visualização do frame do jogo. Ao fechar, a batalha retoma sem disparo ou boost preso.
- Berserk utiliza progressão, energia e cooldown reais da campanha; a versão de QA continua isolada.
- Fixture do navegador compartilha controlador real do RPG; testes de estados, pausa tática e visibilidade são executados pela CI.
- Candidata em PR, sem merge ou produção até aprovação visual e testes 4/4.

## 1.27.134 — QA136: chefes adaptativos e Marte Premium

- Colisão swept dos disparos hostis, agora baseada no percurso completo do projétil e na caixa compacta da nave ou robô; preserva pods, obstáculos e invulnerabilidade.
- IA local determinística que observa os padrões de movimento/boost do jogador, alterna ataques já existentes e varia de forma limitada um papel de formação dos caças, respeitando avisos e armas destruídas.
- Investidas físicas passam a aproximar parte do boss em direção ao ponto travado no windup, sem perseguição automática após esquiva.
- Interceptores inimigos surgem nos trechos espaciais iniciais de Marte (3–13 s), sem novas ondas durante a reentrada.
- Shader de Marte com cânions, crateras e variações geológicas e três bancos de poeira turbulenta existentes sem novas malhas ou partículas.
- Preview isolado e testes Node/FAST executados; 4 shards Playwright, dispositivo físico e homologação visual pendentes. **Não publicar ou fazer merge sem aprovação.**

## 1.27.133 — QA134: pooling limitado de obstáculos espaciais

- Satélites, cargueiros, destroços e pórticos comuns passam por pool de clones com no máximo três instâncias por tipo e doze no total. O cenário não precisa re-clonar a mesma composição de meshes em cada onda.
- Cada reutilização restaura posição, rotação, escala e visibilidade de todos os componentes. Colisores, geometria, materiais e hardpoints permanecem idênticos.
- Objetos do túnel Europa, reatores, trem, estruturas de chefe e variantes especiais não entram no pool.
- O pool nunca descarta geometrias/materiais pertencentes a protótipos compartilhados; ao encerrar, solta apenas as referências JS retidas.
- Contadores `created/reused/retained/rejected` ficam no snapshot de QA para comparar reutilização real e retenção em dispositivos.
- Testes de reset integral, collider compartilhado, limites, exclusões de hazards e operação sem descarte indevido.
- **Candidata na PR #359, sem merge ou deploy de produção.**

## 1.27.132 — QA133: memória GPU e ciclo de vida explícito

- Diagnóstico no painel Pausa > FPS de geometrias, texturas, programas compilados e heap JavaScript quando disponível; amostragem limitada e diferenças em relação ao início de cada teste.
- Liberação dos três render targets, dois shaders e geometria do quad de pós-processamento quando uma instância do jogo é destruída. Recursos de cena e materiais compartilhados continuam intactos.
- Escopo explícito de propriedade com descarte idempotente, evitando ciclos de vida incorretos e double-dispose.
- Contadores `renderer.info.memory` **não são VRAM em bytes** e heap JavaScript é opcional; ausência de medição aparece como n/d.
- Correções regressivas para voltar do mapa de pré-missão pela tela Press Start e contabilizar taxiports no skyline real, com densidade variável.
- Testes unitários cobrem ciclo de vida, ausência de descarte compartilhado, baseline, pico, crescimento e disponibilidade parcial de memória.
- **Candidata da PR #356, sem merge ou deploy em produção.**

## 1.27.131 — QA132: modelos e shaders premium preparados fora do combate

- Pré-carregamento de caças, tanques, robôs, satélites, naves de carga, destroços e obstáculos pesados dividido em tarefas independentes durante o menu, Mapa da Galáxia e hangar.
- Evita executar a construção de geometria ou a compilação de shaders em callbacks de idle forçados por timeout durante o voo, subchefes, chefes e transições espaciais.
- Se o navegador não oferece ao menos 4 ms livres em uma tarefa idle, o trabalho continua na fila, sem pular modelos nem alterar a sequência de missões.
- Mantém geometria, materiais, hitboxes, quantidade de inimigos e identidade visual premium. Apenas o momento da preparação foi alterado.
- Testes direcionados cobrem limite de idle, transição voo → mapa, processamento ordenado, cancelamento e compilação oculta dos pontos fracos.
- **Candidata da PR #354, empilhada sobre #350, sem merge/deploy em produção.**

## 1.27.130 — QA131: qualidade premium sem travadas de orçamento gráfico

- Alterações de resolução interna adaptativa passam a atualizar somente pixel ratio e render targets. Detalhes PBR, cidade, naves e cenários premium não são reconfigurados em todo ajuste de DPR.
- Redução preventiva de stutter com detecção de p95 alto e frames acima de 50 ms em janelas sucessivas. Um pico isolado não altera qualidade.
- Presets HIGH preservam detalhes de cena primeiro; resolução adaptativa evita degradar geometria prematuramente e não regrava a configuração do usuário.
- Auditoria de FPS local passa a mostrar p99 de frametime e contador de quadros acima de 100 ms, além de p95 e contadores 33/50 ms; sem upload ou coleta de dados pessoais.
- Adaptação dos testes de gameplay WebGL para confirmar o novo mapa de pré-missão antes dos comandos de tiro, boost e controles.
- Testes dedicados para orçamento diferencial, jank recorrente, pico isolado, modo pausado e relatórios p99. É necessário medir frametime em telefone real para confirmar qualquer ganho de desempenho.
- **Candidata na PR #350. Sem merge ou deploy de produção.**

## 1.27.129 — QA130: mapa galáctico antes de cada missão

- O mapa cinematográfico abre **antes do primeiro voo** e após **Continuar** em um checkpoint. Mostra o setor atual e a progressão correta, sem avançar os eventos de gameplay enquanto o jogador consulta a rota.
- Depois da vitória, preserva o fluxo Hangar de melhorias → Mapa → Próxima missão já existente.
- Voltar do mapa antes da fase retorna ao menu, não ao hangar; créditos e checkpoint permanecem intactos. Selecionar visualmente uma missão bloqueada não permite pulá-la.
- Rótulos próprios de pré-missão em português, inglês e espanhol. Entradas do Developer Lab ignoram o mapa de pré-missão para facilitar os testes.
- Testes Node e Playwright de missão 01, checkpoint, rota de dez setores, botão lançar, voltar ao menu e mobile paisagem/retrato, com screenshots.
- **Candidata apenas na PR #349, nenhuma alteração implantada em produção.**

## 1.27.128 — QA129: mapa galáctico cinematográfico fiel ao conceito

- Dez miniaturas cinematográficas extraídas do conceito visual aprovado, unificadas em um único atlas WebP de 10,3 KB, incorporado ao build offline. Cada fase tem seu quadrante exclusivo; SVGs QA128 continuam de fallback.
- Cards continuam reais, selecionáveis e conectados à progressão da campanha, com neon, chamfros HUD, menta para concluído e âmbar para a próxima missão.
- Nebulosa, estrelas, horizonte da Terra e nave dos Five Cats adicionados em CSS decorativo, sem objetos WebGL ou impacto nos controles de gameplay.
- Mantido o design system Nova Wing (Chakra Petch / Barlow Condensed, azul-marinho, ciano/menta e laranja).
- Teste de integridade do atlas, 10 quadrantes, missão ativa e bloqueio da missão futura; correção de teste desktop que aplicava requisito de sticky CTA exclusivo do mobile.
- **Candidata isolada na PR #348, sem merge ou deploy de produção.**

## 1.27.127 — QA128: mapa galáctico premium interativo

- Substituição da grade simples do pós-missão por um mapa conectado dos dez setores, com rota ciano, nós numerados e cores distintas para missões concluídas, próxima missão e futuras.
- Dez cenários SVG próprios (cidade, Marte, destroços, nave-mãe, dados, gelo, núcleo púrpura, Saturno, Órion e Marvin), sem download externo nem custo adicional de WebGL.
- Cartões interativos de reconhecimento: é possível ler briefing, ameaça e chefe de qualquer destino; selecionar fase futura não altera os desbloqueios ou o alvo de lançamento.
- Cabeçalho e HUD Nova Wing / Five Cats, progresso real, barra acessível, layout mobile com safe areas e suporte a movimento reduzido.
- QA128.1: navegação compacta em paisagem, ações de voltar/iniciar fixas durante a rolagem em retrato e textos de inteligência do setor traduzidos para PT, EN e ES; verificações Playwright mobile e testes de idioma.
- Testes de dez setores, legibilidade/markup, assets offline e proteção da progressão; 5/5 testes direcionados no workflow de build.
- **Candidata isolada da tela após a missão. Nenhum merge ou deploy em produção.**

## 1.27.126 — QA127: identidades visuais premium de inimigos

- Caças perseguidores, interceptadores e bombardeiros recebem silhuetas distintas com placas de carenagem, entradas de ar, aletas, blindagem e módulos de armas específicos.
- Tanques e walkers ganham variações de blindagem visual coerentes com sua função. O modelo base, pontos de disparo e volumes de colisão não mudam.
- O acabamento é renderizado em **uma única malha instanciada adicional por inimigo** com geometrias e materiais compartilhados, em vez de múltiplas novas malhas e draw calls.
- QA de composição de seis famílias de variantes, instancing, integridade dos hardpoints e segurança do modelo do jogador.
- O teste de impacto de VFX da cidade foi atualizado no pipeline QA122 a QA126 para a composição premium real de 9 componentes e quatro nuvens de poeira.
- **Candidata isolada, sem merge/deploy em produção.**

## 1.27.125 — QA126: combates na subida e aliados cinematográficos

- Quatro saídas de apoio dos Five Cats com entrada de longe, escolta e saída em curva tangencial. Introdução e Overdrive também passam a entrar e se afastar de forma animada, sem oclusão repentina.
- Fase 1: formações aéreas com caças perseguidores, interceptadores e bombardeiros durante o trecho intermediário da subida atmosférica (8s a 35s de atmosfera), respeitando o BOOST e a cena do trem.
- Variação dos inimigos de solo (tanques, robôs e mechas voadores), até uma patrulha de mecha voador durante a ascensão e limite ativo de naves por dificuldade.
- Inimigos aéreos ajustam altura ao jogador; continuam usando as carenagens e superfícies premium já disponíveis para as três classes.
- Testes para trajetórias de aliados, continuidade e lógica das ondas; validação visual e FPS em hardware físico continuam exigidos.
- **Somente candidata, sem promoção a DEV/HML/main ou produção.**

## 1.27.124 — QA125 performance espacial (experimental)

- Pré-carregamento gradual dos modelos `satellite`, `carrier` e `debris` em slots ociosos para evitar construção do primeiro obstáculo no frame de chegada ao espaço.
- Precompilação assíncrona de materiais por meio do shader-prewarm existente, com cancelamento no teardown e fallback de agendamento.
- Testes unitários de fila, deduplicação, cancelamento e recuperação de falhas. Medições FPS/frametime em dispositivo real ainda necessárias.
- PR empilhada #341 sobre a #340; **sem publicação em produção**.

## 1.27.123 — Candidata QA124 (sem promoção)

- QA124 (PR #340): chefe final depende do encerramento do subchefe, intervalo de recuperação de 8 segundos e aviso de aproximação de 3,5 segundos.
- Saída do subchefe fora da tela libera corretamente a sequência; testes QA sem inimigos preservam a progressão.
- Testes de regressão da ordem e do tempo; CI, WebGL real e FPS em smartphone ainda exigidos.
- **Candidata isolada, não publicada em produção.**

## 1.27.122

**QA122 Cidade Premium 4.1 (candidata, sem merge)**

- Fase 1: preenchimento funcional de ruas e espaços entre prédios com calçadas, baias de serviço, vitrines de térreo, quiosques, luzes de orientação, bancos e jardineiras.
- Visual urbano reduz rosa e ciano dominantes por grafite, concreto, vidro, metais quentes e âmbar discreto; preservadas as cores de combate, efeitos e HUD.
- Lua rachada aparece no horizonte urbano com fissuras ramificadas e se oculta antes da transição à Lua orbital real.
- Novo módulo `city-122-street-infill.js` com seis lotes instanciados por trecho, quatro Medium, dois adicionais High, sem hitboxes e com segurança de lotes comerciais e envelope de voo.
- QA direcionada: 4/4 testes WebGL desktop/mobile, orçamento City40 preservado, geometria extra de 2,21% desktop e 1,91% mobile. Gate FULL e homologação manual ainda necessários.
- A versão 1.27.122 permanece somente em PR isolado, sem deploy de produção.

## 1.27.121 — Candidata premium integrada, homologação manual pendente

- QA107 a QA109: coerência urbana, ancoragem de objetos, ascensão orbital e colisores de destroços físicos.
- QA110 a QA117: outdoors genéricos, fachadas PBR, detalhamento urbano, plasma/tiros e maior densidade de inimigos na primeira fase.
- QA118: grading e geometria premium com otimizações de renderização nas dez fases.
- QA119: geologia de Marte, cavernas de asteroides e cristas glaciais de Europa.
- QA120: nave-mãe, motores e hangares, frotas de Saturno, estruturas de Órion e fortificações de Titã.
- QA121: nuvens e estruturas atmosféricas esculpidas de Vênus e Netuno.
- Integrados Control Center e monitoramento de release a cada 30 minutos. DEV e HML publicados com o mesmo bundle da candidata.
- Evidência: PR #333 incorporada à release #319; CI Node, quatro shards Playwright e verificações de browser aprovadas, sem dispensar a homologação visual e física no celular.
- **Produção não autorizada:** avaliação manual de jogabilidade, áudio, FPS mobile e rollback continuam pendentes.

## 1.27.120 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.119 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.118 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.117 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.116 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.115 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.114 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.113 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.112 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.111 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.110 — Candidata em preparação

- Candidata não homologada; preencher entregas e evidências antes da publicação.

## 1.27.109 — Candidata em preparação

- QA109: separar prédios e estruturas urbanas por zonas de ocupação; ancorar sinais, holofotes e plataformas; testes geométricos e visuais. Homologação e CI FULL pendentes.

## 1.27.108 — Candidata em preparação

- QA107/QA108: cidade mais coerente na ascensão orbital, torres distritais sem interpenetração com edifícios-base e colisão de destroços limitada à geometria visível.
- Control Center responsivo para status público de PRs, CI da main, Pages e releases; monitor GitHub Actions 30 minutos com alertas deduplicados.
- Candidata integrada com gates CI FULL, visual desktop/mobile e autorização de produção pendentes.

## 1.27.107 — Candidata em preparação

- QA107: torres distritais respeitam volumes ocupados da cidade; solo, edifícios e primeiro plano desaceleram juntos durante a ascensão orbital. Testes de regressão incluídos. Revisão visual High/Medium e gates browser pendentes.

## 1.27.106 — Candidata em preparação

- Cancelamento seguro de multi-lock ao liberar controles, perder foco ou pausar. Regressão determinística incluída. Candidata pendente dos gates browser e homologação.

## 1.27.105 — Candidata em preparação

- QA105: subchefe obrigatório após percurso de obstáculos da fase 3, bloqueio do chefe principal até o encontro, teste automatizado do cenário de subchefe. Validação completa da campanha e QA visual pendentes.

## 1.27.104 — Candidata em preparação

- QA104: fenda física para GIRO segurado na fase 3, projeção do casco real, blocos minerais e dentes com rotas alternativas, frenagem no contato e recuperação contínua após avaria/transformação. Validação visual e homologação pendentes.

## 1.27.103 — Candidata em preparação

- QA P0-A: entrada da fase 3 com boca, garganta rochosa e caverna conectadas espacialmente; avanço compartilhado com a velocidade do cenário, sem ampliação artificial. Reinício restaura rotações. Hold-giro, obstáculos e traseiras dos chefes permanecem em tarefas separadas. Homologação visual pendente.

## 1.27.102 — Candidata em preparação

- QA: novos detalhes industriais e heliportos nos telhados, elevadores de manutenção animados, placas de serviço e exaustão leve em High; física e câmera previamente homologadas preservadas; validação WebGL pendente.

## 1.27.101 — Candidata em preparação

- QA: fade local dos viadutos que obstruem a câmera, mantendo suas colisões físicas e o voo totalmente livre; testes browser e visual pendentes.

## 1.27.100 — Candidata em preparação

- QA: viadutos superiores visíveis e sólidos na rota, alcance vertical estendido, teste determinístico do subchefe sem renderizações WebGL redundantes; homologação pendente.

## 1.27.99 — Candidata em preparação

- QA em desenvolvimento: liberdade vertical, volumes físicos dos viadutos e trilho transversal, destroços sólidos e etiqueta BLINDADO menos intrusiva; testes completos pendentes.

## 1.27.98 — Candidata em preparação

- QA da fase 1: colisão real em placa, carro e 7 fragmentos visíveis, CCD XYZ, posições que exigem desvio, destroços orbitais aleatorizados e ISS orbitando brevemente a Terra; homologação WebGL pendente.

## 1.27.97 — Candidata em preparação

- QA cockpit e relay: módulo atual da nave não sobrepõe o robô após troca, lock e cooldown reiniciam com o novo chassi e a nave avariada preserva pintura escolhida. Testes browser ainda necessários.

## 1.27.96 — Candidata em preparação

- Cockpit Five Cats com patas por piloto, telemetria real, radar e troca de comandante/nave; avaria retira a nave, não mata o gato. Habilidades e classes passam a impactar dano, velocidade e defesa; QA pendente.

## 1.27.95 — Candidata em preparação

- QA integrada 1.27.95: corrigidos hangar/QA compactos, direção do DASH e regressões do navegador, preservando todos os setores e o ritmo orbital. Homologação pendente.

## 1.27.94 — Candidata em preparação

- União das linhas completas de fases 1–10, boss, Europa, Saturno, HUD, áudio e mecânicas v1.27.93 com Mecha Premium, física da cidade e Marte v1.27.69. Homologação ainda pendente.

## 1.27.93 — Fase 1: ritmo do trem, boost e órbita (QA)

- Encerrada a sobreposição de base e subchefe com trem e travessia atmosférica.
- Entrada de combate somente após recuperação orbital e com subchefe/base em momentos distintos.
- Super Boost continua obrigatório; fases 2+ preservadas. Homologação manual pendente.

## 1.27.92 — Fase 1: áudio de destruição e HUD limpo (QA)

- Sons próprios da placa, veículo, fachada e trem; explosões não duplicam efeitos genéricos.
- Somente um aviso textual localizado PT/EN/ES no momento do desvio do trem.
- Sequência, colisões e Super Boost preservados; homologação manual e CI completo pendentes.

## 1.27.91 — Fase 1: efeitos de impacto e desvio do trem (QA)

- Poeira, faíscas e ondas de choque no asfalto após queda da placa, veículo e fachada.
- Trem avariado com descargas no trilho e indicação discreta da faixa segura.
- Sem novos colliders ou mudanças na progressão, demais fases preservadas; homologação visual pendente.

## 1.27.90 — Destroços no chão da cidade (QA)

- Corrigidas placa, carro, torre e fragmentos que penetravam a via após girar e cair.
- Explosões e fumaça agora se originam no contato real com a rua.
- Testes de altura e física visual em diversos instantes; demais fases e boost preservados.
- Produção inalterada, homologação visual ainda pendente.

## 1.27.89 — Cidade sob ataque e trem avariado (Fase 1, QA)

- Outdoor, carro voador e fachada desmoronam em ordem cinematográfica, sem bloquear o centro.
- Trem pendurado com rota segura à direita e colisão apenas após a queda.
- Ascensão orbital com Super Boost preservada; suíte automatizada e homologação visual pendentes.

## 1.27.88 — Fissura do túnel glacial (QA)

- Rachaduras 3D progressivas antes do rompimento, mantendo a colisão física até o impacto.
- Fragmentos de gelo com impulso lateral e queda, e testes de alerta e ruptura dentro do jogo.
- Homologação visual pendente; produção inalterada.

## 1.27.87 — Europa: validação ponta a ponta do túnel (QA)

- Atalho de QA para a ruptura do túnel na fase 6, reutilizando o gameplay real.
- Testes automatizados da parede intacta, rompimento, destroços, entrada de inimigo e saída para superfície.
- Sem alterações em produção; homologação visual no celular real pendente.

## 1.27.86 — Europa: túnel e superfície gelada (QA)

- Fase 6: piso do túnel sem z-fighting; quebra física de parede com destroços e entrada coerente de inimigo.
- Lua e globo orbital desaparecem na transição de superfície, com névoa azul e cenário glacial detalhado.
- Testes de piso, colisão, estado da superfície, regressão do Colosso e telas retrato/paisagem.
- Homologação em celular físico pendente; produção inalterada.

## 1.27.85 — Ataques físicos do Colosso Glacial (QA)

- Garra telescópica física na área real de impacto; pinça bilateral e martelada unilateral em coreografias distintas.
- Corpo estável durante golpes, radar ancorado na garra e geradores destruídos interrompendo o braço correspondente.
- Validação em celular físico pendente; produção inalterada.

## 1.27.84 — Colosso Glacial mais próximo (QA)

- Fase 6: profundidade ajustada de -205 para -160 e lente retrato de 98° para 88° sem alterar escala, colisões ou órbita.
- Testes de presença visual, clearance e câmera em retrato/paisagem. Homologação em celular físico pendente.

## 1.27.80 — Europa Boss Clear Arena · QA

- Colossus da fase 6 mantém a geometria inteira acima do **piso glacial rebaixado**, com margem dinâmica e chefe enquadrado no centro da tela, evitando tanto o atravessamento do gelo quanto a aparição do modelo acima da câmera em mobile.
- Os 60 cristais próximos do corredor deixam de cruzar a frente do chefe no combate; glaciares e atividade de fundo são afastados sem perder qualidade visual.
- Arena mais limpa para mira, canhões, radar, tiros, pontos fracos e órbita 360; desativa nave-mãe genérica apenas em Europa.
- Testes unitários de clearance, cenário preservado e retorno de cena, além de Playwright real de fase 6 e regressão de outros chefes em mobile/desktop.
- Sem mudanças na física dos disparos ou progressão; somente QA e inspeção física pendente.

## 1.27.79 — Elite Boss Counterplay 1.0 (QA)

- Europa: a onda de impacto agora prepara e projeta seis estacas visuais de gelo, enquanto a pinça criogênica mantém seu próprio padrão de esquiva e colisão.
- Hydra: ataque exclusivo de duas cabeças em fase avançada, com origem física dupla e zona horizontal de dano no radar, cancelado se uma bateria for destruída.
- Ômega: quando uma arma lateral é destruída, passa a usar o tentáculo sobrevivente; sem as duas armas passa a disparar do núcleo, nunca de um braço inexistente. Radar aponta para a peça real.
- Marvin: defesa reativa da retaguarda com jato das turbinas visível e esquiva por altitude; mantém contrajogo de robô, boost e flancos.
- Física de dano do radar igual à zona real, alvo travado durante o aviso, sem mover pontos fracos ou alterar chefes/fases já aprovados.
- Testes Node para quatro chefes e Playwright de lutas reais, QA isolada, sem aprovação de produção.

## 1.27.78 — Boss Shot Readability 2.0 (QA)

- Canhões de dez chefes com boca física de alto contraste, halo de preparação proporcional à carga e flash luminoso quando o canhão dispara.
- Projéteis de chefes agora exibem ligação luminosa temporária de até 0,42 segundo entre o ponto real de saída e o projétil; conexão reutilizada com pooling e removida depois do disparo.
- Materiais, projéteis, colisões, dano, homing, velocidade, limite de projéteis e cadência preservados. Baterias destruídas não brilham nem disparam.
- Testes unitários validam alinhamento de bocal, flash, reciclagem de projéteis e duração do efeito. Playwright captura tiros reais de Europa e Ômega.
- Avaliação visual no iPhone físico e FPS Alto/Médio permanecem obrigatórios antes de produção.

## 1.27.77 — Boss Tactical Identity 1.0 (QA)

- Rok: convergência de duas asas e investida frontal, com fuga por altitude ou lateral.
- Stingray: tesoura vertical das asas e ferrão, com animações específicas e rota segura pelo radar.
- Carbide: broca frontal ou varredura transversal; a própria broca inclina na preparação.
- Orion: pulso gravitacional circular ou faixa estreita da íris, selecionados conforme órbita/altitude.
- Radar compartilha geometria de colisão real com os oito golpes exclusivos e origem física do modelo, preservando o alvo travado no windup e as janelas de contra-ataque.
- Testes Node e Playwright para quatro lutas reais, sem alterar Devastador, Phoenix, Europa, Hydra, Ômega, Marvin ou as baterias da v1.27.76.
- QA apenas; falta homologação visual e desempenho em iPhone físico.

## 1.27.76 — Boss Weapon Readability 1.0 · canhões e tiros legíveis (QA)

- Dez identidades de cor para projéteis dos chefes, com rastros luminosos e cabeça maior, usando a mesma física, dano e velocidade de antes.
- Bocais reais das duas baterias de cada chefe e do canhão emergencial: geometria mais marcada, aros, indicador de carga e flash a cada disparo real.
- Destruir gerador desativa a arma; núcleo só acende depois que as duas baterias foram desativadas. Muzzle, flash e posição de tiro compartilham a mesma transformada física.
- Contraste das famílias de projétil sem reescrever a IA nem perder a estratégia de flancos, radar e pontos fracos já aprovada.
- Testes Node de bocais e pool, imagens reais de combate via Playwright desktop/mobile, especificação P1 por chefe; QA isolada, sem merge de produção.

## 1.27.75 — Ômega acompanha os dois flancos após exposição sustentada (QA)

- Na fase 8, o Ômega passa a reconhecer o flanco esquerdo e o direito, além da retaguarda: após 1,8 s de permanência em ângulo igual ou superior a 75° da proa, gira apenas o casco gradualmente para encarar a nave.
- Aproximações rápidas e retorno à frente reiniciam a percepção; a área frontal não dispara perseguição. Velocidade de rotação limitada e menor durante o ataque.
- Preservados a órbita 360° da nave, o cenário e Saturno imóveis, os pontos fracos, os ataques travados e a correção dos botões RPG/ORBITAR da v1.27.74.
- Novos testes Node dos dois flancos, atraso, reset e ângulo frontal. Testes browser e homologação visual ainda necessários.
- QA isolada; não publicar em produção sem aprovação.

## 1.27.74 — RPG mobile fecha e órbita permanece acessível (QA)

- O painel RPG preserva o botão de abertura/fechamento no topo; somente o conteúdo tático é expansível/rolável.
- Removida a regra que ocultava os comandos ORBITAR quando o RPG estava aberto.
- Iniciar órbita por toque também recolhe o RPG sem perder a pressão do botão. O início de um novo chefe sempre recolhe o painel.
- Playwright: regressões nos viewports mobile 390x844, 320x568 e 844x390; preserva a órbita real da nave.
- QA isolada, sem mudanças na arte do boss, mecânicas, saves ou produção.

## 1.27.73 — Ômega: giro após retaguarda sustentada, Saturno estático (QA)

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.72 — Saturno Cassini + Couraçado Ômega 4.0 (QA)

- Saturno em paleta de cores naturais inspiradas em imagens Cassini NASA/JPL: nuvens suaves amarelo-creme e bege, divisão de Cassini escura, anéis em tons contidos de gelo e poeira.
- Correção geométrica: anéis no plano equatorial do planeta, planeta e anéis inclinados como um conjunto, oclusão real atrás da esfera; evita desenho de discos independentes.
- Fase 8: Couraçado Ômega persegue angularmente a órbita do piloto com atraso e velocidade limitados. A visão traseira aparece imediatamente ao orbitar e o chefe tenta virar-se progressivamente, sem teleporte de frente.
- Moveset conforme direção e modo: mordida frontal com mandíbula, garras de flanco, braços em pancada e tentáculos de interceptação pela retaguarda; telegraph e dano seguem intent travado.
- Duas peças destrutíveis reais recebem sinalização azul quando blindadas, âmbar após contato e amarela quando vulneráveis; mensagem no HUD explica o flanco ou costas. Radar usa ângulo físico atual do casco, não ângulo teórico.
- Preservados Terra, cena 4 de sabotagem, demais chefes, save, câmera e economia de projéteis. Regressões Node contra giro instantâneo, falso ponto fraco, geometria anelar e animações.
- QA isolada. Requer CI Node/Playwright 4 shards, inspeção visual no iPhone e FPS Alto/Médio antes da integração.

## 1.27.71 — Saturno: travessia coreografada pelos anéis (QA)

- Fase 8 em cinco trechos: aproximação orbital, anel externo, campo denso de gelo, divisão de Cassini e bloqueio do Couraçado Ômega. Rótulos do HUD acompanham a região percorrida.
- A intensidade visual do gelo aumenta e diminui para abrir a arena do chefe, com **o mesmo número de meshes/instâncias** da 1.27.70.
- Meteoros de gelo com colisão só aparecem durante a travessia e a passagem pela Cassini; abertura e arena de chefe ficam sem sucata.
- Testes de fase, determinismo, budget de draw calls e checkpoints de navegador desktop/mobile. Sem alterar Terra, controles, progressão ou IA do chefe.
- QA isolada: FPS físico e avaliação estética ainda necessários.

## 1.27.70 — Saturno: batalha orbital nos anéis de gelo (QA)

- Fase 8 passa a ser combate orbital junto a Saturno: entrada curta de 8 segundos, sem transição genérica atmosférica; o planeta permanece em quadro inclusive no mobile.
- Saturno redesenhado com faixas gasosas em múltiplas frequências, sombra sutil dos anéis e disco anelar com divisão de Cassini, mais detalhe radial e cores em camadas. O shader também aprimora a definição dos outros gigantes e luas sem tocar a Terra.
- Removidos sete cascos destruídos repetitivos e reduzida a frota decorativa. Duas camadas instanciadas de gelo orbital se movem em diferentes velocidades; a nave atravessa a região dos anéis, sem arcos artificiais no corredor.
- Meteoros de gelo sólidos e destrutíveis substituem sucata/satélites genéricos na fase 8, mantendo os mesmos controles, combate, câmera e chefe Couraçado Ômega.
- Qualidades Alto/Médio preservadas: partículas extras de gelo apenas em Alto; sem novos timers, storage, saves ou métricas falsas de FPS.
- Candidata QA: CI Node/Playwright e verificação visual/FPS Alto/Médio em celular físico antes de integração.

## 1.27.69 — Evidência FPS reproduzível por fase e preset (QA)

- Relatório de FPS explicita fase, perfil de qualidade selecionado e versão do build capturados ao iniciar medição.
- Ao trocar manualmente entre Alto, Médio e Auto, ambas as amostragens são invalidadas: evita misturar frames/triângulos de perfis diferentes.
- Evidências continuam somente na memória local, copiadas pelo jogador, sem dados de identificação nem telemetria externa.
- Testes Node de contexto/localização e Playwright do reset de medição durante opções.
- Sem alteração na física, chefes, controles ou qualidade gráfica em si. Candidata QA, não produção.

## 1.27.68 — Europa Combat 4.0: onda de gelo e pinça criogênica (QA)

- Colosso de Europa (fase 6): onda de gelo exige esquiva vertical; pinça criogênica exige deslocamento lateral. Alternância reage à altitude e modo robô.
- Telegraph físico com alvo travado durante windup; radar e dano compartilham a mesma área horizontal ou vertical.
- Três meshes e dois materiais visuais reutilizáveis, sem novos colisores, projéteis ou timers.
- Fases 1–4, mecânicas da Fênix e coordenadas de baterias/pontos fracos preservadas.
- Somente QA: CI completa, testes visuais e FPS mobile antes de integração.

## 1.27.67 — Phoenix VFX: telegraph físico com custo controlado (QA)

- Núcleo solar e cone de plasma indicam mergulho; duas asas sinalizam varredura antes da colisão.
- Quatro meshes leves, duas materiais aditivas, sem partículas novas, colisores ou alocação por frame.
- Efeitos sincronizados com o ataque existente e desligados no estado de manobra; fase 4 preservada.
- QA: testes Node, Playwright 4 shards, preview e validação visual mobile antes de produção.

## 1.27.66 — Phoenix Combat 4.0: golpes solares físicos (QA)

- Fase 5 (Vênus): mergulho de plasma quando piloto está alto/impulsionando e varredura horizontal quando voa baixo; zonas de perigo travadas no início do aviso.
- Radar usa a mesma área de colisão das duas novas manobras; sair da região evita dano real, com sinalização e recuperação.
- Preservados ataques e gameplay aprovados das fases 1–4, incluindo sabotagem da Devastador.
- Candidata QA isolada; CI FULL, visual desktop/mobile e teste físico pendentes antes de integração.

## 1.27.65 — Worlds 2.1: ritmo e silhueta próprios por setor (QA)

- Dez ambientes agora têm silhuetas e padrões de movimento distintos nas duas camadas de profundidade; nenhum é apenas recoloração da mesma forma.
- Dois draw calls por tema, contagens Alto/Médio preservadas, sem adicionar alvo, obstáculo ou colisão.
- Testes de assinatura por planeta, corredor central livre, determinismo e troca de qualidade.
- Candidata isolada em QA; confirmar visual em desktop/mobile e impacto FPS antes de integrar.

## 1.27.64 — Controles Mobile 3.3: ergonomia de tiro e boost

- TIRO e BOOST como ações principais do polegar direito, adjacentes no arco inferior; hitboxes maiores, sem sobreposição em retrato e paisagem.
- Ações secundárias acima, suporte canhoto preservado e SUPER BOOST no mesmo comando.
- Testes de geometria das sete ações e regressão do arco, mais preview isolado.
- Apenas candidata QA: não promover sem CI completa, Playwright mobile e validação real de multi-touch.

## 1.27.63 — Candidata de QA: reator em órbita e cenários vivos

- Fase 4: apresentação da nave e câmera orbitando o reator estacionário, com salão fixo; colisões e tiros preservados no referencial de gameplay.
- Dez fases: segundo e terceiro planos animados, qualidade Alto/Médio e objetos exclusivamente visuais.
- Dez chefes: mecanismos e blindagem articulados sem mudanças de hitbox ou origem dos disparos.
- Apenas QA: Playwright FULL, testes visuais desktop/mobile e aceite ainda são exigidos antes de produção.

## 1.27.62 — Candidata em preparação

- Nave: GIRO de 90° enquanto Q/E/Z ou toque são segurados; toque curto mantém giro defensivo de 360°.
- Robô: dash lateral com gasto de energia, cooldown, jato direcional e núcleo luminoso duplo no boost.
- Correção de colisão do dash nas paredes do asteroide e aumento da cobertura Node/Playwright.
- Alvos hostis destrutíveis e redução de escala de nave/robô preservados da candidata anterior.
- Exclusivo para QA: não publicar sem CI completa, Playwright e aceite visual mobile.

## 1.27.61 — Candidata em preparação

- Planetary Visual Polish: estabilização de cenários, mapa de Marte e regressões do menu e Boost no browser QA; sem alterar produção.

## 1.27.60 — Candidata em preparação

- Planetary Visual Polish: estabilização de cenários, mapa de Marte e regressões do menu e Boost no browser QA; sem alterar produção.

## 1.27.59 — Candidata em preparação

- Planetary Visual Polish: marcos próprios para cada planeta, testes WebGL e otimização Alto/Médio, sem alterar produção.

## 1.27.58 — Candidata em preparação

- Planetary Journeys: chegada e escape cinematográficos específicos por destino, sem alterar produção.

## 1.27.57 — Candidata em preparação

- Marte 4.3: névoa de areia animada e seletor de fases acessível no preview QA. QA visual e browser ainda dependem de execução.

## 1.27.56 — Candidata em preparação

- Marte 4.3: troca dos anéis da reentrada por névoa de areia animada. QA visual e browser ainda dependem de execução.

## 1.27.55 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.54 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.53 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.52 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.51 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.50 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.49 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.48 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.47 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.46 — Graphics 3.8 / arco meia-lua, SUPER BOOST e revelação orbital (QA)

- Arco anatômico mobile escalonado com botões não sobrepostos >=60px, FIRE maior e BOOST legível. Durante a saída orbital, botão muda para SUPER BOOST dourado com aviso, aceleração elevada e gasto de energia obrigatório; depois retorna ao normal.
- Cidade desaparece até 0,73; intervalo somente céu escurecendo, estrelas e névoa; Terra só surge depois de 0,855, seguida de Lua craterizada e Sol. Nenhuma cidade e planeta podem coexistir visualmente.
- 410 unitários e 3 testes Playwright mobile de preparo passaram. CI final e homologação Galaxy S21 pendentes. PR #199 draft sem promoção à produção.

## 1.27.45 — Mobile Controls 3.1 / BOOST, ergonomia e Arcade (QA)

- Corrigidos posicionamentos absolutos de BOOST e TIRO e consolidada a distribuição em meia-lua com hit targets mínimos 60×60px e LOCK do mecha sem sobreposição. Joystick responsivo (88/102/128/91px) e órbita 12px acima.
- Arcade 2D volta a esconder BOOST quando desabilitado; testes WebGL aceitam resolução adaptativa sem cortar canvas. 405 testes unitários e 10 Playwright direcionados passaram. QA final em shards e aceite no S21 pendentes. PR #198 draft, produção intacta.

## 1.27.44 — P0 Mobile BOOST / correção definitiva do conflito CSS (QA)

- Corrigida disputa de especificidade entre CSS antigo (`position:relative` para BOOST/TIRO) e controles novos em meia-lua (`position:absolute`). Os botões permanecem em posições absolutas, com alvos clicáveis corretos e sem sobreposição.
- Evidência: 405 unitários e 2 testes Playwright mobile, cobrindo BOOST com LOCK, posição computada absoluta, `elementFromPoint`, 320×568/390×844/844×390 e tela Options. Validação física no S21 e os shards completos ainda são pendências. PR #198 draft, sem promoção a produção.

## 1.27.43 — Cidade 3.0 / BOOST, Matrix e Options compacto (QA)

- Corrigida visibilidade e captura de toque do BOOST no celular, inclusive no mecha com LOCK, mantendo alvos de 60px em portrait e transparência configurável sem ocultar botões críticos.
- Cidade em verde/ciano e grafite mais elaborada: +janelas em Médio, fachada variada, trechos danificados com andaimes, passarelas com piso/guarda-corpos conectando prédios e plataformas de táxis animados, com grupos instanciados e LOD.
- Options reorganizado numa tela compacta sem scroll, idioma visível como dropdown e manutenção das 12 configurações/salvamento. 405 testes unitários aprovados; testes de navegador e aceite de FPS/ergonomia do Galaxy S21 pendentes. PR #196 draft.

## 1.27.42 — Graphics 3.7 / NOVA-7, mecha e controles em meia-lua (QA)

- NOVA-7 visualmente maior (1,05→1,11), com 24 detalhes instanciados de carenagem rasa, frisos e LEDs, preservando a silhueta clean. Robô passa a 1,04 de escala (corrigida uma instrução antes comentada), com detalhes mecânicos de peito/pernas e acabamento articulado das duas armas.
- Controles touchscreen com áreas em arcos inferiores, 55% opacos em repouso e 94% ao pressionar; sete botões acomodados inclusive o LOCK do robô, joystick esquerdo, TIRO/BOOST direitos, safe areas e alvos ≥48px.
- 403 testes unitários passaram; browsers e homologação de ergonomia/FPS em Samsung Galaxy S21 pendentes. PR #195 draft, sem promoção a produção.

## 1.27.41 — Graphics 3.6 / Reflex Boost e tiro luminoso seletivo (QA)

- Clarões de disparo e reflexos emissivos locais na fuselagem da NOVA-7 e nos canhões e peito do mecha, inclusive tiros carregados e de precisão. Mobile sem bloom pesado; desktop Alto pode usar uma luz pontual temporária.
- Reflex Boost ativado via SHIFT/BOOST sob ameaça de 4 projéteis próximos: 1,55s de ataque hostil a 38% de velocidade, esquiva 40% mais rápida, energia extra 14 (mínimo 45) e cooldown 9s. Não interfere no BOOST obrigatório da fase 1.
- Indicador REFLEX junto ao botão de BOOST, sem invadir gameplay. 400 testes unitários aprovados em validação isolada; revisão de FPS, browsers e homologação humanas pendentes, PR #194 draft.

## 1.27.40 — City 2.9 / Orçamento de GPU mobile e drones detalhados (QA)

- Dispositivos touch e desktop Médio renderizam a cena 3D diretamente, evitando três passes de bloom e buffers offscreen por frame. Desktop Alto preserva o visual cinematográfico.
- Diagnóstico de FPS agora inclui chamadas de desenho, triângulos e passes de pós-processamento quando disponíveis no renderizador.
- Drones de serviço com fuselagem, asas, propulsores e compartimento de carga mais detalhados, mantendo dois batches GPU instanciados por trecho.
- 395 testes unitários passaram em workspace de QA; browser, FPS medido no S21 e homologação visual pendentes. PR #193 draft sobre #192.

## 1.27.39 — City 2.8 / FPS adaptativo e trânsito urbano realista (QA)

- Proteção de desempenho medida durante o gameplay, com resolução renderizada ajustável, downgrade de Alto para Médio se necessário e limites iniciais mais econômicos em aparelhos touch como Galaxy S21; as escolhas salvas permanecem intactas.
- Carros terrestres, táxis aéreos e naves agora apresentam rodas, acabamento e propulsores realistas em malhas combinadas por tipo; mais 12 drones de serviço animados (6 em Médio) em cada trecho da cidade.
- Novos testes de FPS adaptativo, Pause, qualidade gráfica, integridade de geometria, trajetórias e orçamento de draw calls. Candidata PR #192 para validação em S21, sem promoção de produção.

## 1.27.38 — Graphics 3.4 / NOVA-7 futurista clean e mecha (QA)

- Revertido o excesso de carenagens e pods do fighter na 3.3, preservando a silhueta anterior. Frisos discretos na fuselagem, entradas de ar compactas e motores refinados com anéis, aletas e núcleos luminosos.
- NOVA-7 principal com aumento visual de 5% sem alterar raiz física do jogador; mecha um pouco maior, com acabamento e turbinas mais elaboradas, sem modificar o rig de combate.
- 386 testes unitários passaram na candidata; validação de navegador, FPS e homologação visual pendentes. PR #191 draft sobre #190.

## 1.27.37 — Graphics 3.3 / Fleet Detail Pass (QA)

- Modelos 3D aprimorados da NOVA-7, mecha, inimigos aéreos/terrestres, dez chefes e dez subchefes: carenagens, placas de blindagem chanfradas, entradas de ar, turbinas, reatores e partes mecânicas adicionais.
- Tráfego da Cidade 2.7 passa a ter cabine e capô aerodinâmicos reais, mantendo a movimentação GPU instanciada (19 batches por trecho).
- Novos testes de geometria, pintura, rig, geradores dos chefes, hitboxes e orçamento de desenho.
- PR #190 draft sobre #189, sem homologação humana, sem promoção de ambientes e sem integração automática da PR GLB #187.

## 1.27.36 — City 2.7: comércio urbano e saída orbital cinematográfica (QA)

- Incluídos três shoppings futuristas, 16 lojas com fachadas distintas, praças e sinalização, e megaconstrução ao fundo com ponte, torres e anel.
- Terra procedural, Lua e Sol com flare aditivo aparecem gradualmente após o BOOST, enquanto cidade e trilhos recuam no enquadramento; a travessia atmosférica permanece em 38 segundos.
- Renderização otimizada com instancing e detalhes por perfil Médio/Alto. Testes de progressão, visibilidade, limites de corredor e isolamento de setores atualizados.
- PR draft empilhada sobre #188, sem homologação visual/FPS nem promoção para DEV, HML ou produção.

- Tráfego urbano agora inclui carros futuristas nas ruas, táxis voadores e naves que evacuam a cidade rumo ao espaço. Movimentação determinística por progresso da fase, com congelamento no Pause, sem colisores e em lotes GPU conforme qualidade Alto/Médio.
- Piso urbano deixa de cortar a Terra durante a subida graças ao fade do terreno, mantendo o tempo da fase e a mecânica de BOOST.

## 1.27.35 — Cidade das Máquinas 2.6 / QA Web

- Trem maglev de três vagões com malhas aerodinâmicas nas duas pontas, chassis de levitação, luzes e acabamento lateral; colisões e trajeto preservados.
- Seis beacons de outdoors animados pelo progresso da fase, sem recriação de texturas ou animação durante Pause.
- Suite de regressão para geometria 3D, billboard, Pause, transição orbital e integridade dos assets.
- Build HTML sincronizado. Candidata draft sobre #175, com QA de navegador, FPS, performance e homologação visual pendentes; sem promoção para DEV/HML/produção.

## 1.27.26 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.27.25 — Abertura Five Cats remasterizada (candidata QA)

- Cinemática passa a renderizar cinco naves distintas (Bia na liderança central, Jenifer e Bob nos flancos internos, Christopher e Calvinho nas laterais externas), respeitando telas retrato e paisagem.
- O robô de combate atual aparece brevemente na perseguição, usando a mesma malha e turbinas do gameplay, sem criar design desatualizado.
- Diálogos de abertura agora incluem os cinco gatos e retratos individuais derivados da arte original; narração sem retrato indevido.
- Entrada e botão de pular continuam funcionando; nenhum impacto em saves, ranking, login ou missão.
- Candidata QA sobre PR #171, separada da homologação da home. HML, DEV oficial e produção inalterados.

## 1.27.24 — Five Cats Original Cover & Radio Portraits (candidata QA)

- Opção A, primeira etapa visual: reaproveita a capa original sem recortar nem distorcer os cinco gatos; uma camada atmosférica ampliada preenche o fundo da home e o pôster original permanece completo em primeiro plano.
- Menu JOGAR/HANGAR/CENTRAL pode usar uma linha no desktop e celular paisagem, criando espaço para a arte dominante sem comprometer os botões.
- Rádio de missão usa recortes da arte oficial dos cinco gatos e atribuição explícita de falas a Bia, Bob, Christopher, Calvinho e Jenifer; sem downloads externos.
- Testes unitários garantem identities/fallback; Playwright verifica três viewports e portrait real após transformação para robô.
- Expansão verdadeira do canvas/outpainting e reformulação da abertura ficam fora deste pacote e exigem homologação visual específica. DEV/HML/produção inalterados.

## 1.27.23 — Boss Adaptive Counterplay (candidata QA)

- Marvin e Hidra passam a reagir à altura real de voo, boost e posição orbital do jogador no instante do telegraph.
- Tentáculos interceptam o piloto em altitude, garras respondem ao flanco/robô, e Marvin alterna a pressão frontal na fase 3 sem eliminar as janelas de ataque à distância.
- O alvo é fixado no início do aviso; desviar da área indicada continua evitando o golpe, sem retarget invisível ou golpes aleatórios.
- Testes determinísticos validam seleção, altura, hitbox, esquiva, comportamento em robô e fase 3.
- Isolado em QA sobre PR #168; sem mudanças em DEV oficial, HML ou produção. Home e retratos permanecem backlog separado.

## 1.27.22 — Mecha Heavy Fire (candidata isolada QA)

- Nave mantém agilidade e a cadência original; robô recebe 2,35× no dano por disparo com intervalo 20% maior entre tiros (DPS ~1,96× na mesma arma).
- Tiro carregado do robô recebe 2,1×; precisão do braço esquerdo aplica 7× dano base mantendo trava, custo de energia e cooldown.
- Projétil pesado 1,6× maior, recuo e flash de saída, impactos mais evidentes e efeitos sonoros próprios para tiros, precisão e colisões. O disparo carregado nasce do canhão do punho direito (não do centro da nave), com escala reforçada e teste real de teclado/toque.
- Respeita colisões e armadura/pontos fracos dos chefes; nenhuma alteração na pontuação, ranking, saves, login ou nave.
- QA isolada baseada no PR #167; sem integração em DEV/HML/prod antes de CI e avaliação visual/sonora humana.

## 1.27.21 — Console Start & Three-Menu Hub (candidata QA)

- Capa original Web centralizada, com PRESS START como único comando inicial e sem rolagem de configurações.
- Segunda tela apresenta apenas JOGAR, HANGAR e CENTRAL; recursos antigos preservados e organizados em submenus.
- JOGAR: início de missão, checkpoint e abertura; HANGAR: seleção e inspeção 360°; CENTRAL: opções, músicas, Google, patentes, troféus, ranking e QA.
- Teclado Enter abre o primeiro menu em vez de pular a tela de título; Escape volta do submenu.
- Interface responsiva, touch target >=44px, sem duplicar lógica de save/ranking/autenticação.
- Isolada sobre PR #160; revisão visual e Playwright obrigatórios antes de DEV/HML/PROD.

## 1.27.20 — Patentes e Condecorações Five Cats (candidata QA)

- Dez patentes e cinco uniformes por piloto, cada um com pontos de serviço independentes.
- Medalhas felinas e insígnias em formato de gato com origens verificáveis nas missões.
- Hall da Patrulha com cinco fichas, graduação coletiva e evolução de uniforme 3D no hangar.
- Notificação pós-fase de promoções/medalhas; no gameplay normal, não altera dano, velocidade nem ranking.
- Baseada na PR de troféus #159; HML e produção não alterados.

## 1.27.19 — Troféus Five Cats (candidata em QA)

- 41 conquistas com raridades Bronze/Prata/Ouro/Platina; ranking e moedas permanecem independentes.
- Conquistas por chefe, recorde real, pontuação, dano, armas primárias, dificuldade, robô e equipe.
- Hall da Fama no menu, pop-up de desbloqueio no HUD superior e progresso offline local versionado.
- Sem recompensas em sessões de QA/dev; testes Playwright e localização obrigatórios antes de DEV.

## 1.27.14 — Dez formações táticas por setor (candidata)

- Adiciona dez programas de ondas de caças por destino, variando papéis, entradas e posicionamentos.
- Preserva cadência, quantidade e dano dos inimigos e o controle contextual da câmera.
- Candidata de QA isolada, sem promoção de DEV/HML/PROD.

## 1.27.13 — Radar de esquiva com hitbox real (candidata isolada)

- Radar dos chefes mostra origem do golpe, área vermelha de colisão física e rota até uma posição segura.
- Aviso contextual não acompanha a nave após fixar o alvo, permitindo desviar ou manter uma posição fora do golpe.
- Radar de projéteis permanece angular; nenhum falso indicador de segurança para disparos não determinísticos.
- Guia acessível no HUD superior direito, sem bloquear o gameplay, com regressão mobile retrato/paisagem.
- PR integrada sem mudanças em DEV, HML ou produção, aguardando CI e homologação humana.

## 1.27.12 — Candidata integrada Boss AI e Órbita-9 (QA)

- Código combinado: dez chefes com assinatura visual, IA de golpes físicos telegráficos e esquiva real.
- RPG: Plasma Titan 8 s, Five Cats Overdrive 10 s, Barreira 12 s, Estase 11 s, dano metrado separadamente.
- Câmera superior contextual com controles X/Z, missão Reator Órbita-9 e exploração 3D experimental com três pistas e NPC.
- Mobile: canvas e botões em camadas distintas, testes reais de hit-testing de controles.
- CI e homologação humana pendentes na candidata; DEV, HML e produção permanecem intactos.

## 1.27.11 — Preview integrado de campanha e exploração (candidata QA)

- Reúne as mudanças de cenário/câmera da v1.27.6 e os dez padrões de chefes das candidatas v1.27.7/v1.27.8.
- Adiciona o protótipo de investigação da Órbita-9 da v1.27.10 com domínio de quest v1.27.9, limitado a Developer/QA.
- Branch de integração experimental; progresso da campanha, ranking, HML e produção preservados.

## 1.27.8 — Dez chefes com assinaturas de combate (candidata isolada)

- Rok, Ferrão, Fortaleza Órbita, Fênix, Ômega e Bastião ganham ataque posicional próprio, animação de peça e reação à destruição de baterias.
- Combinados à v1.27.7, todos os dez chefes têm padrão especial de ataque, sem retirar a mecânica de flancos e núcleos.
- Testes de emissões, duração, número de projéteis e movimento de peças visuais.
- Não inclui mundo aberto nem ataques físicos de arena; HML/PROD inalterados.

## 1.27.7 — Ataques exclusivos de chefes (candidata isolada)

- Perfurador, Colosso Glacial, Hidra e Marvin com poses e salvas especiais; armas/baterias variam conforme geradores destruídos.
- Ataques partem de peças visuais da nave/robô e os avisos permanecem na faixa superior do HUD.
- Testes de assinatura, animação, intensidade por fase e simulação real.
- Scope limitado aos quatro chefes; mundo aberto e danos por membros individuais continuam no backlog.

## 1.27.6 — Cenários, perspectiva e chefes diferenciados (candidata DEV)

- Terra e satélite contextualizados na ascensão; lua rachada exclusiva do cinturão de destroços, lua de gelo sem fissuras; ambientação temática de plasma, nebulosa, frota, vazio e fortaleza.
- Mudanças curtas de câmera lateral, superior e plano aberto por fase, sem substituir escolha manual.
- Chefes mais resistentes, carcaça com dano reduzido, marcadores fracos visíveis e multiplicadores para gerador/núcleo.
- Dez perfis de ataque com origens e cadência diversas por fase; robôs gigantes articulados e móveis.
- Projeto de exploração RPG/mundo aberto Five Cats Universe documentado; ainda não implementado.
- Candidata isolada, sem homologação humana; HML/PROD inalterados.

## 1.27.5 — Developer QA e configuração de missão (candidata DEV)

- Painel de testes por setor, com entrada no início, subchefe ou chefe principal das dez fases.
- Guardrails por hostname: ativo somente em DEV, preview de PR e localhost; nativo, HML e produção não exibem ferramentas de QA.
- Sessões QA isoladas: bloqueiam salvamento de checkpoint e envio de pontuação ao ranking.
- Piloto e nave agrupados dentro da ação de missão na capa, preservando hangar e jogabilidade.
- Testes de scenario jump, proteção de dados, seleção mobile/desktop e fluxo de reinício; exige homologação visual/funcional humana.
- HML e produção não alterados.

## 1.27.4 — Som da turbina do robô mais discreto (candidata DEV)

- Substitui o zumbido serrilhado contínuo por uma base mais grave e suave, quase silenciosa em voo normal.
- Reage às manobras e ao BOOST, que mantém presença sonora sem competir com a trilha do jogo.
- Pausa, alternância de nave e mudo de efeitos desligam imediatamente o som contínuo.
- Preserva a música, os outros efeitos, os controles, a jogabilidade e as evoluções anteriores.
- Candidata DEV sem homologação auditiva em smartphone; HML e produção não alterados.

## 1.27.3 — Correção do menu em paisagem (candidata DEV)

- Corrige rolagem vertical e acesso à preparação do esquadrão em modo paisagem de baixa altura.
- Substitui expectativa de botão de 300px por igualdade de largura responsiva entre ações.
- Acrescenta regressão de alcance e clique no botão de preparação em 844×390.
- Preserva ranking, Google login, trilha de ação e os demais recursos da v1.27.2.
- Candidata ainda não homologada; não altera HML nem produção.

## 1.27.2 — Menu centralizado e ranking após Como jogar (candidata DEV)

- Botões da tela inicial centralizados e padronizados em altura, largura e espaçamento, com alvos touch consistentes.
- Ranking integrado abaixo de Como jogar, mantendo histórico local, ranking experimental e controles de privacidade.
- Login social Google e trilha de ação energizada da v1.27.1 preservados, sem mudanças nas configurações Firebase/D1.
- Build reproduzível e regressões de menu para celular e desktop; testes de navegador e aceite humano obrigatórios antes de homologação.
- Candidata somente para DEV; HML e produção permanecem inalterados.

## 1.27.1 — Login social Google no menu e trilha com adrenalina (candidata DEV)

- Login social Google integrado ao fluxo do menu, abaixo de Iniciar/Opções/Trilha/Abertura, sem overlay fixo ou colisões com o RANK.
- Botão de autenticação identificado, estado de conta visível e textos traduzidos em PT/EN/ES, mantendo modo visitante.
- Setores acelerados a 130–154 BPM; boss 150, enraged 164 e colapso 168, com novo ritmo de bateria, ostinatos e frases melódicas mais presentes, preservando subgrave e volume ajustável.
- 289 testes unitários aprovados e build reproduzível; regressão de posicionamento em três resoluções para Playwright.
- Candidata DEV sem alteração de Firebase/D1, HML ou PROD; exige CI browser completa e avaliação auditiva/visual humana.

## 1.27.0 — Integração unificada DEV (candidata)

- HUD mobile P0, prioridade de avisos e controles protegidos; satélite orbital, chegada do chefe pela nave-mãe e melhoria visual dos caças.
- Mecha angular com asa compartilhada, neon progressivo, turbinas animadas e som reativo, duas mãos independentes, lock-on e recoil.
- Formação de cinco naves liderada por Bia, aliados, plasma e especial Five Cats Overdrive.
- Trilha e efeitos cinematográficos originais; transições de fase, caverna 3D e boss gate do mega-asteroide no setor 3.
- Histórico local de vitórias e derrotas, sem dependência de Firebase/D1; nenhuma gravação remota do ranking habilitada.
- Integração passou em 286 testes unitários, lint, formato e build reproduzível. Testes de navegador e aceite mobile ainda requeridos; versão não publicada em HML/PROD.

## 1.24.26 — Hierarquia de alertas no HUD mobile (P0)

- Aviso de vida crítica prevalece sobre ataque iminente, escudo baixo, aproximação de chefe, coleta e rádio em telas touch.
- Informações de menor prioridade voltam automaticamente quando o risco principal termina, preservando os estados internos.
- Teste de estresse Playwright cobre 320×568, 390×844 e 844×390, segurança da área central e acesso aos botões de ataque, impulso, bomba e robô.
- Sem alterações de gameplay, ranking, autenticação, produção ou salvamento; candidata requer CI completa e homologação visual.

## 1.24.24 — Conta e ranking multilíngues (candidata)

- Arranjos originais com andamento mais contido, pads sustentados, percussão de ruído filtrado, tambores graves e mixagem estéreo.
- Transformação e retorno com servo/travas/impacto, turbina contínua responsiva ao robô e BOOST, ignição, impactos na nave e explosões com textura própria.
- Buffers reutilizados, vozes limitadas, prioridade para alertas/impactos, pausa e controles de volume preservados; renderização real de áudio em CI para análise e audição.
- Candidata conjunta de Mecha/armas/paletas/áudio; métricas técnicas não equivalem a homologação estética ou audição humana.

## 1.25.0 — Mecha 2.0: integração limpa para validação

- Candidata sem homologação visual: armadura angular, asas, turbina dorsal articulada e pintura por nave.
- Propulsão contínua por dt, boost touch e movimentação de braços/pernas.
- Testes automatizados de rig e preview separados de mudanças do HUD e arsenal.
- **Não publicar em produção sem QA visual e desempenho.**

## 1.24.20 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.24.18 — Arsenal do hangar e rota da campanha

- Hangar com dois níveis de multitiro e cadência, bombas individuais e pacote ×3 com teto de oito na web.
- Mapa de progresso entre fases, briefing da próxima missão e retorno ao hangar antes de lançar.
- Checkpoint v1 preservado, sem duplicar reabastecimento ao retomar; textos novos em PT/EN/ES.
- Preserva a órbita acima do direcional esquerdo da v1.24.17.

## 1.24.17 — Briefing e rádio sem colisão no mobile

- Briefing de setor e comunicação da piloto alternam na faixa superior.
- O rádio retém a mensagem real até poder ser exibida, sem consumir seu tempo
  durante o briefing; pausa, reinício, desktop e nativos preservados.
- Avisos críticos têm precedência e o centro do voo permanece livre.
- Órbita do chefe no lado esquerdo, imediatamente acima do direcional, com
  composição compacta em telas de 320 px.

## 1.24.16 — Consolidação P0 mobile

- Unifica analógico responsivo de até 128 px, órbita pelo polegar direito, radar compacto, HUD
  periférico, pausa acessível e auditoria opcional de FPS.
- Reserva a faixa superior para os comandos rápidos do RPG, sem ocultá-los ao abrir
  os detalhes táticos e sem ocupar o corredor central do combate.
- Mantém dificuldade, missão estendida, ascensão por BOOST e retirada do subchefe;
  aceite do mantenedor recebido, promoção condicionada aos gates técnicos finais.

## 1.24.14 — Candidata em preparação

- Fase 8: nave/câmera orbitam o Ômega mantendo Saturno, anéis e a arena estacionários.
- Ômega só gira o próprio casco após o jogador permanecer 1,8 s atrás dele; sair antes reinicia a percepção. Ao encarar a nave, encerra o rastreamento até nova incursão traseira.
- Preservados ataques, módulos destrutíveis, pontos fracos, UI e gameplay específico do núcleo da fase 4.
- Testes de duração da retaguarda, reinício, giro limitado, órbita da nave e invariância do planeta. Em QA; não publicar sem homologação visual e FPS Alto/Médio.

## 1.24.13 — Medição local de FPS na pausa (DEV)

- Novo diagnóstico opt-in de cadência de frames em celular/PC: FPS médio, p95, quadros lentos e tempo válido.
- Não coloca overlays durante jogo, não envia nem salva dados; relatório é copiado somente após gesto do jogador.
- Desconsidera pausa e suspensão do SO, mantém buffer limitado e informa que não mede o tempo da GPU.
- Interface PT/EN/ES; homologação no aparelho real, Playwright e revisão das dependências pendentes.

## 1.24.12 — Controles orbitais à direita + radar no topo (DEV)

- Botões ORBITAR 60×60px no rodapé junto ao polegar direito, acima das ações em portrait e adjacentes em landscape.
- Radar do chefe compacto e separado da vida/vulnerabilidades no canto superior direito; HUD textual fica fora do gameplay.
- Modo canhoto espelhado, SCAN desbloqueado no RPG aberto, regressões mobile e toque real.
- Integração experimental em PR isolada, requer CI completo e aceite físico antes de HML/PROD.

## 1.24.11 — Retirada do subchefe urbano e HUD periférico (DEV)

- Integra a correção P0 da PR #76 com o HUD v1.24.10: subchefe urbano recua após 22 segundos, foge em 4 segundos e não concede prêmio indevido.
- Retirada libera o chefe orbital e elimina o bloqueio de gameplay, sem ignorar ascensão por BOOST.
- Nove subchefes restantes preservados; alertas, barra de vida e impacto continuam nas bordas.
- CI, revisão visual e FPS mobile em hardware real são requisitos antes de HML/PROD.

## 1.24.10 — HUD periférico de impactos e subchefe (DEV)

- Confirmações textuais de colisão passam para o rail superior; centelha de contato permanece na cena.
- HP do subchefe reposicionado em cartão lateral superior no celular, sem atravessar a mira ou controles RPG.
- Testes Playwright com colisões reais e capturas de 320×568, 390×844 e 844×390.
- CI, revisão visual e aceite em hardware são gates obrigatórios antes de homologação.

## 1.24.9 — HUD superior e manual de controles na pausa (DEV)

- Mensagens de missão e avisos migram para uma faixa superior, preservando a mira e o centro do gameplay.
- Escudo baixo e aproximação de chefe piscam em amarelo; vida crítica e ataques iminentes piscam em vermelho; redução de movimento desliga as piscadas.
- Pausa passa a ensinar atalhos reais do PC e ações mobile, em português, inglês e espanhol.
- Corrigido conflito de toque das setas orbitais com o scanner no painel RPG expandido.
- CI, capturas e homologação em aparelhos reais continuam obrigatórios; sem publicação em HML ou produção.

## 1.24.8 — Candidata: controles mobile e naves espaciais detalhadas (DEV)

- Controle de órbita reposicionado para o canto inferior junto ao analógico, fora da nave e do retículo.
- Grade de combate à direita reorganizada para o polegar, com TIRO e BOOST destacados; inclui telas pequenas, landscape e canhotos.
- Cargueiras, capitânia, satélites e destroços com estruturas mais detalhadas e volumes de colisão preservados.
- CI, screenshots e homologação visual pendentes; preview isolado, sem promoção.

## 1.24.7 — Obstáculos espaciais somente após a subida orbital (DEV)

- O percurso por BOOST e os 38 segundos de travessia atmosférica deixam de gerar obstáculos que cruzam a câmera.
- Novos satélites, cargueiras e destroços só aparecem quando a fase orbital está completa.
- Playwright verifica toda a travessia sem obstáculos e confirma o tráfego espacial apenas depois da órbita.
- Candidata ainda não homologada visualmente; sem promoção para HML ou produção.

## 1.23 — Candidata: ritmo, dificuldade e encontro inicial (DEV)

- Fases 10–17% mais longas e boost obrigatório para a subida orbital no primeiro setor, sem corte brusco entre cidade e Terra.
- Configurações de dificuldade Fácil, Normal e Difícil. Cada nova sessão inicia em Normal; escolha de dificuldade vale apenas na sessão.
- No primeiro subchefe, janelas sem novas ondas de caças/obstáculos e abertura com tiros menos densos.
- Revisar testes, WebGL, controles desktop/mobile e ritmo de combate. **Sem homologação visual ou promoção.**

## 1.24.5 — Candidata de voo por setor e lançamento orbital (DEV)

- Rotas determinísticas com curvas localizadas por fase; corredores retos para setores 3, 5, 8 e 10.
- Primeira fase ganha ascensão gradual da cidade ao espaço com horizonte terrestre, atmosfera e estrelas.
- Chefe mantém arena sem curva; regressão com testes por setor e screenshots browser.
- Sem aprovação visual nem promoção para HML/PROD.

## 1.24.3 — Candidata em preparação

- Firebase Authentication: transição para modo visitante aguarda signOut e mantém status fiel; validação OAuth real pendente.

## 1.24.2 — Autenticação em DEV/HML

- Login Google com Firebase restrito aos ambientes fixos de desenvolvimento.
- Pré-visualizações de PR sem dependência de novos domínios OAuth.
- Candidata sujeita a CI e homologação.

## 1.24.1 — Protótipo de transformação robô para testes web

- Transformação entre nave e robô voador durante a partida, com controle por teclado e toque.
- Modo robô com tiros mais potentes e menor mobilidade, custo de energia e tempo de recarga.
- Correção de visibilidade da nave na transformação e reinício do setor.
- Versão candidata: publicação condicionada aos testes automatizados e homologação no navegador.

## 1.24.0 — GIRO mobile responsivo

- Toque rápido executa giro completo de 360°.
- Pressão sustentada inclina a nave suavemente e retorna ao soltar.
- Cancelamento de toque não dispara giro.

## 1.23.1 — Mira limpa e giro responsivo

- Indicador de blindagem menor e sem caixa sobre o alvo; confirmações ficam na borda do HUD.
- Botão de disparo maior no controle por toque.
- Giro defensivo completa 360 graus sem retorno visual inverso; segurar GIRO mantém a nave inclinada.
- Sem alterações intencionais nos atributos de combate ou progressão.

## 1.23.0 — Introdução cinematográfica 3D

- Sequência cinematográfica em tempo real com os cinco gatos e naves do esquadrão.
- Cena de perseguição de Marvin e apresentação da campanha antes da missão.
- Opção de pular a introdução, com legendas e retorno à navegação do menu.
- Reforço dos gates de qualidade, versionamento e validação no GitHub Actions.

## 1.22.0 — RPG acessível durante o voo

- Arma, especial e ativação saem da gaveta e ficam sempre acessíveis em uma barra compacta.
- Nível, XP, bônus efetivos de ataque, escudo, agilidade e arcana ganham leitura detalhada.
- Próximo desbloqueio e progresso até o nível seguinte ficam visíveis na gaveta RPG.
- HUD mobile ganha zonas seguras, botões maiores, carga/impulso circulares e contador de bombas.
- O aviso bloqueado deixa de cobrir o alvo e passa a usar um marcador compacto de impacto.
- Valores de combate, progressão, pilotos, naves, saves e canais nativos permanecem inalterados.

## 1.21.0 — Final exclusivo do Marvin

- HUD identifica a última resistência do Marvin sem alterar a cadência ou o orçamento de dano.
- Colapso final próprio com três anéis de energia representando os suprimentos recuperados.
- Mensagem de derrota exclusiva antes da tela de missão cumprida; recompensa continua única após oito segundos.
- Pausa, voo durante o colapso, reinício, controles e os nove chefes anteriores preservados.

## 1.20.0 — Subchefes táticos

- Dez perfis de movimento e aproximação ligados às silhuetas existentes dos subchefes.
- Cadência, mira e tipo de projétil variam por confronto e aumentam a pressão nas fases finais.
- Brilho de preparação e HUD identificam cada ataque antes da rajada, inclusive em celular.
- HP, fraquezas, bombas, recompensas, túnel, pausa, reinício e comportamento nativo preservados.

## 1.19.0 — Caças com papéis de combate

- Três papéis ligados aos modelos existentes: perseguição, interceptação lateral e leque de projéteis.
- Aproximação e janela de ataque antes da saída, com carga luminosa, pausa e reinício preservados.
- Testes do jogo real e capturas desktop/mobile; tempo de frames da fixture registrado como diagnóstico da CI.
- Subchefes e chefes mantêm os contratos anteriores; NW-06 segue parcial.

## 1.18.0 — Aviso antecipado de chefe

- Aviso discreto, localizado e sonoro antes da chegada de cada chefe, evitando surgimento inesperado.
- O aviso é limitado a uma ocorrência por fase, respeita as pausas e não altera o tempo do combate nem o HP dos chefes.
- Suporte a PT-BR, inglês e espanhol; verificação de estado, tempo e reset por harness determinístico.
- Continuidade do jogo, checkpoints, armas e personagens preservada.

## 1.17.0 — Impactos verificáveis e leitura de pontos fracos

- Efeitos de impacto no ponto projetado de colisão; feedback diferente para tiro bloqueado, acerto comum e ponto fraco.
- Sinais audiovisuais de escudo resistente, danos reais e vulnerabilidades confirmadas de chefes e subchefes, sem alterar HP, cadência ou multiplicadores.
- Traduções PT/EN/ES das mensagens de impacto, feedback compacto para dispositivos móveis, especificação e testes de regressão.
- Backlog vivo e prioridades de evolução registradas com status honesto de entrega web vs homologação física e nativos.

## 1.16.0 — Localização integral, mira e coleta assistida

- Catálogo PT-BR, inglês e espanhol para textos da campanha, hangar, HUD, menus, mensagens de combate e abertura; atualização de idioma sem recarregar o jogo.
- Retículo de mira projetado a partir do eixo real do disparo, acompanhando câmeras e movimento lateral.
- Anéis e suprimentos com magnetismo moderado e detecção varrida na passagem da nave, reduzindo falsos negativos.
- Confirmação imediata de coleta por mensagem dedicada, partículas e efeitos de áudio para anéis verdes e azuis.
- Contratos, testes de tradução, colisão e regressão no navegador preservando checkpoints e progressão.

## 1.15.0 — HUD, pausa e opções

- Logotipo sai do voo e título de fase desaparece após três segundos; radares de chefe mais compactos no celular.
- Menu de pausa permite continuar, reiniciar setor (com restauração do estado de entrada) e voltar ao menu, com confirmação para ações destrutivas.
- Tela de opções na abertura e na pausa: volume geral, música, efeitos, idioma da interface, sensibilidade de toque, opacidade, legendas, intro, vibração e modo canhoto.
- Preferências independentes do checkpoint e validadas antes do uso; redução de movimento preservada.
- Capa, Five Cats, Marvin, prólogo, recompensas, voo e conteúdo de combate da v1.14 permanecem intactos.

## 1.14.0 — Áudio, suprimentos e prólogo

- Música original na tela inicial sob gesto do usuário; efeitos de tiro e plasma mais suaves.
- Explosões de combate, alerta de integridade crítica e quatro itens para cuidar dos Five Cats.
- Abertura animada e pulável apresenta o roubo de suprimentos por Marvin.
- Correção da fuselagem e do nariz da NOVA-7 no hangar e no voo.
- Compatibilidade com checkpoints e os controles atuais.

## 1.13.0 — capa viva e hangar 360

- Capa animada com respeito a movimento reduzido.
- Retratos recortados da arte aprovada e esculturas 3D dos cinco gatos.
- Inspeção 360 das naves reais com cor, zoom, giro e controles por toque ou teclado.

## 1.12.0 — capa e voo de vitória

- Capa ilustrada e configuração de piloto/nave aberta sob comando.
- Elenco corrigido: Bia, Jenifer, Christopher, Bob e Calvinho.
- Christopher pesado e Jenifer ágil; checkpoints antigos preservados.
- Aproximação gradual dos chefes; movimento e tiros livres durante o colapso web.
- Marvin com rosto de pitbull no último setor.

## 1.11.0 — Esquadrão Five Cats

- Seleção visual dos cinco gatos com função, habilidade e seis atributos comparáveis.
- Três chassis de nave com silhuetas e compromissos próprios, além de cinco cores-base.
- Perfil escolhido altera dano, escudo, agilidade, arcana e potência de bomba.
- Galeria ilustrada de armas, blindagem, bomba e especiais antes da missão.
- Piloto, modelo e cor persistem no checkpoint; saves antigos usam Bia e NOVA-7.

## 1.10.0 — Combate orbital tático web

- Impactos visíveis na superfície, dano confirmado e bloqueio de blindagem distintos.
- Chefes móveis com dez perfis, zonas de risco, preparação de especiais e recuperação.
- Pontos fracos acompanham a orientação; scanner e radar lateral.
- Reservas para precisão, reparo e rajada guiada; recarga menor durante órbita.
- Proporções e apêndices distintos nos chefes web; resistência dos robôs preservada.

## 1.9.0 — Evolução contínua web

- RPG em gaveta lateral e especialidades Ataque, Defesa e Espiritual.
- Progressão após nível 10; carga acompanha armas, XP e pods.
- Subchefe inicial mais curto e impactos visíveis ao causar dano.
- Instrumentos iluminados no cockpit, ascensão orbital e detalhes nos inimigos.

## 1.8.0 — Combate estratégico web

- Dez evoluções por XP, módulos visuais, agilidade gradual e cinco famílias de armas.
- Barreira, nova e estase com energia arcana e recarga; fraquezas elementais.
- Pods acoplados amplificam dano; lançados perseguem inimigos com tiro guiado.
- Três variantes de tanques, robôs e caças com peças e silhuetas adicionais.
- Subchefes com chegada protegida, escudo cíclico e três fases de ataque.
- Arena relativa de 360°: J/L ou toque orbitam chefes e expõem geradores laterais.
- Checkpoints antigos aceitos; apps mantêm a versão anterior destas mecânicas.

## 1.7.0 — Câmeras e navegação ampla (web)

- Área de voo ampliada e perseguição com liberdade de enquadramento.
- Câmeras cockpit, perseguição e combate distante alternadas por C ou toque.
- Cockpit com painel e canhões, preservando projéteis e colisões da missão.
- Recursos disponíveis primeiro na web para validação; apps mantêm voo anterior.

## 1.6.0 — Validação web

- Trajetórias curvas, subida orbital e conduítes espaciais; voo guiado e controles preservados.
- Desafios laterais 2D nos setores 3 e 7, com pausa da campanha e prêmio único no retorno.
- Buraco negro estilizado com disco de acreção no setor final.
- Cinco pinturas no hangar, compradas com créditos e requisitos de acertos; propriedade e escolha persistem no checkpoint.
- Funcionalidades novas desativadas nos aplicativos até validação web. Release deste ciclo não distribui APK/AAB/IPA; metadados de versão permanecem sincronizados para os gates de compatibilidade.

## 1.5.0

- Projeto iOS com Swift Package Manager, pacote offline, versão sincronizada, ícone e manifesto de privacidade. CI compila e inicializa no simulador; assinatura e TestFlight ficam para a conta Apple do titular.

- Aplicativo Android Capacitor 8 com jogo e licenças incluídos, sem dependência de conexão durante a partida; compile/target API 36.
- Pausa idempotente e suspensão de áudio ao sair da atividade, inclusive durante respawn e colapso; retomada explícita preserva a sessão.
- Voltar pausa antes de minimizar. Tela imersiva, orientação de paisagem preferida e HUD/toque respeitando recortes e barras do sistema.
- Projeto Gradle, ícone Nova Wing, scripts de sincronização/APK/AAB e CI com APK debug e AAB release sem assinatura, sem chaves de publicação.

## 1.4.1

- Impulso esgotado encerra sem oscilar entre velocidades ou piscar os jatos; a energia recarrega continuamente enquanto o comando permanece pressionado.
- Comunicação explica como rearmar: soltar Shift/BOOST e pressionar novamente. Teclado, toque e cancelamento compartilham a regra, inclusive entre quadros.
- Regressões de esgotamento em três deltas e controles mistos; capturas WebGL desktop/mobile de impulso esgotado e reativado.

## 1.4.0

- Versionamento SemVer, número na capa, notas por release e GitHub Release após Pages.

- Capa simplificada, ajuda recolhida e painel de combate oculto no menu.
- Proteção de tiro no teclado e de seleção/callout no toque; foco no canvas.
- Extração de entrada para `src/input.js`, com cleanup e regressões.
- README consolidado, mapa de módulos e matriz de specs/testes; harness documentado por responsabilidade e gate.

## 1.3.0

- Boost com jato laranja alongado e rastros periféricos.
- Upgrades alcançáveis em telas estreitas, atração próxima e coleta varrida.
- Pods lançáveis com posição independente, retorno, leque e interceptação de projéteis.
- Dez anatomias de chefes e dez subchefes com identidade e ataques próprios.

## 1.2.0 — Chefes, evolução e trilha dinâmica

- Chefes com placas, canhões, cabos, reatores e dano visual; três etapas, resistência temporal e núcleo com janelas de ataque.
- Subchefe com modelo e barra próprios permanece na arena; encontros não se escondem dentro do túnel.
- Anéis verdes/cruz recuperam escudo e azuis/setas evoluem arma, alternadamente.
- Pods com núcleo, garras e carcaça em três evoluções e formação destacável.
- Colapso de oito segundos, explosões progressivas, destroços e onda de choque antes da recompensa.
- Arranjos musicais com bateria, harmonia e seis estados; proteção contra clipping e artefato WAV de validação.
- Removida imunidade permanente a projéteis na combinação máxima de arma/pods; giro defensivo preservado.

## 1.1.0 — Voo e instalação industrial

- Câmera com paralaxe lateral e inclinação suave; comunicações mais discretas.
- Controles móveis maiores, pressão prolongada protegida e liberação consistente.
- Tanques, robôs articulados, pórticos, reatores e trecho de batalha em túnel.
- Chefes biomecânicos preservando dez silhuetas e pontos fracos.
- Harness ampliado para câmera, colisões, combate terrestre, toque e capturas WebGL.

## 1.0.0 — Campanha Five Cats

- Dez setores, cenários próprios e chefes colossais com geradores destrutíveis.
- Subchefes, rivais, bases-servidor e obstáculos por ambiente.
- Loja, créditos, seis níveis de arma, plasma carregado, pods e três pilotos.
- Dez músicas e tema de chefe; controles independentes de áudio.
- Checkpoints locais e publicação Pages condicionada à CI.
- Testes da campanha completa e capturas de chefes desktop/mobile.

## 0.3.0 — Fundação para desenvolvimento com agentes

- Fontes modulares e HTML único gerado.
- Harness determinístico exercitando a lógica real.
- Documentação, skills de domínio, invariantes e CI.
- Caminho unificado de dano do chefe e proteção de ações fora da partida.

## 0.2.0 — Temática Nova Wing

- Piloto Bia, Marvin e identidade Five Cats.
- Cidade neon, água procedural, lua fragmentada e bloom.

## 0.1.0 — Protótipo de voo

- Missão 3D com inimigos, obstáculos, anéis e chefe.
- Teclado, controles de toque, escudo, bombas e aceleração.
