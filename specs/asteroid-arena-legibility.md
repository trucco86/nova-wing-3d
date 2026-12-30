# Setor 03: câmara rochosa e legibilidade

Refina a candidata integrada v1.27.201. A luta final precisa parecer dentro da megapedra, não em um anel artificial no espaço. Preservar a nave, o chefe, a colisão, o controle orbital e as transições existentes.

- Aumentar moderadamente a legibilidade das faces rochosas no túnel com materiais PBR e iluminação de base não saturada. Paleta mineral neutra em vez de roxo escuro; preservar a leitura dos tiros, alertas e anéis.
- Substituir os três aros artificiais no combate por paredes facetadas, em profundidade, com veios minerais descontínuos. Manter a região central de raio 60 livre em todas as bateladas, sem adicionar paredes invisíveis, novos danos ou obstáculos de combate.
- Exibir a câmara apenas em boss e liberar instâncias na destruição; reutilizar geometrias e materiais existentes. Limitar a dois lotes instanciados, sem luz nova ou alocação por frame.
- Critérios: testes do raio livre, visibilidade e reset de fase; trajetória completa do asteroide e obstáculos preservados; capturas desktop/mobile do exterior, entrada, interior e chefe. Revisar iluminação e composição e medir desempenho antes do merge. CI FULL e homologação humana antes da produção.
