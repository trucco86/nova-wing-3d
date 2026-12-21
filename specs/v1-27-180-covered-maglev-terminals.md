# v1.27.180: continuidade visual dos trens

Problema confirmado no modelo: os centros dos trens reiniciam em ±590, mas o
tabuleiro físico terminava em ±520. O trem de 108 unidades podia ficar inteiro
além da estrutura, especialmente no tile distante, e saltar de lado.

- Estender o tabuleiro de cada linha até ±656, sem lacuna na junção com a ponte.
- Construir quatro terminais técnicos elevados por tile: casca opaca, cobertura,
  parede traseira e pilares até o chão. As bocas permanecem abertas para o trem.
- O reinício de rota ocorre apenas quando a composição inteira está dentro
  de um terminal. Ocultar os detalhes do trem somente nesse trecho coberto;
  reexibi-los antes de alcançar a boca. Manter o grupo e a política Médio/Alto.
- Baterias de geometria instanciada compartilham três materiais; sem novos
  colliders dentro da área de voo, sem mudar o percurso, velocidades, pausa,
  reset, trilho destruível roteirizado ou transição para espaço.
- Aceite: analisar caixas reais de plataforma, teto e paredes; acompanhar os
  trens nos dois tiles por uma volta e verificar que saltos nunca expõem peças.
  Capturas WebGL nos dois viewports, render budget e revisão humana são gates.
