# Sobrecarga elétrica encadeada (1.27.190)

- Web: quando o disparo teleguiado de plasma carregado por 10 s ou mais acerta
  um inimigo e causa dano, a descarga salta do ponto de impacto para até três
  inimigos comuns à frente. Cada salto tem alcance máximo de 32 unidades e
  exige linha desobstruída (incluindo obstáculos e sólidos urbanos ativos).
- O dano diminui a cada salto (30%, 22%, 15% do poder do disparo, teto de 42
  no primeiro salto, com o mesmo fator de redução nos seguintes). Cada alvo é atingido no máximo uma vez pelo mesmo disparo.
  O primeiro impacto confirmado consome a possibilidade de descarga.
- Os raios têm posição física e retornam acertos/dano reais; não são um
  pulso global. Dano e morte passam pelo caminho normal (XP, créditos, score).
  Não atingir subchefes, rivais, bases ou chefes com os saltos. A colisão
  primária do orbe mantém o dano, homing, reservas e blindagens atuais.
- Raios claros com geometria/material compartilhados, até três segmentos
  encadeados simultâneos reutilizáveis, duração de 0,28 s; pausa congela e
  reinício limpa os efeitos. Sem criação de geometrias por quadro.
- Testar limiar de carga, seleção por alcance, obstrução, dano decrescente,
  exclusão de elites, alvo único, limite de efeitos, dano no jogo real,
  comportamento após pausa/reinício e ausência de descarga normal.
