# Perfil de custo de renderização por grupo na cidade

## Objetivo

Identificar os maiores consumidores de chamadas e triângulos na fase 1 antes de alterar
a geometria ou a qualidade visual. A amostra QA113 da v1.27.167 registrou 680 chamadas
e 902.742 triângulos no cenário mobile; esses contadores não medem duração da GPU.

## Contratos

- Somente a fixture privada de testes pode capturar a atribuição, por solicitação explícita.
- A captura executa um frame no mesmo relógio do cenário, preservando câmera, qualidade,
  visibilidade, física e controles.
- Registrar deltas reais de `renderer.info.render` em `renderBufferDirect`,
  agrupados por raiz, objeto nomeado mais próximo e tipo de material.
- Separar cenas auxiliares e contabilizar a diferença para os totais da cena como não atribuída;
  não representar estimativas de geometria como medições.
- Restaurar o método do renderer e o estado de captura mesmo em caso de exceção.
- Não modificar a distribuição de produção, nem diminuir os limites ou a cobertura visual de QA113.

## Aceite

- Playwright desktop e mobile: a atribuição inclui chamadas e triângulos reais,
  cobre mais de 80% das chamadas da cena e não excede os contadores medidos.
- Anexar a lista de grupos e os totais; registrar os 12 maiores grupos por chamadas
  e por triângulos no log de QA113.
- Preservar as validações de visibilidade, screenshot e ausência de erros WebGL.
- Tratar FPS físico, p95/p99 e análise de transições separadamente: SwiftShader não
  certifica desempenho em hardware real.
