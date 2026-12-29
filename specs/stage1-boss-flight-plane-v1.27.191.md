# Chefe orbital da fase 1: interceptação e combate no plano do piloto

## Escopo

Rok emerge do hangar em 3 s e passa a combater em um corredor relativo ao
piloto (centro dentro de 12 unidades em X e 8 em Y). Não altera o plano de
chefes terrestres nem o voo do piloto.

O limite vertical real do voo orbital é 184. A mira do ataque físico e o
radar tático devem usar esse mesmo limite, não o antigo teto terrestre.
O radar mantém uma janela vertical local de 47 unidades junto à área de
ameaça, limitada ao corredor alcançável. A busca por uma esquiva considera
os limites completos do voo.

## Aceite

- Com comandos reais, alcançar as extremidades de voo sem descer para
  localizar os geradores de Rok; a posição do chefe não move a nave.
- Na altitude 184 o ataque físico anuncia a zona da nave e não uma zona
  inacessível 132 unidades abaixo.
- Durante a preparação, deslocar-se para fora da zona marcada evita o
  golpe; a mira não acompanha o jogador depois de fixada.
- O radar mostra a ameaça e uma saída alcançável, inclusive na borda
  superior. A indicação segura não pode estar dentro do dano real.
- Preservar os limites e as assinaturas dos demais setores, pausa e retry.

Testes de runtime com o harness de laboratório e validação visual desktop e
mobile no SHA final. Homologação humana continua obrigatória.
