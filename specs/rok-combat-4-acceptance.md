# Rok 4.0 — contrato de aceitação

Refs #264, #231, #516. Escopo inicial: setor 0; Colosso em entrega separada. Não alterar reator ou outros setores.

## Diagnóstico

`chooseBossIntent` favorece pinça em flanco ou ciclo não divisível por três; a seleção posterior passa por `adaptiveBossAttack`. A colisão e radar compartilham `bossExclusiveFootprint`; `bossMeleePose` já diferencia investida e pinça. Preservar IDs existentes e auditar seleção final após adaptação.

## Critérios observáveis

- Três golpes físicos distintos: pinça, investida e varredura de asa (proposta, sujeita a revisão visual). A terceira mecânica exige origem visível, animação, footprint e colisão próprios; não basta trocar projéteis.
- Em sequência de ataques físicos com ambas as peças intactas, não repetir consecutivamente o mesmo golpe; testar piloto parado no flanco, frontal, boost e teto orbital. Rajada não conta como diversidade física.
- Fases de HP 65% e 30% alteram escolhas e recuperação, sem eliminar aviso ou janela de esquiva. Peças destruídas não executam ataques que dependam delas.
- Travar alvo X/Y no windup; deslocamento posterior do piloto não retargeta o strike. Preservar teto orbital 184, radar e mira na altitude real; alvos terrestres inalterados.
- Após esquiva real, recuperação expõe vulnerabilidade por janela observável; acerto do golpe não concede a mesma recompensa. Preservar orçamento de dano e inventário.
- Pausa congela relógio; reinício limpa histórico. Comparar 30/60 FPS e teclado/toque.

## Matriz de validação

Node: sequência por fase e padrão, componentes destruídos, alvo travado, limites X/Y, hit/miss nas bordas do footprint, recuperação, pausa/reinício, demais setores sem regressão. Playwright desktop/mobile: observar três golpes, radar versus colisão, esquiva no teto e flanco, contra-ataque e transição orbital. Capturar evidência visual e telemetria Alto/Médio; não inferir FPS de testes unitários.

## Gates

Preparar release antes de editar src conforme AGENTS.md; format, build, validate, browser FULL e revisão do SHA final. Homologação humana antes de produção. Este documento não representa implementação nem testes executados.
