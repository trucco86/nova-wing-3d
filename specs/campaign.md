# Campanha Five Cats

Objetivo: expandir o protótipo em uma campanha pública de dez setores, preservando voo 3D, teclado e toque.

## Aceitação

- Dez ambientes e dez chefes com silhuetas grandes, componentes destrutíveis e ataques anunciados.
- Sequência por setor: ondas, subchefe, rival e chefe; loja após vitória, final após Marvin.
- Três vidas com Bia, Bob e Christopher; seis níveis de arma, plasma carregado, pods e créditos.
- Dez temas musicais adaptados das composições MIT do Nova Wing e tema de chefe; música e efeitos com controles independentes e silêncio na pausa.
- Checkpoints locais validados; armazenamento bloqueado não impede jogar.
- CI exercita campanha, progressão, áudio e navegador. Publicação em Pages somente após gates verdes.

A adaptação mantém identidade e principais sistemas do original; não promete reprodução quadro a quadro. Bases, eventos e pods seguem regras documentadas próprias desta edição.

A versão 1.2 detalha os contratos de batalha, equipamentos e áudio em [boss-spectacle](boss-spectacle.md). A derrota inclui oito segundos de colapso antes da loja/vitória; o subchefe deve ser eliminado para liberar a sequência.

## Regressão P0: ritmo e subchefes

Critérios adicionais para a campanha web, sem alterar a progressão nativa:

- Cada setor deve apresentar o subchefe durante a partida normal, antes do chefe
  final. A seleção direta do subchefe no laboratório não prova esse comportamento.
- O setor da cidade deve preservar o trem suspenso, o Super Boost obrigatório e a
  chegada real à órbita. Na Fase 1, o subchefe entra exclusivamente na cidade,
  a partir de 24 segundos e somente após a passagem do trem suspenso. O Super
  Boost obrigatório só é liberado após derrota ou retirada efetiva do subchefe;
  não há nova aparição na subida ou no espaço. Os caças e o subchefe urbanos
  interceptam a faixa horizontal e vertical do piloto com movimento suavizado,
  respeitando os limites de voo, inclusive na câmera estreita de celular.
  Uma indicação discreta acompanha a posição projetada real do subchefe.
  De 13 a 18 segundos preservar a janela de desvio do trem; depois, até 24
  segundos, permitir no máximo um caça vivo de patrulha, sem novos perigos de
  superfície. Durante a subida, as ondas aéreas podem preencher a
  janela de combate sem introduzir obstáculos aleatórios; a primeira apresentação
  do subchefe e a base orbital permanecem separadas. Entre 4 e 8 segundos após
  o esgotamento real do Super Boost, permitir apenas um caça de reconhecimento
  ativo. A janela regular de subida (8 a 35 segundos), os mechas aéreos,
  o trem, o desbloqueio da órbita e os gatilhos do subchefe/base permanecem
  independentes. A telemetria do harness deve refletir a idade real da subida.
- No setor do Devastador, o acesso ao reator não pode substituir um subchefe
  que ainda não entrou em combate; a entrada normal deve aguardar a resolução
  do confronto. O acesso direto de QA continua sendo um atalho explícito.
- As ondas devem variar em quantidade, formação e papéis de ataque e respeitar
  o limite de unidades simultâneas. A capacidade de gerar uma formação não é
  autorização para aumentar sua frequência ou remover os limites de desempenho.
- Intervalos sem novos inimigos em trechos livres devem ser medidos; diferenciar
  descanso cinematográfico, aproximação ainda fora da câmera, combate em curso
  e um intervalo vazio não intencional. Não preencher túneis sólidos com caças.
- Nos setores 4, 5, 6, 7, 9 e 10, uma patrulha leve pode começar a aproximação
  a partir de 6 segundos de voo. A primeira formação deve atingir a faixa de
  profundidade local de combate (Z entre -200 e 0) até 9,5 segundos no harness
  normal determinístico. Antes da arena aos 25 segundos, limitar os caças ativos
  a quatro; depois, manter o limite de oito. Não antecipar subchefes, obstáculos
  de superfície nem a abertura da arena. Marte, cidade, asteroides e o percurso
  orbital específico de Saturno mantêm suas janelas próprias.
- Em simulação Normal determinística (amostragem a cada 0,5 segundo, ou 0,2
  segundo no cinturão), medir do início até o subchefe: primeiro alvo em
  profundidade de combate e maior intervalo sem alvo após o primeiro contato.
  Os setores de voo livre não podem exceder 6 segundos sem alvo após contato;
  Cidade e Marte preservam limites de 5 e 11 segundos, respectivamente,
  até o subchefe. Na cidade, medir também o centro projetado pela câmera e
  deformação da rota (Z entre -160 e -15), nos extremos laterais/verticais
  em retrato e paisagem: primeiro contato até 4 segundos, intervalo máximo
  de 5 segundos e pelo menos 95% das amostras de combate do subchefe dentro
  do enquadramento. Projeção não comprova pixels renderizados nem oclusões;
  exigir screenshot em WebGL. O ciclo de oito ondas e os limites ativos não mudam.
- Caças e subchefes dinâmicos alternam três aberturas de rajada: a primeira
  preserva a assinatura original, as seguintes variam a cobertura lateral,
  sem aumentar quantidade de projéteis, cadência ou dano. O índice avança
  somente após disparo real; o aquecimento introdutório do subchefe da cidade
  conserva o tiro único e não consome o ciclo. O padrão secundário e os avisos
  de ataque permanecem iguais.
- Pausa e reinício devem congelar/restaurar os relógios de encontro, sem
  duplicação de subchefes ou ondas; cada nova unidade inicia seu próprio ciclo.

### Evidência exigida para homologação

- Testes puros de `stage-one-pacing`, `sector-waves` e `subboss-tactics`:
  janelas, limites de unidades, ordem e diversidade determinística.
- Harness de partida normal, sem salto direto ao subchefe: registrar tempo de
  cada chegada, presença do alvo, combate, retirada/derrota e início do chefe,
  nos dez setores. No setor 4, verificar a ordem subchefe, reator e chefe.
- Playwright desktop e mobile: revisar cadência, subchefe dentro do campo de
  visão, pausas previstas, saturação, transições e custo de renderização. Medir
  maior intervalo vazio por setor e comparar ao baseline, sem confundir tempo
  acelerado do harness com FPS em dispositivo físico.
- CI FULL e homologação do SHA candidato; os testes puros isolados não
  certificam a integração, o build ou a experiência final.

## Handoff da abertura e da decolagem

- Iniciar missão e assistir à abertura são intenções distintas. Enquanto a
  abertura estiver ativa, cliques atrasados do menu não podem substituir a
  intenção original. A ação da demonstração diz "Voltar ao menu"; a abertura
  de campanha mantém o pulo para o mapa, seguido da decolagem.
- Pular a abertura (toque, mouse, teclado ou término natural) consome a
  transição uma única vez. Um toque repetido no mesmo ponto em até 450 ms
  não pode acionar Voltar ao menu ou pausa recém-expostos. Controles em
  outros pontos, teclado e ações posteriores continuam disponíveis. Um clique
  novo de mouse (não um duplo clique ou evento compatível de toque) na pausa
  deve funcionar imediatamente, mesmo quando sobrepõe o botão de pulo.
- Se o app perder foco antes do pulo, preservar a abertura e a intenção de
  campanha até o próximo gesto ativo, sem tela vazia ou retorno implícito.
  A decolagem termina pela mesma rotina, liberando entradas e restaurando
  a câmera e HUD da fase, sem reinicializar a missão.
- A camada WebGL opcional da abertura deve redimensionar o buffer apenas
  quando a dimensão mudar, liberar seu contexto ao terminar, e preservar
  legendas e navegação em caso de falha. O renderer principal nunca é
  descartado por pular a abertura.
- Evidência: regressões de clique atrasado/repetido, foco, falha de renderer
  e término natural; navegador desktop/mobile pela jornada pública e
  verificação de ausência de reload. A estabilidade de memória em iPhone
  físico ainda exige homologação.
