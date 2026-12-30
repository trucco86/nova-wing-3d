# Setor 03: câmara rochosa e legibilidade

Refina a candidata integrada v1.27.201. A luta final precisa parecer dentro da megapedra, não em um anel artificial no espaço. Preservar a nave, o chefe, a colisão, o controle orbital e as transições existentes.

- Aumentar moderadamente a legibilidade das faces rochosas no túnel com materiais PBR e iluminação de base não saturada. Paleta mineral neutra em vez de roxo escuro; preservar a leitura dos tiros, alertas e anéis.
- Substituir os três aros artificiais no combate por paredes facetadas, em profundidade, com veios minerais descontínuos. Manter a região central de raio 60 livre em todas as bateladas, sem adicionar paredes invisíveis, novos danos ou obstáculos de combate.
- Exibir a câmara apenas em boss e liberar instâncias na destruição; reutilizar geometrias e materiais existentes. Limitar a dois lotes instanciados, sem luz nova ou alocação por frame.
- Critérios: testes do raio livre, visibilidade e reset de fase; trajetória completa do asteroide e obstáculos preservados; capturas desktop/mobile do exterior, entrada, interior e chefe. Revisar iluminação e composição e medir desempenho antes do merge. CI FULL e homologação humana antes da produção.

## Refinamento v1.27.203: câmara fechada e custo medido

- A revisão visual de v1.27.202 detectou céu entre as rochas da arena. Acrescentar somente uma casca mineral facetada, fechada atrás das paredes, com faces voltadas para o interior, sem luz ou efeito de pós-processamento adicional.
- A casca é visual: abarca centro e câmeras da batalha, não entra no cálculo de colisão, não altera movimento, ataques, dano ou progressão. Mantém a arena com no máximo três unidades de desenho: dois lotes existentes e uma malha estática; geometria da casca limitada a 320 triângulos.
- Aceite estrutural: raios de pontos internos encontram parede em todas as direções; a casca some fora da fase boss, é descartada junto do cenário e não bloqueia tiros.
- Aceite WebGL: capturar antes/depois no mesmo checkpoint com semente e viewport fixos, desktop e mobile; verificar que a casca efetivamente aparece e acrescenta no máximo uma draw call e 320 triângulos. Medir p50/p95 de amostras alternadas do render sincronizado no mesmo runner; não tratar SwiftShader como FPS de dispositivo. Revisar capturas e custo antes de integrar.
