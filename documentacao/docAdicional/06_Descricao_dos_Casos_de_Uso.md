# Descrição dos Casos de Uso

Atores: **Jogador** e, desde o planejamento de 11/2026, **Desenvolvedor** (só nas opções de desenvolvedor, no simulador e na Área do Desenvolvedor, que é extra). Banco de dados, navegador e IA dos aliados são partes internas do sistema e não aparecem como atores.

Regras de leitura do diagrama: no «include», o caso base **sempre** executa o caso incluído (a seta aponta para o incluído). No «extend», o caso extensor só acontece **quando a condição é verdadeira** (a seta sai da extensão e aponta para o caso base).

## Conta e acesso

| Código | Caso de uso | Tipo | Relacionamentos | Condição | Descrição |
|---|---|---|---|---|---|
| UC01 | Jogar como convidado | Associação | Estendido por UC07 | — | Começa a jogar sem cadastro; o progresso fica só no navegador. |
| UC02 | Cadastrar conta | Associação | Estendido por UC03 | — | Cria a conta com e-mail real, senha e apelido único e recebe o e-mail de confirmação. |
| UC03 | Transferir progresso do convidado | «extend» de UC02 | «include» UC09 | Condição: o cadastro foi feito a partir do modo convidado | No primeiro login da conta nova, todo o progresso do convidado daquele navegador vai para a conta. |
| UC04 | Autenticar-se | Associação | Estendido por UC05, UC06 e UC07 | — | Entra com e-mail e senha (ou "Continuar como ...", se o navegador lembra a conta); cria a sessão única e carrega o progresso. |
| UC05 | Notificar conta em uso | «extend» de UC04 | — | Condição: a conta já tem uma sessão ativa | Bloqueia o acesso e avisa que a conta está aberta em outra máquina ou aba. |
| UC06 | Recuperar senha | «extend» de UC04 | — | Condição: o jogador esqueceu a senha | Envia um link de recuperação ao e-mail da conta; o link abre a tela Senha nova, e depois o jogo volta ao Login. |
| UC07 | Escolher classe inicial | «extend» de UC01 e de UC04 | — | Condição: primeiro acesso (convidado novo ou conta nova sem progresso de convidado) | Mostra a narrativa inicial e as 5 classes; cria o primeiro personagem, que é o primeiro Líder. |
| UC08 | Encerrar sessão | Associação | «include» UC09 | — | Sai da conta (ou, no modo convidado, sai do jogo) salvando o progresso; a página recarrega e volta à Tela Inicial. |

## Compartilhado

| Código | Caso de uso | Tipo | Relacionamentos | Condição | Descrição |
|---|---|---|---|---|---|
| UC09 | Salvar progresso | Incluído por UC03, UC08, UC26 e UC41 | — | — | Grava o estado no navegador e, para contas, envia ao Supabase com controle de versão. |

## Informações e preferências

| Código | Caso de uso | Tipo | Relacionamentos | Condição | Descrição |
|---|---|---|---|---|---|
| UC10 | Consultar instruções do jogo | Associação | — | — | Mostra os controles e as regras atuais (Como jogar), inclusive o arco do Arqueiro, os itens no chão e a volta ao Reino. |
| UC11 | Visualizar Ranking | Associação | Estendido por UC12 | — | Abre o Salão da Glória e consulta as abas do ranking, mesmo sem login. |
| UC12 | Visualizar histórico de partidas | «extend» de UC11 | — | Condição: jogador logado com conta | Lista todas as partidas do próprio jogador, 20 por página, numa aba do Salão da Glória. |
| UC13 | Visualizar conquistas | Associação | — | — | Mostra as conquistas, o progresso e as recompensas, numa aba do Salão da Glória. |
| UC14 | Configurar preferências | Associação | — | — | Liga ou desliga Música, Som e o mudo (também pela tecla M), troca o tema, liga ou desliga a tela cheia e, fora da partida, acessa as opções de conta. Parte 20: o tema claro é o dia e o escuro é a noite (na Tela inicial, no Reino, no Mapa e na partida). |

## Reino

| Código | Caso de uso | Tipo | Relacionamentos | Condição | Descrição |
|---|---|---|---|---|---|
| UC15 | Gerenciar Mochila | Associação | — | — | Vê itens, função, descrição e peso; mexe nos itens com o mouse, como num inventário (pegar a pilha, a metade, pôr, trocar); descarta pela lixeira ou escolhendo a quantidade (1, várias ou todas), sempre com confirmação. |
| UC16 | Negociar no Mercado | Associação | — | — | Compra, vende e troca itens com NPCs. **Feito em 11/2026:** começa pela conversa com o comerciante («include» UC45). |
| UC17 | Gerenciar equipamentos (Forja) | Associação | Estendido por UC18 | — | Equipa os personagens e compra e vende equipamentos. **Feito em 11/2026:** começa pela conversa com o ferreiro («include» UC45). |
| UC18 | Fabricar equipamento | «extend» de UC17 | — | Condição: possuir os materiais e o ouro da receita | Fabrica um equipamento a partir de uma receita. |
| UC19 | Gerenciar personagens (Árvores de Habilidades) | Associação | Estendido por UC20 | — | Distribui atributos, evolui habilidades e escolhe as 3 ativas de cada personagem. |
| UC20 | Redefinir atributos | «extend» de UC19 | — | Condição: possuir o pergaminho de redefinição | Devolve os pontos de atributo de um personagem para redistribuir. |
| UC21 | Gerenciar missões (Guilda) | Associação | Estendido por UC22, UC23 e UC24 | — | Mostra a missão ativa, o progresso e o quadro de missões. **Feito em 11/2026:** começa pela conversa com a mestra da Guilda («include» UC45). |
| UC22 | Aceitar missão | «extend» de UC21 | — | Condição: não há missão ativa | Pega uma missão do quadro. |
| UC23 | Entregar missão | «extend» de UC21 | — | Condição: objetivo cumprido no momento da entrega | Entrega a missão e recebe a recompensa. |
| UC24 | Abandonar missão | «extend» de UC21 | — | Condição: há missão ativa | Cancela a missão pagando a multa. |
| UC25 | Contratar personagem (Guilda) | Associação | — | — | Contrata personagens temporários ou permanentes de classes que ainda não possui. |

## Partida

| Código | Caso de uso | Tipo | Relacionamentos | Condição | Descrição |
|---|---|---|---|---|---|
| UC26 | Iniciar partida | Associação | «include» UC27, UC29 e UC09; estendido por UC28 e UC30 | — | Abre o mapa, passa pela preparação e começa a partida. Da preparação dá para voltar ao Mapa ou ao Reino. |
| UC27 | Selecionar bioma | Incluído por UC26 | — | — | Escolhe Floresta, Deserto, Tundra ou Vulcânico no mapa em ovo, clicando no desenho do bioma (o contorno dourado acende em volta dele e mostra o nome; os de fora do beta mostram o cadeado e "Em breve" ao passar o mouse e não abrem); o castelo do Planalto volta ao Reino. Parte 19: a Floresta é um leque em mundo aberto (rios com pontes, regiões em manchas, penhascos sobre o mar). Parte 25: a Caravana tem o cocheiro, o mapa das paradas (só os lugares já descobertos) e a cena da viagem; Parte 23: a Floresta é o recorte do mapa do mundo. |
| UC28 | Escolher ponto de partida (dificuldade) — **substituído pelo UC44 (Caravana, Parte 7)** | «extend» de UC26 | — | Condição: já ter descoberto outras regiões do bioma | Escolhe nascer na região Fácil, Média, Difícil ou Muito difícil, entre as já descobertas; sem outra descoberta, a tela não aparece. **Substituído pelo UC44 (Viajar de Caravana).** |
| UC29 | Selecionar Líder | Incluído por UC26 | — | — | Escolhe o personagem controlado entre os permanentes. |
| UC30 | Preparar mochila da partida | «extend» de UC26 | — | Condição: o jogador quer levar itens | Leva itens da Mochila do Reino respeitando o limite de peso. |
| UC31 | Jogar partida | Associação | «include» UC41; estendido por UC32 e UC35 a UC40 | — | Estado "jogo em andamento": o jogador controla o Líder e os aliados agem sozinhos, com uma IA que melhora com o nível de cada personagem (básica, média e avançada), sem que um nível atrapalhe o outro. O Sacerdote cura sempre que alguém não está com a vida cheia. Só o Líder esquiva. Começa com uma tela de carregamento (progresso real e uma dica); o HUD é translúcido, em grupos nos cantos. **Feito em 11/2026:** mapa fixo maior, com zonas neutras e o minimapa que acompanha o Líder (o mapa inteiro na pausa); animais pacíficos nas zonas neutras e cada mob na sua área (Parte 6a). |
| UC32 | Combater monstros | «extend» de UC31 | Estendido por UC33 e UC34 | Condição: há mob hostil por perto | Luta em tempo real: o clique faz o ataque básico da classe do Líder (o Arqueiro segura o clique para carregar o arco e solta para atirar); a esquiva não deixa levar dano durante o avanço; há knockback e breve imunidade. O escudo do Tanque segura só golpes e tiros de frente, até um limite pela Força dele (acima, rompe e ele leva o dano inteiro); ataques em área o atingem. O Líder nunca é teletransportado ao encostar em pedra, mata ou borda. **Planejado (11/2026):** os mobs novos, cada um na sua área, e os grupos do acampamento e do forte goblin. |
| UC33 | Usar habilidade | «extend» de UC32 | — | Condição: mana e recarga disponíveis | Usa uma das 3 habilidades ativas com as teclas 1, 2 e 3. |
| UC34 | Enfrentar Boss | «extend» de UC32 | — | Condição: o grupo está no domínio de um Boss | Luta contra um Boss, com taxas maiores dentro do domínio dele; cada ataque é avisado no chão antes do golpe. **Planejado (11/2026):** o Boss da Floresta passa a ser o Ogro. |
| UC35 | Explorar e coletar recursos | «extend» de UC31 | — | — | Revela o minimapa (a primeira vez em cada área dá XP) e coleta materiais e itens com E. Os recursos do mapa ficam até alguém pegar; o que cai de monstro ou é descartado some em 30 s. |
| UC36 | Usar item | «extend» de UC31 | — | Condição: há item na mochila da partida | Abre a Mochila no meio da tela (Tab, sem pausar; o Líder fica parado), mexe nos itens com o mouse e, com o mouse num consumível, usa em si (E) ou no aliado que mais precisa (R); clicar fora da janela com item na mão joga o item no chão perto do Líder (some em 30 s). |
| UC37 | Levantar aliado desmaiado | «extend» de UC31 | — | Condição: aliado desmaiado dentro dos 30 s e área limpa (nenhum inimigo vivo perto dele) | Levanta um aliado com a ajuda de 5 segundos: basta ficar parado perto, sem tecla. |
| UC38 | Pausar partida | «extend» de UC31 | — | Condição: o grupo está fora de combate | Pausa o jogo com Esc e abre o menu de pausa. |
| UC39 | Retornar ao Reino | «extend» de UC31 | — | Condição: o grupo está fora de combate | Volta ao Reino sem custo depois de 15 segundos (tecla Q ou menu de pausa). |
| UC40 | Fugir com a Pedra de Retorno | «extend» de UC31 | — | Condição: o jogador confirma a fuga | Foge com o grupo inteiro em 5 segundos, mesmo em combate, pagando a taxa de fuga. Confirmada, não se cancela. |
| UC41 | Encerrar partida | Incluído por UC31 | «include» UC42 e UC09 | — | Define o resultado e calcula taxa, ouro, XP e pontuação. O nível ganho vale a partir da partida seguinte. |
| UC42 | Visualizar resumo da partida | Incluído por UC41 | — | — | Mostra o resumo e permite jogar de novo sem recarregar a página. |
| UC43 | Jogar minijogo do Planalto | Associação | Condição: sobra rodada hoje | Joga na Fazenda, na Mina ou no Lago, pelo Mapa, para conseguir recursos e XP; ao sair, volta ao Mapa. Cada minijogo tem 3 rodadas por dia (provisório), que renovam à meia-noite de Brasília. **Feito em 11/2026 (Parte 10):** a pesca visual no Lago. |

## Feitos em 11/2026 e extras

Os casos de uso do planejamento de 11/2026. O UC44 a UC47 foram feitos (Partes 1 a 9); o UC48 e o UC49 são extras da Área do Desenvolvedor, que fica no ramo `area-dev`, fora do beta: **trabalho futuro**.

| Código | Caso de uso | Tipo | Relacionamentos | Condição | Descrição |
|---|---|---|---|---|---|
| UC44 | Viajar de Caravana | «extend» de UC26 | — | Condição: o jogador quer nascer mais à frente e tem o ouro | **Feito em 11/2026 (Parte 7).** Escolhe a zona neutra onde nascer (perto da região fácil, da média, da difícil ou do fim) e paga o preço, que cresce com a distância (o ouro sai no fim da partida). Substitui o UC28. Se a partida cair, nada é cobrado. |
| UC45 | Conversar com NPC | Incluído por UC16, UC17 e UC21 | — | — | **Feito em 11/2026 (Parte 9).** O NPC se apresenta na primeira visita (tutorial) e diz uma fala aleatória nas outras; o menu leva à ação da tela ou a "Ir embora". |
| UC46 | Usar opções de desenvolvedor | «extend» de UC50 | — | Condição: o `npm run dev` ou a equipe no modo dev | Na partida, liga a super velocidade (1×, 3×, 6×), se teletransporta (minimapa ou "T + clique"), sobe nível, ganha ouro e usa a barra de teste. No site publicado, só para a equipe que entrou como dev. **Feito em 11/2026** (no site, Parte 15). |
| UC47 | Simular balanceamento | Incluído por UC54 | — | — | O simulador responde na aba Balanceamento: as metas de cada região ficam verdes ou vermelhas na hora em que um número muda (também `npm run simular`). **Feito em 11/2026** (na Administração, Parte 15). |
| UC48 | Acessar a Administração | Associação (Administrador) | Inclui UC51; estendido por UC52 a UC56 | Condição: conta da equipe (dono ou ADM) no modo dev; com o código de 6 dígitos ligado, a sessão passou por ele | Abre a Administração pelo botão do Reino ou das Configurações (não há endereço para ela). O banco confere o papel em cada pedido e registra cada ação. **Feito em 11/2026 (Parte 15).** |
| UC49 | Suspender ou banir conta | «extend» de UC52 | — | Condição: a conta existe e não é do dono; para punir um ADM, só o dono | Suspende (1, 7, 30 dias ou outro prazo) ou bane (até um ADM desfazer), com o motivo; a conta vê o motivo e o prazo ao tentar entrar e não abre sessão nem registra partida. Nunca apaga. **Feito em 11/2026 (Parte 15).** |
| UC50 | Entrar como dev | «extend» de UC04 | Estendido por UC46 | Condição: a conta é da equipe | Depois da senha, a equipe escolhe "Jogar normalmente" (o jogo de todo mundo, no ranking) ou "Entrar como dev" (as ferramentas e a Administração, numa cópia do progresso que não vai para a nuvem nem para o ranking). Dá para trocar nas Configurações. **Feito em 11/2026 (Parte 15).** |
| UC51 | Ver o painel | Incluído por UC48 | — | — | Jogadores cadastrados, contas confirmadas, ativos hoje e na semana, partidas por dia, ouro e XP médios, monstros, resultados, classes mais usadas, pendências e as últimas ações da equipe. **Feito em 11/2026 (Parte 15).** |
| UC52 | Corrigir dados de um jogador | «extend» de UC48 | Estendido por UC49 | Condição: o motivo está escrito | Busca pelo apelido, vê o save, os personagens, os itens e as partidas, e corrige o ouro, o nível ou os itens, mostrando o antes → depois, que vai para o registro. **Feito em 11/2026 (Parte 15).** |
| UC53 | Gerenciar a equipe | Associação (Dono); «extend» de UC48 | — | Condição: só o dono | Dá e tira ADM e define o título de cada um (que aparece com a marca ADM no ranking, no perfil e na Administração). Ninguém tira o dono. **Feito em 11/2026 (Parte 15).** |
| UC54 | Publicar balanceamento | «extend» de UC48 | Inclui UC47 | — | Edita os números (mobs, chefe, classes, regiões, preços) com o nome de cada um, vê as metas do simulador e publica; o jogo de todo mundo usa os números publicados por cima dos do código. Dá para voltar a uma versão anterior. **Feito em 11/2026 (Parte 15).** |
| UC55 | Criar conteúdo | «extend» de UC48 | — | — | Cria item, equipamento, mob, personagem/NPC ou som, com o desenho do Ateliê (embutido) ou uma imagem, a descrição, os campos de jogo e o efeito de uma lista pronta (ou "precisa de programação"); vai para Pendências. **Feito em 11/2026 (Parte 15).** Parte 21: o mob e o NPC escolhem o corpo (humanoide, quadrúpede ou amorfo) e o comportamento da lista pronta; aprovados, entram no jogo sozinhos. |
| UC56 | Revisar pendências | «extend» de UC48 | — | — | Aprova e publica (itens e equipamentos com efeitos da lista entram no catálogo e no Mercado), pede mudança, recusa ou manda para o Claude (`npm run pendencias` gera os arquivos). **Feito em 11/2026 (Parte 15).** |
| UC57 | Jogar o duelo para 2 jogadores | Associação (Jogador e Segundo jogador) | — | — | No Planalto (as espadas cruzadas do Mapa), dois jogadores no mesmo aparelho lutam de lado, em 8-bit: andar, pular, agachar, dash com dois toques, defesa segurando para trás e o poder (carregado, quebra a defesa); melhor de 3. Teclado (A D W S F e as setas e L) ou, no celular, um joystick e um botão de poder de cada lado. Não dá XP nem ouro, não entra no ranking e não gasta rodada do dia. **Feito em 11/2026 (Parte 27; o extra "Multiplayer local").** |

## Alterações do projeto

Decisões tomadas durante a programação (outubro de 2026). As descrições acima já estão com o texto novo; até o planejamento de 11/2026 nenhum caso de uso foi criado ou removido (os UC44 a UC49 são planejados; o UC28 será substituído pelo UC44).

| Caso de uso | O que mudou |
| UC27, UC31, UC57 | Partes 23 a 27 (29/11): a Floresta recortada do mapa do mundo, o jogo mais perto com as armas novas, a Caravana com o cocheiro e o duelo para 2 jogadores (UC57, novo, com o ator Segundo jogador). |
| UC14, UC27, UC31, UC55 | Partes 18 a 21 (28/11): a pixel art, a Floresta em leque, o dia e a noite pelo tema e as criações (mob e NPC) que entram sozinhas no jogo. |
| UC46 a UC56 | Parte 15 (28/11): a Área do Desenvolvedor virou a Administração, feita: os atores passam a ser Administrador (ADM) e Dono (o Dono herda do Administrador); UC48 e UC49 mudam de nome e ficam feitos; UC50 a UC56 são novos. |
|---|---|
| UC27, UC28, UC32, UC34, UC44 a UC49 | Parte 12 (26/11): a situação real de cada caso de uso. O UC28 foi substituído pelo UC44 (Caravana); o UC34 é o Ogro (o Guardião fica como chefe avançado, trabalho futuro); no UC27 só a Floresta abre (os outros biomas são trabalho futuro); o UC44 a UC47 estão feitos; o UC48 e o UC49 são extras fora do beta. |
| UC16, UC17, UC21, UC28, UC31, UC32, UC34, UC43, **UC44 a UC49** | Planejamento de 11/2026 (mensagem de 20/11): casos de uso novos e mudanças marcados "planejado (11/2026)" (Caravana no lugar do Ponto de partida, NPCs no Mercado, na Forja e na Guilda, mapa maior com o Ogro, pesca visual, opções de desenvolvedor, simulador e a Área do Desenvolvedor como extra). Entra o ator **Desenvolvedor**. |
| UC19, UC27, UC43 e o Reino | Visual novo (20/10): o Reino e o Mapa são as imagens do Pablo, com áreas clicáveis em cima do que está desenhado (no Reino, as placas; no Mapa, o contorno de cada região, o castelo e os minijogos do Planalto). Nenhum caso de uso foi criado ou removido. |
| UC19, UC27, UC43 e o Reino | Camadas (20/10; com as peças do Pablo desde 21/10): o Reino e o Mapa são montados em camadas (o fundo e as peças que o Pablo fez, com transparência, e as placas em código); o jogador clica no desenho do lugar (o prédio, a mochila, a árvore, o bioma) ou na placa dele, e o lugar acende com um contorno dourado ao passar o mouse. Os fluxos dos casos de uso não mudam. |
| UC15, UC31, UC32, UC36 | Ajustes na partida (14/10): o escudo do Tanque rompe com golpe forte demais para a Força dele; a Mochila estilo inventário (na partida, no meio da tela, com o Líder parado; no Reino, com a lixeira); R usa no aliado que mais precisa do item; o Líder passa pelos aliados (abrem caminho; encurralado, passa por dentro; na fuga e no retorno, por todos); o Líder nunca é teletransportado. Nenhum caso de uso foi criado ou removido. |
| UC10, UC14, UC15, UC31, UC32, UC35, UC36, UC43 | Ajustes da versão final (14/10): o Como jogar com os controles atuais; a tela cheia nas Configurações; descartar escolhendo a quantidade (também na mochila da partida); a tela de carregamento e o HUD translúcido; o arco que carrega do Arqueiro e o escudo do Tanque que não segura ataque em área; os itens natural e dropado; os minijogos com rodadas por dia. Nenhum caso de uso foi criado ou removido. |
| UC08 | O convidado também encerra a sessão ("Sair do jogo"); sair recarrega a página. |
| UC11, UC12, UC13 | Ranking, Histórico e Conquistas ficam juntos no Salão da Glória. |
| UC14 | "Efeitos" passou a se chamar Som; na partida, as opções de conta não aparecem. |
| UC26 | A preparação permite voltar ao Mapa, além do Reino. |
| UC43 | O minijogo é acessado pelo Mapa e volta ao Mapa. |
| UC31 | Os aliados agem com uma IA que melhora com o nível de cada personagem; só o Líder esquiva. |
| UC37 | "Área limpa" quer dizer nenhum inimigo vivo perto de quem caiu; a ajuda começa sozinha quando alguém fica parado perto. |
| UC14 | O mudo (tecla M) silencia Música e Som sem mudar a escolha de cada um. |
| UC32 | Cada classe tem um ataque de clique (espada, flecha, bola mágica, escudo que empurra, aura de cura), e a esquiva não deixa levar dano durante o avanço (definitivos só depois da decisão do grupo). |
| UC31 | O Sacerdote cura sempre que alguém do grupo não está com a vida cheia (caídos primeiro, depois o mais ferido, em empate o Líder); a IA de nível mais alto desvia de quem está parado e não espera quem errou. |
| UC40 | Confirmada, a fuga não se cancela. |
| UC04 | Pode entrar por "Continuar como ..." quando o navegador lembra a conta (Fase 2). |
| UC28 | Sem outra região descoberta, a tela Ponto de partida não aparece (Fase 3). |
| UC17 | A Forja mostra os atributos com o bônus do equipamento, e a peça trocada volta para a Mochila (Fase 4). |
| UC19 | Habilidades nas teclas 1 a 3 na ordem escolhida; com as 3 ocupadas, a tela pede qual trocar (Fase 4). |
| UC30 | Na Preparação só vão poções e aceleradores, até a capacidade (Fase 4). |
| UC36 | R usa o item no aliado de pé mais perto da mira (Fase 4). |
| UC43 | Rodadas de 30 s; sair no meio não dá nada (Fase 4). |
| UC34 | Os ataques do Boss são avisados no chão antes do golpe (Fase 3). |
| UC35 | A primeira vez em cada área dá XP; a coleta é com E (Fase 3). |
| UC06 | O link de recuperação abre a tela Senha nova (Fase 2). |
| UC41 | O nível ganho na partida vale a partir da partida seguinte. |

Os requisitos ligados a cada mudança estão na seção "Alterações do projeto" dos [Requisitos](08_Requisitos.md).
