# Stage 1: identidade futurista colorida (1.27.186)

O feedback de homologação pede uma cidade mais colorida, com néon visível, sem voltar à iluminação monocromática rosa/azul ou a objetos sem função.

- A cidade urbana deve ter fachadas de aço pintado, vidro, cobre e pedra com contraste cromático; o néon se concentra em elementos arquitetônicos, letreiros, térreos e sinalização de mobilidade.
- Três distritos reconhecíveis pelo conjunto: corporativo (ciano e jade), entretenimento (violeta e coral), transporte (âmbar e verde-água). Os neons das bordas das torres devem ser mais legíveis em Medium e High; as linhas não podem se desconectar das fachadas.
- Céu de crepúsculo com profundidade, luz principal quente, preenchimento frio moderado, e névoa colorida. Não saturar a arena inteira, modificar tiros, inimigos, HUD ou biomas.
- Reusar lotes, instâncias, geometria, texturas e passes existentes. Sem luzes dinâmicas adicionais, novas malhas, alteração de colisões nem aumento de draw calls. Os atributos RGB acrescentados são estáticos. Manter a geometria dos trens, tráfego, pausas, subida e limites de memória/build.
- Validar diversidade da cor efetiva em Medium, consistência entre tiles, posição das bordas, separação da iluminação de setor, e o orçamento QA143. Revisar screenshots WebGL em desktop/mobile; avaliar FPS em dispositivo físico antes de afirmar ganhos.
- Reduzir as atualizações da matriz dos pedestres ao intervalo efetivamente animado, preservando todos os dados quando vários updates antecedem o próximo render.
