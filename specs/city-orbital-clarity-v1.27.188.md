# Fase 1: destroços identificáveis e subida orbital

A candidata anterior (1.27.187) preserva combate e pickups durante a subida mas
ainda permite espera indefinida pelo BOOST; o aviso de 2,6 s e a seta fixa não
comunicam a rota de forma natural. Fragmentos de fachada têm detalhes filhos
de malhas escaladas, distorcendo as proporções.

## Contratos atualizados

- O subchefe urbano deve resolver por derrota ou retirada, como antes. Após
  isso e o marco mínimo de 22 s, preparar uma carga de lançamento de 100%.
  O piloto pode usar BOOST imediatamente. Se não concluir a ignição em 7 s,
  ativar propulsão assistida (sem alterar direção ou disparo). A entrada em
  atmosfera exige o consumo real da carga, não saltar por relógio.
- A travessia atmosférica dura 22 s de simulação, com progresso/tempo restante
  visíveis e combate aéreo a partir de 8 s, encerrado 3 s antes da órbita.
  Pausa congela a sequência; reinício limpa estado e assistente.
- No HUD superior, objetivo persistente durante ignição e ascensão; informar
  quando a rota aguarda resolução do subchefe, a assistência e a contagem
  para chegar à órbita. Não bloquear controles ou centro da tela.
- Trecho do maglev avariado: eliminar seta, chevrons, bordas artificiais e
  instrução direcional. Sinalizar perigo no próprio destroço com luzes de
  emergência e descarga elétrica. Preservar colisões e passagem à direita.
- Destroços da cidade: criar silhuetas reconhecíveis, carenagem e cabine do
  hovercar, vãos de janela, laje e viga da fachada em grupos não escalados,
  hardware das placas e trilhos, materiais contrastantes. Detalhes ligados
  ao próprio objeto, geometrias compartilhadas, chão respeitado. Sem novos
  recursos externos, alocações por quadro ou colisões invisíveis.
- Preservar melhorias de combate da 1.27.187. Validar manual/assistido,
  subchefe, pausa/reinício, colisão, HUD mobile/desktop e capturas reais.
  Medir desempenho em navegador/aparelho antes de declarar ganho de FPS.

## Validação de navegador da transição

- A estação espacial deve estar ausente no meio da travessia, quando os
  destroços variados ainda são visíveis; deve aparecer na chegada à órbita
  e desaparecer após sua passagem de até 6,5 s. Validar pelo relógio real de
  atmosfera (22 s), não pelos offsets da travessia anterior.
- Na fixture sem setpieces urbanos, observar a ignição assistida e o consumo
  real da carga antes do encontro não roteirizado. Depois da retirada, exigir
  órbita concluída, ausência de prêmio de elite e acesso ao chefe final.
  A campanha com setpieces continua requerendo resolução do subchefe antes
  da ignição, conforme o contrato acima.
