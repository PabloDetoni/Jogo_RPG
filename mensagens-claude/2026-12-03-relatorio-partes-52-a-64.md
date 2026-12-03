# Relatório das Partes 52 a 64

Para o Pablo e o Claude do chat (02 e 03/12/2026). Junta as duas mensagens: a das Partes 52 a 60 e a das Partes 61 a 64.
Elas se cruzavam e foram feitas juntas:
- a 60 virou a 61 (o Reino já com a imagem sem borda e com a noite);
- a Preparação da 54 ganhou o portão da 63;
- a Árvore da 56 ganhou o fundo da 63;
- a Caravana da 57 virou a da 64.

## O que está no site

| Parte | O que é | Situação |
|---|---|---|
| 52 | Letras e números legíveis | no site |
| 53 | Salão com nomes de RPG; textos de Criar conta e Esqueci a senha | no site (o "Ver a build" funciona desde 03/12, com o SQL 011) |
| 54 + 63 | A Preparação como a escolha de campeão, no portão | no site |
| 55 | O Sacerdote como suporte e o protetor | no site |
| 56 + 63 | A Árvore mística com o antes e depois | no site |
| 57 | A Qualidade nas Configurações; a arena no Mapa | no site |
| 58 | Os monstros voltam para casa | no site |
| 59 | A distância da câmera | no site |
| 60 + 61 | Reino, Mapa e Tela inicial com a arte nova, de dia e de noite | no site |
| 62 | Mercado, Forja e Guilda como lugares | no site |
| 63 | Salão com os pedestais | no site |
| 64 | A Caravana em camadas (também no carregamento) | no site |

## O que mudou, parte por parte

**52, as letras.** A fonte em pixel (Pixelify Sans) fazia o 2 parecer Z e o 5 parecer S. O C parecia O ("Oriar Oonta") e o B parecia G ("Gem-vindo"). Fiz uma fonte própria com os algarismos, as maiúsculas (com as acentuadas), o c, o e e o ç, em 5 × 7 pixels e com as mesmas larguras da Pixelify. Ela entra na frente da Pixelify só para essas letras.
- O "Tela" das Configurações: no negrito pequeno, o "e" virava "c" ("Tcla"), e o símbolo ▣ vinha de outra fonte. Agora os grupos têm ícones em pixel.
- A página de conferência só existe no dev: `/letras.html`. Os prints estão em `documentacao/letras/`.

**53, o Salão e os textos.** As abas ganharam nomes de RPG, um ícone, o título e uma linha de explicação.
- O "Ver a build" do 1º de cada classe precisa do **SQL 011**, que o Claude do chat roda. Até lá, o botão avisa que a build ainda não está disponível.
- Criar conta e Esqueci minha senha ganharam o texto no tom do jogo.

**60 a 64, as telas ilustradas.** A arte nova está em todas as telas: tema claro = dia, tema escuro = noite.
- O Mapa não tem a versão da noite, então no escuro ele escurece.
- As placas desenhadas são o clique: cada placa e cada prédio é um botão no formato do desenho, com o contorno dourado ao passar o mouse e no foco do teclado.
- **Reino:** a árvore mística brilha com "Você tem pontos para gastar" quando há pontos.
- **Mapa:** a arena do Planalto oferece a justa (2 jogadores aqui) ou a partida online.
- **Tela inicial:** a fogueira tremula e, à noite, as estrelas piscam. As 3 propostas antigas saíram.
- **Mercado, Forja e Guilda:** o NPC está no desenho e o balão de fala fica perto dele. A primeira fala é "O que vai ser hoje?". Na primeira visita, as placas brilham uma vez, em sequência.
- **Salão:** cada pedestal abre a lista num pergaminho, e os 3 primeiros aparecem em cima do pódio.
- **Preparação (54):**
  - os heróis aparecem grandes, nos pedestais;
  - "Vai / Fica" embaixo de cada um;
  - clicar num herói faz dele o Líder, que vai para o pedestal do meio, com a luz;
  - a carroça "MOCHILA DA PARTIDA" abre a mochila, com a explicação e o peso numa barra;
  - as recomendações: levar um Sacerdote, levar poções e o nível que a região pede;
  - o "Começar partida" diz o que falta.
- **Caravana:** o céu e as árvores passam em velocidades diferentes, o cavalo e a carroça têm 2 quadros e os heróis da partida vão sentados, com o Seu Tobias. Ela também aparece atrás da tela de carregamento da partida.
- **Tamanho do site:** cada tela pesa uns 500 KB em WEBP e só carrega quando é aberta (com a próxima pré-carregada). O site total caiu de 30 MB para 14 MB, porque as peças antigas saíram.

**55, o Sacerdote.**
- **Não ataca:** a aura não machuca mais.
- **Cura 23% mais lenta.**
- **O único que dá bênçãos:**
  - a Bênção da Força (+15% de dano por 6 s);
  - o Escudo sagrado (−30% de dano por 4 s);
  - a Bênção da Pressa (+25% de velocidade por 6 s).
- A IA dele usa as bênçãos quando o grupo entra em combate.
- A Muralha do Tanque agora protege só o Tanque.
- **O Xamã Goblin:** curava 125 de vida por segundo na Média, dez vezes o Sacerdote. Agora cura menos da metade do Sacerdote do mesmo nível. Um teste confere todos os que se curam.
- **O protetor:** quem começa com o Sacerdote ganha um Guerreiro de graça por 5 partidas, e a tela da escolha da classe explica por quê. A IA dele fica perto do Sacerdote e vai nos monstros que chegam nele.
- **Os mortos-vivos:** a regra do futuro (a cura machuca os mortos-vivos, e eles não levam dano físico) está pronta e desligada, anotada no Conceito.
- **O simulador** agora conta as bênçãos. As metas continuam valendo: Ogro no 30 sim e no 26 não; Difícil no 16 sim e no 11 não. O grupo com Sacerdote rende mais que o sem ele.
- **Duas metas mudaram:**
  - o acampamento já não depende de derrubar o Xamã primeiro;
  - no forte, a Torre já cai no nível 22 (o Pátio ainda não).
- Para compensar a cura que perdeu, o Xamã ficou com vida 360 e dano 18.

**56, a Árvore.**
- O personagem aparece desenhado ao lado da ficha.
- Passar o mouse no "+" mostra o antes e depois ("Vida: 140 → 152").
- O próximo nível de cada habilidade mostra o que muda ("Dano 26 → 29", "Recarga 8 s → 7 s").
- O fundo é a árvore de runas; as linhas dos ramos aprendidos brilham, e os nós disponíveis piscam.

**57, as coisas pequenas.**
- A Qualidade nas Configurações:
  - **Leve:** o cenário parado e menos partículas;
  - **Detalhado:** tudo ligado;
  - **Automático:** passa para o Leve abaixo de 40 quadros por segundo, agora também no computador.
- A bandeirinha do Mapa virou a arena da arte nova, com um ícone de arena em pixel na placa.

**58, os monstros voltam para casa.**
- Quando o monstro passa do limite de perseguição, ou fica 4 s sem alcançar quem bate nele, ele volta para casa: aparece "Voltando" e ele não leva dano.
- Em casa, ele recupera a vida e esquece quem o atacou. É o "reset" dos RPGs, não é cura.
- O teste confere que bater de fora do alcance não mata o monstro.

**59, a câmera.**
- Nas Configurações, em Jogo: Perto, Normal, Longe e Muito longe.
- O alcance dos ataques e a visão dos monstros não mudam.
- Em Longe e Muito longe, um círculo fraquinho no chão mostra o alcance.
- No domínio do Ogro, a câmera afasta devagar e volta ao sair.

## Testes

| Teste | Resultado |
|---|---|
| Unitários | 1.267 passando. Novos: a fonte, os ícones, as telas ilustradas, a Preparação, as curas ("ninguém cura melhor que o Sacerdote"), a volta para casa e o antes e depois |
| Lint e build | ok; o site caiu de 30 MB para 14 MB |
| Roteiros no computador | telas ilustradas (`testar:camadas`, reescrito) 18/18, Reino 88/88, Floresta 109/109, janelas 46/46, botões 62/62, justa 22/22, Caravana 28/28, arte 39/39, rotas 23/23 |
| Celular | 259/259 (em 640 × 360 e 932 × 430, com o dedo nas listas) |
| No site | `conferir:site` 11/11, celular no site 171/171 |

**O que os roteiros acharam, e eu corrigi:**
- a fonte em negrito carregava depois da primeira tela, e um botão mudava de largura;
- no celular, o balão do NPC descia além da tela, os nomes do Planalto se encostavam e a faixa da Preparação era larga demais;
- as Configurações ficavam mais altas que a tela na Administração;
- o botão da mochila cobria a placa do Arqueiro (saiu: a carroça é o botão).

## Como você testa (no site)

1. **Telas novas:** abra o site no claro e depois no escuro (Configurações → Tema). Passe o mouse nas placas do Reino (o contorno dourado) e entre no Mercado, na Forja, na Guilda, no Salão e nas Árvores.
2. **Preparação:** Jogar → Floresta → Partida normal → Começar no início. Os heróis estão nos pedestais. Clique noutro herói para trocar o Líder e no "Vai / Fica". A carroça abre a mochila.
3. **Sacerdote:** numa conta nova (ou convidado novo), escolha o Sacerdote. Na Preparação, o Guerreiro aparece como "protetor".
4. **Volta para casa:** na Floresta, bata num monstro e fuja para fora da área dele; em uns 4 s ele volta, com "Voltando", e recupera a vida.
5. **Câmera:** Configurações → Câmera → Longe, dentro da partida (abre sem pausar): aparece o círculo do alcance.
6. **Letras:** os números do ouro e do nível, "Criar conta" e "Bem-vindo" estão legíveis.

## Decisões minhas

- **As duas mensagens juntas:** a 60 virou a 61, a 54 ganhou o portão da 63, e a Caravana da 57 virou a da 64.
- **A fonte:** além dos números e do C, redesenhei todas as maiúsculas e o e. Com só os números, o B ainda virava G e o E virava €.
- **O WEBP com qualidade 90 (com perda):** cada tela fica com 500 KB, em vez de 2 MB sem perda. A arte não é um pixel exato, e a diferença não aparece.
- **As bênçãos:** os números escolhidos são os que deixam as metas do simulador nos níveis certos.
- **O protetor:** fica no nível 3, um pouco acima do Sacerdote do começo.

## Pendências

- **O Claude do chat:** rodar o SQL `programacao/supabase/011_build_do_ranking.sql` (o "Ver a build").
- **O Pablo:**
  - se quiser, a noite do Mapa (`09-mapa-do-mundo/noite.png`); o código já troca sozinho quando ela existir;
  - os arquivos temporários `zi0gRODb` e `zikFxLfv` continuam na pasta do projeto, fora do git.

## Commits

- `c4dff95` e `bb7001b`: as Partes 52 e 53;
- `97175fd`: as Partes 54 a 64;
- `cbbd357`: os roteiros nas telas novas e os ajustes do celular;
- `3044a5e`: a dica de cada lugar do Reino;
- `2ae4d4f`: o pentágono legível na Árvore.

A página do grupo, com os prints: https://claude.ai/artifact/FptZrk2rykmB3qhgbwK8wc (privada; compartilhe pelo botão Share).
