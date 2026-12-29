# v1.27.178: patrulhas urbanas e silhuetas aéreas

Objetivo: converter parte da abertura da cidade em combate contra veículos hostis reais,
sem aumentar a quantidade de caças ativos nem reabrir a janela cinematográfica do trem.

- Campanha web, fase 1 com setpieces: onda 1 inclui tanque e motocicleta blindada; onda 2
  inclui walker e carro blindado. Cada patrulha ocupa uma faixa diferente da rua e possui,
  no máximo, duas unidades terrestres ativas. A próxima onda mantém o tanque.
- Moto: perfil estreito, duas rodas, movimento lateral limitado dentro da faixa, tiro simples.
  Carro: quatro rodas, cabine blindada, dois canhões, mais resistente, disparo duplo.
  Ambos são alvos reais, com hitbox, pontuação, pausa, reinício e descarte no caminho existente.
- Os três papéis aéreos existentes da fase 1 distinguem também porte: interceptor leve,
  perseguidor padrão e bombardeiro pesado. Colisão acompanha a escala; não alterar
  padrões de disparo, onda inicial, orçamentos de caças, controle ou campanha nativa.
- Nenhum novo spawn terrestre durante trem, subchefe, boost, subida ou órbita.
- Aceite: observar os quatro tipos na rota normal antes do trem; verificar limite
  simultâneo, perfis físicos finitos, disparos, pausa, reset e destruição por bomba.
  Rodar testes de regressão, build e gates; captura WebGL desktop/mobile e FPS real
  continuam requisitos de homologação, não inferências obtidas do harness.
