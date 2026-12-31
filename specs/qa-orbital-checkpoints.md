# Laboratório QA: momentos da transição orbital

Base: laboratório fixo de HML #523. Candidata isolada; não altera o PR em validação.

- No setor 1, acrescente três entradas reais: Super Boost pronto (após subchefe), travessia atmosférica já iniciada (8 s de subida), patrulha orbital após breve recuperação (5,5 s). Nos outros setores, ocultar e desabilitar os atalhos; rejeitar entrada direta inválida.
- Usar a máquina de estados orbital existente. Somente a sessão QA pode preparar checkpoints; não mudar regras de campanha, respawn, save, ranking nem os requisitos do Boost normal.
- Ativar encontros e anéis normais no checkpoint, sem fixtures de alvos. Preservar subchefe já superado, despertar inimigos dentro das regras de pacing; manter aviso, energia e teto coerentes.
- Pausar, reiniciar e sair preservam isolamento e retornam ao checkpoint escolhido. Os atalhos existentes de início, subchefe, chefe, Europa e laboratório RPG ficam intactos.
- Aceite Node harness: rejeição em setor errado e PROD; estado boost/atmosfera/orbit, menu, avanço real, inimigos e anéis em órbita e reinício. Browser desktop/mobile: selecionar e entrar pelo menu real, confirmar HUD e captura. FULL e smoke de HML continuam necessários antes de integração.

- Camera: initialize chase rig at the final checkpoint altitude before the first playable frame, including restart. Preserve normal campaign smoothing. Verify immediate camera offset and desktop/mobile captures; review ship visibility and controls before merge.
