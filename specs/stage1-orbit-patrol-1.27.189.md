# Continuidade das patrulhas orbitais (1.27.189)

- Se todas as ameaças aéreas à frente forem eliminadas durante o combate orbital
  ativo da fase 1, reduzir somente a espera restante da próxima formação para
  até 1,1 s. Não criar outro caminho de spawn; manter ciclos de formações,
  limites de dificuldade, breve aproximação do fundo e teto de seis caças no Normal.
- Quando o piloto estiver no limite horizontal/vertical em órbita, acomodar
  a faixa de formação dentro da região alcançável sem colapsar todos os
  deslocamentos na mesma coordenada. O piloto continua livre para manobrar;
  não fixar inimigos no centro e não teletransportar entidades existentes.
- Preservar o trem, subchefe urbano, BOOST/assistência, travessia de 22 s,
  cinco segundos de recuperação orbital e aviso/entrada do chefe. Não mudar
  outras fases, native ou fixtures sem setpieces.
- Regressão: rota Normal com piloto agressivo no extremo alto/lateral,
  Fire em rajadas, seed 7, viewport 390 x 844. Antes do aviso do chefe,
  medir contato alcançável a cada 0,5 s; confirmar maior vazio <= 6 s,
  alternância de ciclos e teto de seis caças. Medir também piloto passivo,
  preservar gates existentes e verificar visão desktop/mobile na CI.
