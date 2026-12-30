# Setor 03: cinturão de asteroides

- Não exibir lua/planeta genérico na aproximação, entrada, interior, arena ou fuga. Preservar a megapedra, estrelas quando em espaço aberto e as transições do corredor.
- Aumentar moderadamente a iluminação das rochas e preservar o contraste de inimigos, tiros e anéis.
- Duas rochas de fundo se aproximam, entram em contato visível e recuam, soltando até doze fragmentos em lote instanciado. A colisão é entre rochas fora da faixa jogável; não há dano ou deslocamento da nave. Um tremor curto por impacto, sem travar controles.
- Disparar no início da aproximação em tempo de simulação. Pausa congela, reinício limpa o impacto, entrada na caverna oculta o conjunto. Sem criar objetos por quadro.
- QA: checar cenário espacial sem globo, duas rochas antes e depois do impacto, fragmentos e um evento por ciclo, visibilidade externa/interna, movimento e ausência de dano; capturas desktop/mobile. Gate format/build/validate e browser FULL antes de merge. Comparar desempenho com baseline.
- Fora do escopo deste incremento: nova geometria/ataques do Perfurador e colisões físicas com fragmentos dentro da arena. A entrada e combate devem permanecer jogáveis.

- Alteração intencional de contrato: os testes sector-palette e stage-combat-variety exigiam o antigo globo no setor 03; agora devem impedir o retorno do globo em todos os estados, preservando os testes de Lua da cidade e Europa.

## Refinamento após inspeção visual

- A captura do primeiro impacto revelou desaparecimento simultâneo das 60 rochas ao reciclar o lote. Reciclar individualmente a coordenada Z no mesmo buffer de instâncias, mantendo uma densidade contínua na faixa visível; reset restaura posições.
- Superfícies facetadas com a geometria mineral já usada na caverna; abertura mais legível, impactos maiores e mais próximos, ainda fora da faixa jogável. Mantém 12 fragmentos e 60 instâncias.
