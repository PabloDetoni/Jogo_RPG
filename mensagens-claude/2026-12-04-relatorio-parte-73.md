# Relatório da Parte 73 (04/12, manhã)

| Item | O que foi feito | Commit |
|---|---|---|
| **73.1**, a Caravana no celular | No toque (`useToque`), o fundo da viagem fica **parado** (sem paralaxe e sem poeira). O cavalo e a carroça continuam alternando os 2 quadros, com os heróis em cima. No computador nada mudou. Conferido no celular emulado: o fundo ficou parado, com o cavalo e a carroça. | `f717ef5` |
| **72.3**, o README | A coluna **"Onde usar no site"** na tabela de DW2 e a seção **"Colinha da apresentação"** (APS e DW2, uma linha cada, com onde mostrar). | `2c241c1` |
| **72.4**, o guia | Em cada critério de DW2 (rotas, Auth, recorde, RLS e a chave publicável, Context, Zod), o bloco **"Como funciona por dentro"** com trechos do código de verdade. Em todos os critérios, o bloco **"Local de uso"**. | `e3adc0b` |
| **71**, a tela inicial | Conferi nos prints, no claro, no escuro e no celular (640 × 360): "FRACTUM" cabe bem e não precisou de ajuste. | — |
| **72.1**, a etiqueta "Fácil" | A marca do começo ("Muito fácil · grátis") fica acima do ponto dela, e o "grátis" aparece inteiro. | `5c175ba` |
| **71**, o Conceito | A capa diz "Fractum", e as Alterações do projeto ganharam o item **21.19 O nome do jogo: Fractum (04/12/2026)**, sem mudar o texto original. O PDF foi gerado de novo pelo Word. | `68bb56a` |

**Antes de cada envio:** 1.293 testes, lint e build sem erro.

**Os roteiros:**

| Roteiro | Resultado |
|---|---|
| `testar:botoes` | 64/64 |
| `testar:celular` | 259/259 |
| `conferir:site` | 11/11 |

O site está com o último `main` (`68bb56a`), conforme o `conferir:configuracao`.

O `testar:celular` falhou duas vezes antes de passar, no passo em que espera a Caravana. O print do erro já mostrava a Caravana aberta. Com a versão da Caravana de antes da Parte 72, ele também falhou. Na terceira rodada, passou inteiro. A causa parece ser o tempo: a tela às vezes chega depois dos 10 s que o roteiro espera. Não é um defeito do jogo.

**O último envio foi às 08h53** (`68bb56a`, o Conceito), mais este relatório.
