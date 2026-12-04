# O que conferir antes de entregar e da apresentação (04/12/2026)

Uma lista curta para o grupo passar antes de mandar o trabalho. Cada item diz onde olhar e o que deve aparecer.

## No site (https://jogo-rpg-six.vercel.app)

- [ ] A Tela inicial abre com a fogueira e os 5 heróis; trocar o tema nas Configurações troca entre dia e noite.
- [ ] "Iniciar jogo" → "Jogar como convidado" → narrativa → escolher a classe → o Reino aparece.
- [ ] Jogar → Floresta → Caravana → Preparação → "Começar partida": a Floresta em pixel art, com os heróis do Pablo.
- [ ] Na partida: andar (W A S D ou setas), atacar (clique), Tab (mapa grande), aspas ou I (mochila), Q (voltar ao Reino).
- [ ] Voltar ao Reino e ver o Resumo com o ouro, o XP e os itens.
- [ ] Salão da Glória: o pódio e as Conquistas.
- [ ] A Floresta: o começo ao pé das montanhas, o mapa (Tab) em papel com o formato do mapa do mundo, o mar e as montanhas.
- [ ] A Caravana: o cocheiro, o mapa das paradas (as não descobertas com cadeado) e a viagem da carroça.
- [ ] A justa (o estandarte no Planalto): dois jogadores no mesmo teclado (W A S D, E e R; as setas, o ponto e a tecla depois dele) e no celular (as duas metades, dois dedos juntos).
- [ ] No celular (deitado): o joystick, o ataque e a mochila com o dedo.
- [ ] Com uma conta: entrar, jogar uma partida e ver o ranking.
- [ ] Com a conta da equipe: "Entrar como dev" → a Administração abre (depois dos SQL 006, 007 e 008).
- [ ] **DW2 (Parte 70):** seguir o [roteiro da demonstração](roteiro-da-demonstracao-dw2.md): as rotas (`/entrar`, `/cadastro`, `/ranking`, `/reino`, `/jogar`, `/conta`) e a "Página não encontrada"; jogar sem conta e "Entrar para o ranking"; o recorde em `/conta` depois do F5; a pontuação menor que não substitui o recorde.
- [ ] O cadastro com tudo errado mostra a mensagem do Zod embaixo de cada campo.
- [ ] Os minijogos (Fazenda, Lago e Mina) em pixel art, com o herói; no Mercado, na Forja e na Guilda, a "Próxima fala" e o "Voltar" dentro das seções.
- [ ] O dash muitas vezes seguidas, encostado nas paredes e no meio dos monstros: nada trava.

## No banco (Supabase)

- [ ] Os SQL 001 a 012 rodados (o **012, o recorde**, é o último; sem ele, `/conta` diz "O recorde chega com a próxima atualização do banco") (o passo a passo diz quais faltam: [Supabase_passo_a_passo.md](Supabase_passo_a_passo.md)).
- [ ] `npm run conferir:configuracao` sem nenhum "FALHOU".
- [ ] `npm run conferir:equipe`: o dono, o Lucas e o Uener com o papel e o título certos.
- [ ] As contas de teste (TesteB e TesteC) fora do ranking público.

## Na documentação

- [ ] O Conceito em PDF atualizado: [ideias/01_Conceito_do_Jogo.pdf](ideias/01_Conceito_do_Jogo.pdf).
- [ ] Os diagramas (casos de uso e atividades) em [diagramas/](diagramas/).
- [ ] Os protótipos (claro, escuro e celular) em [prototipos/](prototipos/README.md).
- [ ] Requisitos, casos de uso, histórias e a matriz em [docAdicional/](docAdicional/).
- [ ] O README da raiz com o link do jogo e o papel de cada um.
- [ ] A especificação do professor, item por item: [Especificacao_do_professor.md](Especificacao_do_professor.md).

## No código (programacao/)

- [ ] `npm test`, `npm run lint` e `npm run build` sem erro.
- [ ] Os roteiros do navegador (com o notebook na tomada): `testar:floresta`, `testar:reino`, `testar:celular`, `testar:rotas:jogo`, `testar:dash`, `testar:botoes`, `testar:camadas`, `testar:som`, `testar:arte`, `testar:paredes`, `testar:criacoes`, `testar:desempenho` e `testar:contas`.
- [ ] Nenhuma senha ou chave secreta no GitHub (só o `.env.example`, com os nomes).

## Para depois da entrega (anotado, não feito)

- O Reino refeito a partir da imagem antiga do Pablo.
- A aposta de um item entre os dois jogadores da justa.
- Os outros biomas (Deserto, Tundra e Vulcânico), o multiplayer e as habilidades que faltam nas árvores.
