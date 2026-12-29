# Graphics 5.0, primeira entrega (v1.27.182)

Reduzir o custo geométrico das duas camadas de janelas rasas da cidade
Matrix (modo Alto), sem remover nenhuma janela, material ou posição.
As janelas emissivas de face frontal têm profundidade de apenas 0.15 e
podem usar a face +Z original em vez das seis faces do cubo. Manter os
volumes laterais, marquises, pontes e todos os elementos funcionais.

- Preservar transformações das instâncias, materiais, UV e superfície +Z.
- Não mudar qualidade gráfica, contagem de janelas, chamadas de desenho
  dos lotes, slots, animação, colisão, câmera, visibilidade dos trens ou HUD.
- Testar a economia real de triângulos potenciais a partir das geometrias
  e contagem em ambos os tiles, e comparar pixels e triângulos submetidos
  no mesmo checkpoint WebGL High, seed fixo, desktop e mobile (quatro
  lotes, nenhuma chamada adicional, pelo menos 10% de redução no frame
  completo, menos de 2% de pixels materialmente diferentes).
- Corrigir a atribuição de draws do teste de maglev v1.27.181: o contêiner
  orbital é um Group sem nome. Os logs confirmam livery submetida com
  root=Group. Identificar o distrito e a composição pelo ancestral real,
  mantendo o teste estrito em relação ao trem próximo.
- Não afirmar ganho de FPS físico sem nova medição em hardware.
