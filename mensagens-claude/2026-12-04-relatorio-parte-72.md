# Relatório das Partes 71 e 72 (04/12, manhã; commit `a77d082`, no site)

1. **A escolha da dificuldade (72.1) já funcionava:** clicar na parada no mapa da Caravana a escolhe e começa a partida naquele lugar, e as paradas não descobertas aparecem com cadeado. O que faltava agora está na tela: a frase "Escolha onde começar: quanto mais longe, mais difícil (e mais caro)" e o nome da dificuldade em cada parada, na cor dela (Muito fácil, Fácil, Média, Difícil e Chefe), com o preço "N de ouro".
2. **O mapa da conta do Pablo foi liberado (72.2):** o `npm run liberar:mapa` gravou pelo `salvar_progresso`, com a sessão única e a versão 635 → 636. A névoa ficou toda revelada (27.156 de 27.156 células), com 15 áreas, as 11 regiões e as 5 paradas da Caravana abertas. O ouro (2142), os personagens e os itens não mudaram.
3. **Para ver o mapa novo:** se o jogo estava aberto no navegador, saia da conta e entre de novo. A versão do banco é mais nova e vale no lugar da do navegador. Depois, o Tab mostra a Floresta toda e a Caravana mostra as 5 paradas.
4. **O nome Fractum (71):** está na tela inicial, no título da aba (o site já mostra "Fractum"), no app instalável e no README (com o parágrafo para qualquer pessoa).
5. **Testes:** 1.293 unitários, lint, build e o `conferir:site` (11/11) passaram.
6. **O que não fiz por falta de tempo:**
   - na 71: o Conceito em .docx e o PDF, e o `testar:botoes`;
   - não conferi o título grande da tela inicial com "Fractum" no claro, no escuro e no celular;
   - na 72: o print da Caravana no celular, a viagem testada parada por parada no navegador, a coluna "Onde usar no site", a colinha do README (72.3) e os blocos "Como funciona por dentro" do guia (72.4).
