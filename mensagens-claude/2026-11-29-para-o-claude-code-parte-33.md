# Para o Claude Code: Parte 33 (29/11, noite)

**Modelo:** Opus 5.5, esforço **alto**. As regras do `CLAUDE.md` continuam valendo.

O Pablo testou no site e achou 2 problemas:

## 1. Justa: o Jogador 2 não ataca (bug, prioridade)
O J2 não consegue atacar no computador. O ataque é o Ctrl direito, com o 1 do teclado numérico como alternativa.
- Descubra a causa antes de corrigir. Pode ser que o navegador ou o Windows não diferencie o `ControlRight`, ou que o
  Ctrl seja capturado como atalho, ou que o teclado do notebook não tenha teclado numérico.
- Corrija de um jeito que funcione em **qualquer notebook**. Se o Ctrl ou o Shift direitos não forem confiáveis, troque
  para teclas comuns perto das setas, por exemplo **`.` (ponto) = atacar e `/` (ou `;`) = defender**, e mantenha as
  antigas como alternativa. Atualize as teclas mostradas na tela e o README.
- Confira também se o **defender** do J2 funciona e se o celular (o lado direito da tela) ataca e defende.
- Teste automático novo: o J2 escolhe atacar e o ataque aparece no choque; os 4 casos com o J2 (ataque e defesa,
  no teclado e no toque).

## 2. A bolinha da magia do Mago está grande
Diminua o projétil do Mago (o desenho e a área de acerto juntos) para mais ou menos **60 a 70%** do tamanho de agora,
em proporção com os personagens. As explosões e as áreas acompanham na mesma proporção.

## No fim
Rode todos os testes, o lint e o build. Publique o site e escreva o relatório curto em
`mensagens-claude/2026-11-29-relatorio-parte-33.md`, dizendo qual era a causa do bug e quais são as teclas do J2.
