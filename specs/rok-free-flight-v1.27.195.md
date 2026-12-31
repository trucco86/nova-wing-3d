# Rok: voo livre na arena orbital (v1.27.195)

Regressão relatada pelo jogador em 28/12: o chefe acompanha cada mudança X/Y do piloto; a câmera e nave continuam livres, mas o deslocamento relativo desaparece. A regra de proximidade permanente da spec v1.27.191 fica substituída por aproximação inicial e reencontro limitado; o radar, teto orbital e mira latched da v1.27.191 permanecem.

- A entrada de 3 s no hangar e a interceptação inicial continuam. Desde o primeiro frame da entrada, a âncora inicial é fixa; a posição de Rok é independente da posição instantânea do piloto; sem alterar limites, velocidade, câmera ou J/L/toque.
- Na preparação do ataque, o chefe se aproxima de um alvo fixado, com velocidade limitada e zona de liberdade. Durante golpe e recuperação, o corpo usa movimentos próprios; o alvo não muda quando o jogador esquiva. O deslocamento da investida respeita a mira latched, não o piloto atual.
- Durante manobra, se o jogador se afastar bastante, o chefe pode se reposicionar gradualmente; manter espaço para voar ao redor, subir/descer e trocar de flanco. Nunca prender a nave nem requerer que desça ao antigo teto terrestre para recuperar o combate.
- No início da primeira preparação no teto, geradores acessíveis e radar coerente, sem alterar as assinaturas Boss Combat 4.0 nem os outros setores.
- Aceite de regressão: a nave consegue deslocar mais de 15 unidades durante o windup; o centro do chefe não copia esse deslocamento; distância relativa se abre, a mira inicial permanece fixa e o radar indica saída. Também atravessar lateralmente, variar altura, orbitar, e confirmar reencontro após manobra sem teleportar o centro.
- Capturas WebGL desktop/mobile, QA observacional amostrado, npm validate e CI FULL no SHA final; aprovação humana antes de produção. Sem alteração da candidata HML #523.

- Regressão 29/12: deslocamento lateral e vertical durante os primeiros três segundos não altera a trajetória de emergência. A vulnerabilidade não governa o voo.

## Regressão confirmada em 31/12 (candidata v1.27.204)

- CI 52944315551, SHA 0ae28cb: desktop e mobile falham na mesma asserção, centro dos alvos desloca 20,2003 unidades em 0,75 s após a entrada, limite de aceite 15. Quality aprovado após ajuste do timeout. Não alterar o limiar para obter verde.
- Separar a interceptação inicial da perseguição contínua: capturar um destino de aproximação e manter a trajetória independente de reversões do piloto; permitir reencontro limitado quando o piloto estiver distante. Preservar acesso aos geradores no teto e testes de flanco existentes.
- Validar reversões horizontais e verticais desde o primeiro frame até 4,5 s, chegada natural e laboratório, teclado/toque, pausa/reinício e reencontro posterior. Revisar enquadramento portrait/landscape e ausência de sobreposição radar/Trocar. Não alterar controles ou ranking.
- Preparar release 1.27.204 antes de editar src, executar gates direcionados e FULL, revisar capturas e obter aprovação humana antes de produção. A branch de diagnóstico #531 e a candidata #532 permanecem intactas.
