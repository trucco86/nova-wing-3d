# Setor 02 — chefe subterrâneo

Status: primeira candidata isolada, entrada subterrânea; modelo segmentado e novos ataques continuam pendentes.

## Contrato

- Entrada emerge do solo, com deslocamento de areia, poeira e tremor localizado; câmera e nave permanecem independentes.
- Ciclo: subterrâneo (rastro visível), aviso de emergência, investida com alvo fixado no aviso, recuperação com segmentos vulneráveis.
- Segundo padrão: onda de choque terrestre com rota aérea segura; terceiro: lançamento de rochas com trajetórias legíveis.
- Abaixo de 40% de vida, encurtar recuperação e alternar padrões sem eliminar janelas de reação. Valores iniciais sujeitos a balanceamento humano.
- Sem dano inevitável durante introdução; não perseguir instantaneamente a posição do piloto durante ataque. Não exigir ficar parado para causar dano.
- Limitar fragmentos e partículas, reutilizar objetos, evitar alocações por frame; tremor visual não altera colisão nem entrada.

## Aceite observável

- Desktop e mobile: emergência parte do terreno; três ataques distinguíveis, avisos visíveis e possibilidade de esquiva em cada um.
- Harness determinístico: alvo travado durante investida; dano apenas em colisão; recuperação vulnerável; transição de fase única; pausa congela relógios; reinício limpa estado e efeitos.
- Playwright: capturas de entrada, aviso, ataque, esquiva e recuperação; testar movimento lateral e vertical, derrota e vitória.
- Comparar frame time p95 e contagem de objetos com baseline no mesmo dispositivo/cenário; investigar regressões superiores a 10% antes de recomendar merge.
- Preparar release antes de editar src; format/build/validate e browser FULL no SHA final, revisão visual e homologação humana antes de produção.

## Fora do escopo

Asteroides do setor 03 e demais chefes em branches separadas. Não modificar #525 ou #526 para implementar este encontro.

## Incremento 1

- Chefe atual integralmente enterrado no frame inicial; trajetória em 3 s converge para posição tática existente, sem nave-mãe. Duas rajadas limitadas de areia reaproveitam pool e tremor apenas visual. Proteção de introdução e comandos preservados.
