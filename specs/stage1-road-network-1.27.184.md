# Stage 1: rede viária e acabamento urbano (1.27.184)

## Problemas observáveis

Os veículos de rua flutuavam cerca de uma unidade acima do asfalto, podiam ter sentidos/velocidades diferentes na mesma faixa e os períodos das rotas (1.800) divergiam do tile urbano (1.900). A avenida usava uma grade luminosa genérica em vez de sinalização viária.

## Aceite

- Rodas dos ônibus e carros encostam no asfalto y=-7. Sem oscilação vertical artificial.
- Tráfego à direita, faixas internas e externas diferenciadas, ônibus na faixa externa exclusiva, faixa de serviço para os obstáculos urbanos da v1.27.183. Sem cruzar contramão ou sobrepor veículos nas faixas.
- Posições periódicas sobre o período de 1.900 unidades com fases terrestres iguais nos tiles contíguos: o fluxo passa pela junção sem lacuna ou teleportes locais visíveis. Espaçamento fixo por faixa evita ultrapassagem/choque entre veículos decorativos. Velocidades diferentes entre faixas, não dentro de uma mesma fila.
- Asfalto com variação de grão de escala ampla, marcas de pista coerentes com os centros das faixas e pavimento de calçada separado. Detalhe dependente de qualidade e distância. Tons naturais, luzes frontais quentes e diversidade de cores nos veículos. Nenhum novo passe de pós-processamento, luz, malha ou draw de trânsito.
- Manter 12/8 carros, 4/2 ônibus, 13/7 táxis e 6/3 embarcações decorativas em Alto/Médio; os 22 batches e comportamento de táxis/evacuação, patrulhas inimigas, pausa, reinício, subida e outras fases. Sem transformar civis em colisores de gameplay.
- Testar contato físico das malhas (não apenas a altura do centro), offsets entre faixas e veículos, direção por matriz, repetição e continuidade em dois tiles, efeitos de qualidade e non-city. Browser real desktop/mobile e revisão visual ainda obrigatórios.
