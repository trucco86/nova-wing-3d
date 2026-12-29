# v1.27.181: trens visíveis durante o sobrevoo

Feedback de homologação da v1.27.180: os trens desapareceram. O diagnóstico
com a câmera real confirma que a composição próxima começa em x=-590 e fica
fora da projeção enquanto a via em z=-345 passa pela nave. O trem distante é
pequeno, não substitui a travessia visível do primeiro distrito.

- Manter os terminais cobertos e a ocultação somente com o trem inteiro dentro.
- Inicializar os trens do distrito em circulação, perto da avenida central.
- Sincronizar uma volta da rota ferroviária por comprimento do distrito,
  mantendo movimento contínuo em cada tile ao longo do scrolling e usando
  o mesmo relógio visual da cidade. Diferenciar ligeiramente as fases dos dois
  distritos, sem alterar câmera, colisões, destruição roteirizada ou controles.
- Preservar trens Médio/Alto, pausa e reset; a rota de baixo nível ainda começa
  dentro dos terminais com fase zero.
- Aceite: medir projeção da malha e duração do trem visível em retrato e paisagem
  no início; verificar percurso após vários ciclos de distrito, e regressão
  WebGL com evidência de desenhos de trem e captura do cruzamento.
