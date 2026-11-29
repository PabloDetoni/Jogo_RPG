# Histórias de Usuário

Cada história nasce de um caso de uso do diagrama: a HU01 vem do UC01, a HU02 do UC02, e assim por diante. Os critérios de aceite dizem quando a história está pronta e podem virar a checklist do cartão no Trello.

### HU01 · Jogar como convidado (UC01)

Como jogador, quero jogar como convidado para começar na hora, sem precisar criar conta.

Critérios de aceite:
- Na primeira vez, vejo a narrativa e escolho a classe; nas próximas, continuo de onde parei.
- Sou avisado de que, como convidado, não apareço no ranking e perco tudo se limpar o navegador.
- Requisitos atendidos: RF01.

### HU02 · Cadastrar conta (UC02)

Como jogador, quero criar uma conta para que meu progresso fique salvo e eu possa aparecer no ranking.

Critérios de aceite:
- O apelido não pode repetir o de outro jogador.
- Só consigo jogar com a conta depois de confirmar o e-mail.
- Requisitos atendidos: RF02.

### HU03 · Transferir progresso do convidado (UC03)

Como convidado, quero levar todo o meu progresso para a conta que eu criar, para não começar do zero.

Critérios de aceite:
- Personagens, itens, ouro, missões e conquistas do convidado aparecem na conta.
- Se eu entrar numa conta que já existia, o progresso do convidado não é misturado.
- Requisitos atendidos: RF03, RF10.

### HU04 · Autenticar-se (UC04)

Como jogador, quero entrar na minha conta para continuar de onde parei.

Critérios de aceite:
- Credenciais erradas mostram uma mensagem de erro.
- Com e-mail não confirmado, sou avisado e posso reenviar o link.
- Requisitos atendidos: RF04, RF05, RF11.

### HU05 · Notificar conta em uso (UC05)

Como jogador, quero ser avisado quando minha conta já estiver aberta em outro lugar, para entender por que não consigo entrar.

Critérios de aceite:
- O aviso aparece mesmo no mesmo computador, até a sessão anterior expirar (cerca de 3 min).
- Requisitos atendidos: RF05.

### HU06 · Recuperar senha (UC06)

Como jogador, quero recuperar minha senha pelo e-mail para não perder minha conta.

Critérios de aceite:
- O link chega ao e-mail cadastrado e permite criar uma senha nova.
- Requisitos atendidos: RF06.

### HU07 · Escolher classe inicial (UC07)

Como jogador, quero escolher minha classe inicial vendo o pentágono de atributos, para decidir como vou jogar.

Critérios de aceite:
- As 5 classes aparecem com descrição e pentágono.
- A escolha é permanente.
- Requisitos atendidos: RF07.

### HU08 · Encerrar sessão (UC08)

Como jogador, quero sair da conta sabendo que meu progresso foi salvo.

Critérios de aceite:
- Ao sair, o progresso é enviado ao Supabase antes de voltar à Tela Inicial.
- O convidado tem "Sair do jogo", que salva no navegador.
- Sair recarrega a página e volta à Tela Inicial.
- Requisitos atendidos: RF08, RF10.

### HU09 · Salvar progresso (UC09)

Como jogador, quero que meu progresso seja salvo automaticamente para não perder o que conquistei.

Critérios de aceite:
- O navegador guarda o estado a cada 3 minutos, ao escolher a classe inicial e quando a aba é fechada ou escondida.
- Uma versão antiga nunca sobrescreve uma mais nova.
- Requisitos atendidos: RF09, RF10, RF11, RF12.

### HU10 · Consultar instruções do jogo (UC10)

Como jogador, quero ver as instruções na Tela Inicial para aprender os controles antes de jogar.

Critérios de aceite:
- As instruções podem ser abertas sem conta e também pelo menu de pausa.
- O Como jogar mostra os controles (com o arco do Arqueiro: segurar o clique carrega) e as regras atuais.
- Requisitos atendidos: RF13.

### HU11 · Visualizar Ranking (UC11)

Como jogador, quero ver o ranking para comparar meu desempenho com o de outros jogadores.

Critérios de aceite:
- O botão de Ranking abre o Salão da Glória.
- Abas: Melhores pontuações, Nível total, Por classe, Ouro, Monstros e Maior duração.
- Minha linha aparece destacada quando estou logado.
- Requisitos atendidos: RF14, RF15.

### HU12 · Visualizar histórico de partidas (UC12)

Como jogador, quero ver o histórico das minhas partidas para acompanhar minha evolução.

Critérios de aceite:
- O histórico é uma aba do Salão da Glória, e só eu vejo as minhas partidas.
- Cada partida mostra data, bioma, resultado, tempo ativo, pontuação e ouro.
- Requisitos atendidos: RF16.

### HU13 · Visualizar conquistas (UC13)

Como jogador, quero acompanhar minhas conquistas para ter metas extras.

Critérios de aceite:
- As conquistas ficam numa aba do Salão da Glória, para convidado e conta.
- Conquistas concluídas aparecem marcadas.
- Requisitos atendidos: RF17.

### HU14 · Configurar preferências (UC14)

Como jogador, quero controlar som e tema a qualquer momento, inclusive no meio de uma partida.

Critérios de aceite:
- Funciona antes do login.
- Música e Som têm liga/desliga separados.
- Na partida, as Configurações abrem sem pausar, sem as opções de conta, e M muta o jogo (até em combate).
- O mudo não apaga a minha escolha de Música e Som, e o HUD mostra se está mudo.
- Posso ligar ou desligar a tela cheia; ligada, ela entra no clique de Iniciar jogo, Jogar e Começar partida, e um X no canto sai dela.
- Requisitos atendidos: RF14, RF18.

### HU15 · Gerenciar Mochila (UC15)

Como jogador, quero organizar minha mochila para saber o que tenho e quanto pesa.

Critérios de aceite:
- Cada item mostra função, descrição e peso.
- Mexo nos itens com o mouse: o clique pega a pilha, o botão direito pega a metade, e clicar noutro quadradinho põe ou troca.
- Ao descartar (soltando na lixeira ou pelo Descartar, escolhendo 1, várias ou todas), a confirmação mostra o item, a quantidade e que ele some para sempre; cancelar devolve para a grade.
- Requisitos atendidos: RF19, RF20.

### HU16 · Negociar no Mercado (UC16)

Como jogador, quero comprar, vender e trocar itens com mercadores para conseguir o que preciso.

Critérios de aceite:
- Ouro e itens são atualizados na hora.
- Há ofertas fixas e rotativas.
- Requisitos atendidos: RF19, RF21.

### HU17 · Gerenciar equipamentos (Forja) (UC17)

Como jogador, quero equipar meus personagens na Forja para deixá-los mais fortes.

Critérios de aceite:
- Armaduras servem para várias classes; armas e escudos, só para a sua classe.
- Requisitos atendidos: RF19, RF22.

### HU18 · Fabricar equipamento (UC18)

Como jogador, quero fabricar equipamentos com os materiais que coletei.

Critérios de aceite:
- A receita mostra o que falta; só fabrica com tudo disponível.
- Requisitos atendidos: RF23.

### HU19 · Gerenciar personagens (Árvores de Habilidades) (UC19)

Como jogador, quero distribuir pontos e evoluir habilidades para personalizar cada personagem.

Critérios de aceite:
- O pentágono muda com os pontos.
- No máximo 3 habilidades ativas por personagem.
- Requisitos atendidos: RF19, RF24, RF55.

### HU20 · Redefinir atributos (UC20)

Como jogador, quero redefinir os atributos de um personagem para corrigir uma distribuição ruim.

Critérios de aceite:
- Consome o pergaminho.
- As habilidades não são redefinidas.
- Requisitos atendidos: RF25.

### HU21 · Gerenciar missões (Guilda) (UC21)

Como jogador, quero acompanhar minha missão na Guilda para saber quanto falta.

Critérios de aceite:
- Só existe uma missão ativa por vez.
- O progresso soma entre partidas.
- Requisitos atendidos: RF19, RF26.

### HU22 · Aceitar missão (UC22)

Como jogador, quero aceitar uma missão para ganhar recompensas extras.

Critérios de aceite:
- O progresso começa a contar a partir do aceite.
- Requisitos atendidos: RF26.

### HU23 · Entregar missão (UC23)

Como jogador, quero entregar a missão na Guilda para receber a recompensa.

Critérios de aceite:
- Só recebo ao entregar.
- Em missão de entrega, preciso ter os itens agora; eles são consumidos.
- Requisitos atendidos: RF27, RF50.

### HU24 · Abandonar missão (UC24)

Como jogador, quero abandonar uma missão que não quero mais.

Critérios de aceite:
- A multa de 10% do ouro da recompensa é mostrada antes de confirmar.
- Requisitos atendidos: RF28.

### HU25 · Contratar personagem (Guilda) (UC25)

Como jogador, quero contratar personagens de classes que não tenho para completar meu grupo.

Critérios de aceite:
- Temporário: nível e equipamento fixos, N partidas, não pode ser Líder.
- Permanente: nível 1, evolui, e encerra o temporário da mesma classe.
- A Guilda mostra o preço, o ouro que tenho e as partidas restantes de cada temporário; sem ouro, diz o motivo.
- Requisitos atendidos: RF19, RF29.

### HU26 · Iniciar partida (UC26)

Como jogador, quero preparar e começar uma partida para explorar um bioma.

Critérios de aceite:
- Da Preparação dá para voltar ao Mapa ou ao Reino.
- Voltar antes de "Começar partida" não gasta partida.
- Ao começar, o progresso é salvo.
- Requisitos atendidos: RF30, RF34, RF10.

### HU27 · Selecionar bioma (UC27)

Como jogador, quero escolher o bioma para decidir onde vou jogar.

Critérios de aceite:
- Os biomas são separados; para trocar antes de começar, volto ao Mapa.
- Clico na região desenhada no mapa; passando o mouse, o contorno acende e mostra o nome; os biomas de fora do beta aparecem com cadeado e "Em breve".
- Requisitos atendidos: RF30, RF31.

### HU28 · Escolher ponto de partida (dificuldade) (UC28) — substituída pela HU44 (Caravana, Parte 7)

Como jogador, quero escolher onde nascer para jogar direto na dificuldade que eu quiser.

Critérios de aceite:
- Nasço no início da região, sem mobs por perto.
- A taxa continua medida pela distância desde o ponto inicial do bioma.
- Requisitos atendidos: RF32.

### HU29 · Selecionar Líder (UC29)

Como jogador, quero escolher meu Líder para definir qual personagem vou controlar.

Critérios de aceite:
- Só personagens permanentes podem ser Líder.
- Não dá para trocar durante a partida.
- Requisitos atendidos: RF33.

### HU30 · Preparar mochila da partida (UC30)

Como jogador, quero escolher os itens que vou levar para me preparar para a partida.

Critérios de aceite:
- A capacidade depende da Força do grupo e não muda durante a partida.
- Requisitos atendidos: RF33.

### HU31 · Jogar partida (UC31)

Como jogador, quero controlar o Líder com os aliados me acompanhando para explorar e lutar.

Critérios de aceite:
- O HUD mostra vida, mana, tempo, pontuação e ouro ganho.
- Os aliados ficam sempre em volta do Líder e, parados, não ficam tremendo nem se empurrando.
- A IA dos aliados melhora com o nível de cada um (básica, média e avançada); nenhuma é perfeita, e a de nível alto não é atrapalhada pela de nível baixo (desvia de quem está parado).
- O Sacerdote cura sempre que alguém do grupo, ele mesmo também, não está com a vida cheia: o mais ferido primeiro e, em empate, o Líder.
- Quando ando contra o grupo, o aliado no caminho abre caminho; se ele não tem para onde ir, passo por dentro dele; na fuga e no retorno, passo por todos. Nunca fico preso no meu próprio grupo.
- Só o Líder esquiva.
- Requisitos atendidos: RF34, RF35, RF36, RF42, RF53.

### HU32 · Combater monstros (UC32)

Como jogador, quero combater em tempo real para derrotar monstros e ganhar XP, ouro e itens.

Critérios de aceite:
- O clique faz o ataque básico da classe do meu Líder, sem gastar mana.
- Durante a esquiva eu não levo dano.
- Encostado numa pedra, na mata ou na borda, o Líder para ou segue a parede devagar, sem nunca pular de lugar.
- Com o Tanque, o escudo segura golpes de frente até um limite que cresce com a Força; um golpe mais forte rompe o escudo ("Escudo rompido!") e o Tanque leva o dano inteiro.
- Posso fugir de mobs; eles desistem quando saio do território deles.
- O XP de cada monstro é dividido entre os permanentes ativos.
- Com o Arqueiro, segurar o clique carrega o arco: a flecha carregada vai mais longe, mais rápida e bate mais forte; carregar cheio rende mais que clicar rápido.
- Requisitos atendidos: RF36, RF37, RF50, RF55.

### HU33 · Usar habilidade (UC33)

Como jogador, quero usar minhas habilidades no combate para causar mais dano ou ajudar o grupo.

Critérios de aceite:
- Cada habilidade tem custo de mana e recarga.
- Requisitos atendidos: RF38.

### HU34 · Enfrentar Boss (UC34)

Como jogador, quero enfrentar Bosses para ganhar recompensas raras.

Critérios de aceite:
- Dentro do domínio, os pontos de Boss somam nas taxas.
- O Boss pode deixar um equipamento especial.
- Requisitos atendidos: RF39.

### HU35 · Explorar e coletar recursos (UC35)

Como jogador, quero explorar o bioma e coletar recursos para evoluir e fabricar equipamentos.

Critérios de aceite:
- O minimapa revelado fica salvo.
- Itens além da capacidade caem no chão por um tempo.
- Os recursos do mapa ficam até eu pegar; o que um monstro deixa cair some em 30 s, com um anel que mostra o tempo.
- Requisitos atendidos: RF31, RF40, RF50.

### HU36 · Usar item (UC36)

Como jogador, quero usar poções em mim ou em aliados durante a partida.

Critérios de aceite:
- Tab abre a Mochila no meio da tela sem pausar; com ela aberta, o Líder não anda, não ataca e não coleta.
- Mexo nos itens com o mouse (pilha, metade, pôr, trocar); clicar fora da janela com item na mão joga no chão perto do Líder (some em 30 s); fechar com item na mão devolve.
- Com o mouse num consumível, E usa em mim e R no aliado que mais precisa dele.
- Poção não levanta personagem desmaiado.
- Requisitos atendidos: RF41.

### HU37 · Levantar aliado desmaiado (UC37)

Como jogador, quero levantar aliados desmaiados para não perdê-los nem pagar taxa.

Critérios de aceite:
- Basta ficar parado perto do caído por 5 s, sem tecla, com a área limpa (nenhum inimigo vivo perto dele).
- Se um inimigo chegar perto ou eu sair de perto, a ajuda volta a zero.
- O aliado volta com pouca vida e fica frágil por um tempo.
- Requisitos atendidos: RF42, RF43.

### HU38 · Pausar partida (UC38)

Como jogador, quero pausar o jogo quando estiver seguro para fazer uma pausa ou mexer nas opções.

Critérios de aceite:
- Em combate, aparece "Você não pode pausar agora".
- "Voltar ao Reino" no menu de pausa inicia o retorno de 15 s, sem atalho.
- Requisitos atendidos: RF37, RF44.

### HU39 · Retornar ao Reino (UC39)

Como jogador, quero voltar ao Reino sem custo quando estiver seguro.

Critérios de aceite:
- Se entrar em combate, a contagem volta a 15 s.
- Apertar Q de novo cancela.
- Requisitos atendidos: RF37, RF45.

### HU40 · Fugir com a Pedra de Retorno (UC40)

Como jogador, quero fugir mesmo em combate, sabendo antes quanto vai custar.

Critérios de aceite:
- F mostra o custo e um segundo F confirma; Esc cancela o aviso.
- Confirmada, a fuga não se cancela; se só o Líder cair, ela continua.
- O resultado aparece como Retorno forçado.
- Requisitos atendidos: RF46.

### HU41 · Encerrar partida (UC41)

Como jogador, quero que a partida termine com um resultado claro e justo.

Critérios de aceite:
- Resultados: Grande Vitória, Vitória, Retorno forçado ou Derrota.
- XP e itens coletados são sempre mantidos.
- Quando um personagem sobe de nível, eu vejo na hora; o nível novo vale a partir da próxima partida.
- Requisitos atendidos: RF12, RF47, RF48, RF49, RF50, RF52, RF55.

### HU42 · Visualizar resumo da partida (UC42)

Como jogador, quero ver um resumo ao fim da partida e poder jogar de novo sem recarregar a página.

Critérios de aceite:
- Mostra resultado, motivo, ouro, taxa, XP, pontuação e tempos.
- Tem os botões Jogar novamente e Voltar ao Reino.
- Requisitos atendidos: RF51.

### HU43 · Jogar minijogo do Planalto (UC43)

Como jogador, quero jogar os minijogos do Planalto para conseguir recursos sem combate.

Critérios de aceite:
- Não conta como partida, não tem taxa e não entra no ranking.
- O XP é dividido entre os personagens permanentes.
- Entro pelo Mapa e, ao sair, volto ao Mapa.
- Cada minijogo tem rodadas por dia (3, provisório), que renovam à meia-noite de Brasília; a tela mostra quantas sobram e quando renova.
- Requisitos atendidos: RF54, RF50.

### HU44 · Viajar de Caravana (UC44) — feito (11/2026, Parte 7)

Como jogador, quero pagar uma Caravana para nascer mais à frente no bioma, para não refazer o começo toda vez.

Critérios de aceite:
- Escolho a zona neutra (perto da região fácil, da média, da difícil ou do fim) e vejo o preço antes de pagar.
- O preço cresce com a distância; sem ouro, o botão diz quanto falta.
- Nunca nasço dentro de uma região com mobs.
- Se a partida cair, o ouro da Caravana volta.
- Requisitos atendidos: RF56.

### HU45 · Conversar com NPC (UC45) — feito (11/2026, Parte 9)

Como jogador, quero conversar com o comerciante, o ferreiro e o mestre da Guilda, para entender o que cada lugar faz.

Critérios de aceite:
- Na primeira visita, o NPC se apresenta e explica o lugar; nas outras, diz uma fala aleatória.
- O menu leva direto à ação (comprar, equipar, missões) ou a "Ir embora".
- Requisitos atendidos: RF57.

### HU46 · Usar opções de desenvolvedor (UC46) — feito (11/2026)

Como desenvolvedor, quero andar mais rápido e me teletransportar na partida, para testar o mapa grande sem perder tempo.

Critérios de aceite:
- A barra de teste tem 1×, 3× e 6×; o jogo de verdade continua sem saltos de lugar.
- Clicar no minimapa (ou "T + clique" no mapa) leva o Líder e o grupo para o ponto livre mais próximo, com a câmera junto.
- Nada disso existe no site publicado.
- Requisitos atendidos: RF61.

### HU47 · Simular balanceamento (UC47) — feito (11/2026)

Como desenvolvedor, quero simular um grupo contra uma região, para acertar os números sem jogar horas.

Critérios de aceite:
- Escolho o nível, a região e as classes; vejo o tempo até cada um cair, o dano dado e recebido, quantos mobs dá para enfrentar e o XP e o ouro por minuto.
- O resultado é o mesmo toda vez que rodo com os mesmos dados.
- Requisitos atendidos: RF62.

### HU48 · Acessar a Administração (UC48) — feito (11/2026, Parte 15)

Como alguém da equipe, quero uma área protegida para cuidar do jogo, para acompanhar jogadores, números e conteúdo.

Critérios de aceite:
- Só dono e ADM, no modo dev, veem o botão; não há endereço (quem digita /admin cai na Tela inicial, sem aviso).
- O banco confere o papel em cada ação e registra quem fez o quê, quando, o antes e o depois; ninguém apaga o registro.
- O código de 6 dígitos é opcional: ligado, a Administração só abre depois dele.
- Requisitos atendidos: RF63, RF64, RNF16.

### HU49 · Suspender ou banir conta (UC49) — feito (11/2026, Parte 15)

Como alguém da equipe, quero suspender ou banir uma conta que trapaceia, para manter o ranking justo.

Critérios de aceite:
- Suspensão com prazo (1, 7, 30 dias ou outro) ou banimento até um ADM desfazer, sempre com motivo; nunca apaga a conta.
- A conta vê o motivo e o prazo ao tentar entrar, não abre sessão nem registra partida, e sai do ranking.
- Ninguém pune o dono; um ADM só é punido pelo dono.
- Requisitos atendidos: RF65.

### HU50 · Entrar como dev (UC50) — feito (11/2026, Parte 15)

Como alguém da equipe, quero escolher no login se jogo normalmente ou entro como dev, para testar sem estragar o meu progresso nem o ranking.

Critérios de aceite:
- Conta comum nunca vê a escolha.
- "Jogar normalmente" é o jogo de qualquer jogador; "Entrar como dev" liga as ferramentas (super velocidade, teletransporte, subir nível, ouro, barra de teste) e a Administração, com o selo "MODO DEV".
- No modo dev, o que se faz é uma cópia: nada vai para a nuvem nem para o ranking; ao sair do modo dev, volta o progresso de verdade.
- Requisitos atendidos: RF64.

### HU51 · Corrigir dados de um jogador (UC52) — feito (11/2026, Parte 15)

Como alguém da equipe, quero corrigir o ouro, o nível ou os itens de um jogador, para resolver um problema do jogo.

Critérios de aceite:
- Busca pelo apelido e vê o save, os personagens, os itens e as partidas.
- Antes de corrigir, a tela mostra o antes → depois; o motivo é obrigatório e tudo vai para o registro.
- Requisitos atendidos: RF65.

### HU52 · Gerenciar a equipe (UC53) — feito (11/2026, Parte 15)

Como dono, quero dar e tirar ADM e dar um título a cada um, para organizar a equipe.

Critérios de aceite:
- Só o dono dá e tira ADM e muda títulos (nem o próprio ADM); ninguém tira o dono.
- O título aparece com a marca ADM no ranking, no perfil e na Administração (aceita acentos).
- Requisitos atendidos: RF63.

### HU53 · Publicar balanceamento (UC54) — feito (11/2026, Parte 15)

Como alguém da equipe, quero mudar os números do jogo e ver na hora se as metas continuam valendo, para balancear sem programar.

Critérios de aceite:
- Os números aparecem em tabelas, agrupados, com o nome em português ("Vida do lobo (na Fácil)").
- As metas do simulador ficam verdes ou vermelhas na hora.
- Publicar faz o jogo de todo mundo usar os números novos; número inválido ou banco fora do ar: vale o do código. Dá para voltar a uma versão.
- Requisitos atendidos: RF66.

### HU54 · Criar conteúdo e revisar pendências (UC55, UC56) — feito (11/2026, Parte 15)

Como alguém da equipe, quero criar um item, mob, NPC ou som com o desenho do Ateliê, para o jogo crescer sem depender só do programador.

Critérios de aceite:
- O Ateliê Pixel RPG abre dentro da aba Criação; o PNG baixado dele vai no campo da imagem.
- Cada criação tem nome, descrição livre, campos de jogo e o efeito de uma lista pronta (ou "precisa de programação").
- Na Pendência: aprovar e publicar (item e equipamento com efeito da lista entram no catálogo e no Mercado), pedir mudança, recusar ou mandar para o Claude.
- Parte 21: o mob e o NPC escolhem o corpo (humanoide, quadrúpede ou amorfo, com a animação de cada um) e o comportamento da lista pronta; aprovado, o mob nasce na região escolhida com os números e o desenho, e o NPC fica perto da entrada e fala quando o grupo chega perto, sem programar.
- Requisitos atendidos: RF67.

### HU55 · Jogar uma justa com um amigo no mesmo aparelho (UC57) — feito (11/2026, Parte 27; justa na Parte 31)

Como jogador, quero chamar um amigo para uma justa rápida no mesmo computador ou celular, para jogarmos juntos sem precisar de outra conta.

Critérios de aceite:
- A justa abre pelo estandarte do Planalto, no Mapa ("Justa — 2 jogadores"), sem gastar rodada do dia; as teclas dos dois aparecem antes de começar.
- A cada rodada as notas caem no ritmo nas 4 pistas de cada um (Jogador 1: W A S D; Jogador 2: as setas); cada acerto na linha soma força, o perfeito soma mais; errar só quebra a sequência; a cada rodada as notas caem mais rápido.
- Atacar ou defender (E e R; o ponto e a tecla depois dele, ou o Ctrl e o Shift da direita, ou o 1 e o 2 do teclado numérico) quantas vezes quiser: vale a última, escondida até o choque; sem escolher, defende.
- No choque, os cavaleiros correm, se chocam e voltam: ataque contra ataque, cada um leva a força do outro; defesa contra defesa, nada; ataque contra defesa, a força maior quebra a defesa.
- Quem zera a vida do outro vence (os dois juntos, empate); no fim, "Jogar de novo" e "Voltar".
- No celular deitado, a tela em duas metades, cada uma com as 4 pistas e os botões Atacar e Defender, com dois dedos ao mesmo tempo.
- Não dá XP nem ouro e não entra no ranking; o tema claro é dia e o escuro é noite.
- Requisitos atendidos: RF76.

## Alterações do projeto

Decisões tomadas durante a programação (outubro de 2026). Os critérios acima já estão com o texto novo:

- **Partes 29 a 31 (29/11, tarde):** a HU55 virou a justa (o duelo ficou guardado sem botão); a HU31 passa pela tela como limite (o alcance e a visão dos monstros até a borda) e pelas armas espelhadas.
- **Partes 23 a 27 (29/11):** a HU55 é nova (o duelo para 2 jogadores, o multiplayer local); a HU27 passa pela Caravana com o cocheiro (só leva aonde o grupo já esteve, com o mapa das paradas e a viagem da carroça); a HU31 passa pela Floresta recortada do mapa do mundo (o começo ao pé das montanhas e o mar no fim), com o jogo 2,4 vezes mais perto e as armas novas.
- **Partes 18 a 21 (28/11):** a HU54 ganhou o corpo e o comportamento (o mob e o NPC criados entram sozinhos); a HU14 ganhou o dia e a noite pelo tema; a HU27 e a HU31 passam pela Floresta em leque (mundo aberto, rios com pontes, penhascos); a HU31 mostra os heróis do Pablo e os mobs em pixel art.
- **HU48 a HU54 (Parte 15, 28/11):** a Área do Desenvolvedor virou a Administração (feita), com os papéis de dono e ADM; HU48 e HU49 mudaram de texto; HU50 a HU54 são novas.
- **Parte 16 (28/11):** teclas novas na HU31 e na HU36: Tab abre o mapa grande; a mochila é a tecla das aspas (em cima do Tab) ou I; as setas também andam; a tecla M deixou de ser o mudo (fica nas Configurações e no botão do HUD).

- **HU44 a HU49 (planejamento de 11/2026):** histórias novas, ainda não feitas (Caravana, NPCs, opções de desenvolvedor, simulador e, como extra, a Área do Desenvolvedor). A HU28 (ponto de partida) será substituída pela HU44 quando a Caravana existir; HU16, HU17 e HU21 passarão a começar pela conversa com o NPC; HU31, HU32 e HU34 ganharão o mapa maior, os mobs novos e o Ogro; HU43, a pesca visual.
- **HU27 (visual novo, 20/10):** o mapa é a imagem do Pablo, e cada região clica no formato dela.
- **HU27 (camadas, 20/10; peças do Pablo desde 21/10):** cada bioma é uma peça que o Pablo fez: o clique vale no desenho de cada um; Tundra, Vulcânico e Deserto ficam com as cores normais e mostram o cadeado e "Em breve" só ao passar o mouse.
- **HU15, HU31, HU32, HU36 (ajustes na partida, 14/10):** escudo do Tanque que rompe com golpe forte, mochila estilo inventário (no Reino, com a lixeira; na partida, no meio da tela, com o Líder parado e R no aliado que mais precisa), passar pelos aliados e o Líder nunca teletransportado.
- **HU10, HU14, HU15, HU32, HU35, HU36, HU43 (ajustes da versão final, 14/10):** Como jogar atualizado, tela cheia, descartar com a quantidade, arco que carrega, itens natural e dropado, descartar na partida e minijogos com rodadas por dia.
- **HU08:** o convidado também tem "Sair do jogo"; sair recarrega a página.
- **HU09:** o jogo também salva ao escolher a classe inicial e quando a aba fecha ou é escondida.
- **HU11, HU12 e HU13:** Ranking, Histórico e Conquistas ficam no Salão da Glória.
- **HU14:** Música e Som separados; na partida, sem as opções de conta.
- **HU26 e HU27:** da Preparação dá para voltar ao Mapa e trocar de bioma sem passar pelo Reino.
- **HU38:** o "Voltar ao Reino" da pausa passa pelo retorno de 15 s.
- **HU43:** o minijogo volta ao Mapa.
- **HU31:** a IA dos aliados melhora com o nível de cada um; só o Líder esquiva; parados, os aliados não tremem.
- **HU37:** "área limpa" quer dizer nenhum inimigo vivo perto de quem caiu; a ajuda começa sozinha.
- **HU14:** o mudo (tecla M) não apaga a escolha de Música e Som.
- **HU32:** o clique faz o ataque básico da classe, e a esquiva não deixa levar dano (pendente: o grupo confirmar os ataques).
- **HU31:** o Sacerdote cura sempre que alguém não está com a vida cheia; a IA de nível alto não é atrapalhada pela de nível baixo.
- **HU40:** confirmada, a fuga não se cancela.
- **HU41:** o nível ganho na partida vale a partir da partida seguinte.

O motivo de cada mudança está na seção "Alterações do projeto" dos [Requisitos](08_Requisitos.md).
