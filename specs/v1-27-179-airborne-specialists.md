# v1.27.179: aeronaves especialistas

- Preservar as duas primeiras formações e os três papéis clássicos (perseguidor,
  interceptor e bombardeiro). A partir da terceira formação web com pelo menos
  duas aeronaves, uma única vaga secundária alterna drone e nave de ataque pesado.
  Patrulhas unitárias, nativo e limites de entidades continuam intactos.
- Drone: silhueta compacta sem cabine, dois propulsores, desvio ágil, passagem curta,
  tiro simples e baixa resistência. Nave pesada: casco largo blindado, canhões
  externos, aproximação mais lenta e sustentada, tiros duplos e resistência elevada.
- Geometria original compartilhada por clones, cada projétil nasce de um canhão
  visível, hitboxes cobrem o casco e o aviso de carga permanece antes do disparo.
  Calcular a transformação dos canhões uma vez por salva, sem alterar a verificação
  de colisão, orçamento de projéteis ou velocidade global do jogo.
- Manter subchefe urbano, Super Boost, trem, patrulhas terrestres e sequência de
  dez setores. Sem alterações em controles, progressão, chefes e nativo.
- Aceite: papéis clássicos continuam nas primeiras ondas; especialistas aparecem
  na simulação real, sem exceder o limite por formação e com pausa/reset intactos.
  Conferir modelos, tiros reais, colisões, testes de campanha, render WebGL desktop
  e mobile. FPS de dispositivo físico continua pendente até medição.
