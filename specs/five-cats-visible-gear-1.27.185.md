# Progressão visível Five Cats (1.27.185)

## Contrato

- Em uma missão web nova, o terceiro anel azul coletado concede o primeiro pod (anéis 1 e 2 concedem XP). Os próximos marcos são 9 e 15; máximo de três pods, preservando o intervalo de seis após a primeira aquisição. Anel verde não conta. Nativo mantém um pod a cada três anéis.
- Aquisição exibe o pod real e anuncia a quantidade; anéis anteriores mostram XP e progresso até o próximo pod. Pausa e reinício mantêm contratos existentes; saves de pods antigos não são migrados ou duplicados.
- As primeiras evoluções por XP mostram carenagens e canhões salientes e tiros visualmente mais fortes, sem ampliar dano/hitboxes (exceto o efeito de combate do pod desbloqueado mais cedo).
- O hangar apresenta a evolução da nave da campanha salva. O capacete 3D aberto de cada gato tem cor e silhueta próprias; as cinco classes de uniforme existentes adicionam reforços e acabamentos visíveis, sem mudar proporções, face, orelhas ou estatísticas. Retratos 2D não são alterados.
- Renderização em voo: máximo de três lotes de materiais para acessórios estáticos, com paridade de vértices/triângulos e descarte de buffers na troca. O modelo de hangar mantém partes nomeadas. Nenhum acessório aparece sobre o robô; níveis acima do teto visual não realocam geometria.
- Validar progresso, pausa, reinício, limite de pods, caminho nativo, geometria finita e descarte de recursos. Capturas WebGL e homologação humana permanecem gates.
