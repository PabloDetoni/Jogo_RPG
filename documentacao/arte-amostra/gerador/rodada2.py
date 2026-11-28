# Parte 18 (28/11/2026): pixel art da Floresta, rodada 2, a pedido do Pablo ("mais detalhado, com mais curvas; está
# tudo muito 90°"; parecer com Everything is a Crab e Stardew Valley; cores vivas, próximas do mapa original).
# Desenha cada peça pixel a pixel (sem gerador de imagem e sem PixelLab): formas orgânicas (copas feitas de vários
# tufos redondos, pedras arredondadas, beira d'água curva por cantos, como os autotiles do Stardew), chão com tufos,
# florzinhas, pedrinhas e folhas, e sombras suaves. A mesma escala de pixel dos personagens do Pablo (32 x 32) e o
# contorno escuro deles (32, 32, 40) nos objetos.
# Uso: python rodada2.py <pasta da amostra> <pasta dos personagens> [<pasta da arte do jogo>]
#   salva PNG, .atelie.json e a prévia 8x de cada peça na pasta da amostra, a cena de prova (rodada 1 x rodada 2) e,
#   com a terceira pasta, as cópias com os nomes que o jogo procura (dados/arte.js).
import base64
import json
import math
import os
import random
import sys

from PIL import Image, ImageDraw

SAIDA = sys.argv[1]
PERSONAGENS = sys.argv[2]
JOGO = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(SAIDA, exist_ok=True)

# ---------- Paleta viva (puxada do mapa original do Pablo e das referências) ----------
CONTORNO = (32, 32, 40)
GRAMA = [(36, 96, 38), (52, 128, 44), (74, 160, 52), (96, 186, 62), (128, 208, 78), (170, 228, 104)]
COPA = [(22, 62, 40), (30, 92, 46), (44, 124, 50), (66, 156, 56), (98, 188, 70), (146, 218, 96)]
TRONCO = [(70, 40, 30), (104, 62, 38), (142, 88, 50), (178, 118, 66)]
TERRA = [(150, 86, 46), (186, 116, 58), (214, 148, 78), (234, 178, 106), (246, 204, 140)]
AGUA = [(20, 98, 168), (28, 136, 200), (40, 172, 218), (82, 206, 232), (160, 234, 246), (232, 252, 255)]
PEDRA = [(64, 70, 92), (96, 104, 128), (132, 142, 164), (172, 182, 200), (214, 222, 234)]
MUSGO = [(62, 126, 50), (98, 168, 60)]
FLORES = [(252, 252, 240), (255, 214, 64), (244, 120, 164), (122, 170, 250), (236, 76, 70)]
FOLHAS = [(226, 142, 52), (240, 186, 70), (196, 92, 44)]
MADEIRA = [(86, 52, 34), (128, 80, 46), (170, 112, 62), (204, 146, 86)]
SOMBRA = (14, 30, 22, 88)

paleta_nomeada = (
    [('contorno', 'Contorno', CONTORNO)]
    + [(f'grama{i}', f'Grama {i}', c) for i, c in enumerate(GRAMA)]
    + [(f'copa{i}', f'Copa {i}', c) for i, c in enumerate(COPA)]
    + [(f'tronco{i}', f'Tronco {i}', c) for i, c in enumerate(TRONCO)]
    + [(f'terra{i}', f'Terra {i}', c) for i, c in enumerate(TERRA)]
    + [(f'agua{i}', f'Água {i}', c) for i, c in enumerate(AGUA)]
    + [(f'pedra{i}', f'Pedra {i}', c) for i, c in enumerate(PEDRA)]
    + [(f'musgo{i}', f'Musgo {i}', c) for i, c in enumerate(MUSGO)]
    + [(f'flor{i}', f'Flor {i}', c) for i, c in enumerate(FLORES)]
    + [(f'folha{i}', f'Folha {i}', c) for i, c in enumerate(FOLHAS)]
    + [(f'madeira{i}', f'Madeira {i}', c) for i, c in enumerate(MADEIRA)]
)


def nova(l, a):
    return Image.new('RGBA', (l, a), (0, 0, 0, 0))


def px(im, x, y, cor, embrulhar=False):
    if embrulhar:
        x %= im.width
        y %= im.height
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), cor + (255,) if len(cor) == 3 else cor)


def cheio(im, x, y):
    return 0 <= x < im.width and 0 <= y < im.height and im.getpixel((x, y))[3] > 200


def contornar(im, cor=CONTORNO):
    # o contorno escuro de 1 px em volta do que é opaco (as sombras transparentes não ganham contorno)
    l, a = im.size
    mapa = [[im.getpixel((x, y))[3] > 200 for x in range(l)] for y in range(a)]
    for y in range(a):
        for x in range(l):
            if mapa[y][x]:
                continue
            if any(0 <= x + dx < l and 0 <= y + dy < a and mapa[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                im.putpixel((x, y), cor + (255,))
    return im


def sombra(im, cx, cy, rx, ry):
    # elipse escura transparente no chão (embaixo do objeto)
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 and 0 <= x < im.width and 0 <= y < im.height and im.getpixel((x, y))[3] == 0:
                im.putpixel((x, y), SOMBRA)


def ruido_suave(semente, tamanho, escala):
    # ruído de valor que dá a volta (para os tiles emendarem): grade de escala x escala, interpolada
    r = random.Random(semente)
    grade = [[r.random() for _ in range(escala)] for _ in range(escala)]

    def valor(x, y):
        gx, gy = x / tamanho * escala, y / tamanho * escala
        x0, y0 = int(gx) % escala, int(gy) % escala
        x1, y1 = (x0 + 1) % escala, (y0 + 1) % escala
        fx, fy = gx - int(gx), gy - int(gy)
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
        a = grade[y0][x0] * (1 - fx) + grade[y0][x1] * fx
        b = grade[y1][x0] * (1 - fx) + grade[y1][x1] * fx
        return a * (1 - fy) + b * fy

    return valor


def salvar(nome, im, quadros=None, pasta=SAIDA):
    quadros = quadros or [im]
    im.save(os.path.join(pasta, f'{nome}.png'))
    im.resize((im.width * 8, im.height * 8), Image.NEAREST).save(os.path.join(pasta, f'{nome}_previa-8x.png'))
    if len(quadros) > 1:
        folha = nova(im.width * len(quadros), im.height)
        for i, q in enumerate(quadros):
            folha.paste(q, (i * im.width, 0))
        folha.save(os.path.join(pasta, f'{nome}_quadros.png'))
    documento = {
        'schemaVersion': '1.3',
        'encoding': 'rgba8-base64-v2',
        'document': {
            'schemaVersion': '1.3',
            'id': f'doc-rodada2-{nome}',
            'name': nome,
            'width': im.width,
            'height': im.height,
            'format': 'rgba8',
            'colorSpace': 'srgb',
            'alphaMode': 'binary',
            'revision': 1,
            'palette': {'id': 'paleta-viva-da-floresta', 'colors': [{'id': i, 'name': n, 'rgba': list(c) + [255]} for i, n, c in paleta_nomeada], 'locked': False},
            'layers': [{'id': 'layer-0', 'name': 'Camada 1', 'visible': True, 'locked': False}],
            'frames': [{'id': f'frame-{i}', 'durationMs': 250, 'cels': {'layer-0': base64.b64encode(q.tobytes()).decode()}} for i, q in enumerate(quadros)],
            'anchor': {'x': im.width // 2, 'y': im.height},
            'history': {'past': [], 'future': []},
            'appliedBatches': [],
        },
    }
    with open(os.path.join(pasta, f'{nome}.atelie.json'), 'w', encoding='utf-8') as f:
        json.dump(documento, f, ensure_ascii=False)


# ---------- Detalhes do chão (desenhados dando a volta no tile) ----------
def tufo(im, x, y, r, claro=True):
    # um tufinho de grama: 3 lâminas em leque, a base escura e as pontas claras
    base, meio, ponta = (GRAMA[1], GRAMA[3], GRAMA[4]) if claro else (GRAMA[0], GRAMA[1], GRAMA[2])
    for dx, altura in ((-1, 2), (0, 3), (1, 2)):
        for h in range(altura):
            cor = base if h == 0 else (ponta if h == altura - 1 else meio)
            px(im, x + dx + (dx if h == altura - 1 else 0), y - h, cor, True)


def florzinha(im, x, y, cor):
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        px(im, x + dx, y + dy, cor, True)
    px(im, x, y, FLORES[1] if cor != FLORES[1] else (236, 140, 40), True)
    px(im, x, y + 2, GRAMA[1], True)


def pedrinha(im, x, y):
    px(im, x, y, PEDRA[2], True)
    px(im, x + 1, y, PEDRA[3], True)
    px(im, x, y + 1, PEDRA[1], True)
    px(im, x + 1, y + 1, PEDRA[2], True)
    px(im, x + 2, y + 1, GRAMA[1], True)


def folhinha(im, x, y, cor):
    px(im, x, y, cor, True)
    px(im, x + 1, y, cor, True)
    px(im, x + 1, y - 1, FOLHAS[2], True)


def chao_de_grama(semente, decorar):
    r = random.Random(semente)
    im = nova(32, 32)
    claro = ruido_suave(semente, 32, 4)
    fino = ruido_suave(semente + 50, 32, 8)
    for y in range(32):
        for x in range(32):
            v = claro(x, y) * 0.6 + fino(x, y) * 0.4
            cor = GRAMA[2] if v < 0.28 else (GRAMA[3] if v < 0.8 else GRAMA[4])
            px(im, x, y, cor)
    # riscos de grama (lâminas soltas) para o chão não ficar liso
    for _ in range(14):
        x, y = r.randrange(32), r.randrange(32)
        px(im, x, y, GRAMA[1], True)
        px(im, x, y - 1, GRAMA[3], True)
    decorar(im, r)
    return im


def deco_simples(im, r):
    for _ in range(3):
        tufo(im, r.randrange(32), r.randrange(32), r, r.random() < 0.6)


def deco_tufos(im, r):
    for _ in range(7):
        tufo(im, r.randrange(32), r.randrange(32), r, r.random() < 0.5)


def deco_flores(im, r):
    deco_simples(im, r)
    cor = r.choice([FLORES[0], FLORES[1], FLORES[2], FLORES[3]])
    for _ in range(r.randint(2, 4)):
        florzinha(im, r.randrange(32), r.randrange(32), cor)


def deco_pedrinhas(im, r):
    deco_simples(im, r)
    for _ in range(r.randint(2, 3)):
        pedrinha(im, r.randrange(32), r.randrange(32))


def deco_folhas(im, r):
    deco_simples(im, r)
    for _ in range(r.randint(3, 5)):
        folhinha(im, r.randrange(32), r.randrange(32), r.choice(FOLHAS[:2]))


def deco_trevos(im, r):
    # uma moita de grama mais escura com florzinhas brancas (trevo)
    cx, cy = r.randrange(32), r.randrange(32)
    for y in range(-5, 6):
        for x in range(-6, 7):
            if (x / 6) ** 2 + (y / 5) ** 2 < 1 and r.random() < 0.85:
                px(im, cx + x, cy + y, GRAMA[1] if (x + y) % 3 else GRAMA[2], True)
    for _ in range(3):
        florzinha(im, cx + r.randint(-4, 4), cy + r.randint(-3, 3), FLORES[0])
    deco_simples(im, r)


GRAMAS = [deco_simples, deco_tufos, deco_flores, deco_pedrinhas, deco_folhas, deco_trevos]


def chao_de_terra(semente):
    r = random.Random(semente)
    im = nova(32, 32)
    v = ruido_suave(semente, 32, 4)
    for y in range(32):
        for x in range(32):
            n = v(x, y)
            px(im, x, y, TERRA[2] if n < 0.45 else (TERRA[3] if n < 0.8 else TERRA[4]))
    for _ in range(10):
        x, y = r.randrange(32), r.randrange(32)
        px(im, x, y, TERRA[1], True)
    for _ in range(3):
        x, y = r.randrange(32), r.randrange(32)
        px(im, x, y, PEDRA[3], True)
        px(im, x + 1, y, PEDRA[2], True)
        px(im, x, y + 1, TERRA[0], True)
    return im


def agua(quadro):
    # água turquesa com reflexos claros que andam de lado (3 quadros, dá a volta)
    im = nova(32, 32)
    v = ruido_suave(7, 32, 4)
    for y in range(32):
        for x in range(32):
            n = v(x, y)
            px(im, x, y, AGUA[1] if n < 0.1 else AGUA[2])
    r = random.Random(11)
    for _ in range(5):
        x, y, comp = r.randrange(32), r.randrange(32), r.randint(2, 4)
        x += quadro * 3
        for i in range(comp):
            px(im, x + i, y, AGUA[3] if 0 < i < comp - 1 else AGUA[2], True)
        if r.random() < 0.5:
            px(im, x + comp // 2, y - 1, AGUA[4], True)
    return im


# ---------- Beira d'água curva (autotile por cantos, como no Stardew) ----------
# Cada tile diz quais dos 4 cantos são terra (bit 1 = cima-esquerda, 2 = cima-direita, 4 = baixo-direita, 8 =
# baixo-esquerda). A terra é a soma de "bolhas" redondas centradas nos cantos de terra: um canto sozinho vira um quarto de
# círculo, dois cantos viram uma beira levemente ondulada; nunca uma quina reta. A água fica transparente (o jogo põe a
# água animada embaixo) e a beira ganha a espuma clara do lado da água e uma margem mais escura do lado da terra.
def campo_dos_cantos(mascara, semente):
    # a terra em cada ponto do tile: a mistura (bilinear) dos 4 cantos, arredondada, com uma ondinha que vale zero na
    # borda do tile (então um tile sempre emenda com o vizinho, que tem os mesmos dois cantos naquele lado)
    a, b, c, d = (1 if mascara & 1 else 0), (1 if mascara & 2 else 0), (1 if mascara & 4 else 0), (1 if mascara & 8 else 0)
    onda = ruido_suave(semente, 32, 4)

    def terra(x, y):
        # cada canto de terra empurra a terra num círculo de raio 1 tile (1 - distância); a soma dá um quarto de
        # círculo no canto sozinho, uma beira quase reta e ondulada entre dois cantos e a curva de dentro com três.
        # Num lado do tile só contam os dois cantos daquele lado (os outros estão a 1 tile ou mais): emenda sempre.
        u, v = x / 32, y / 32
        f = 0.0
        for valor, (cu, cv) in ((a, (0, 0)), (b, (1, 0)), (c, (1, 1)), (d, (0, 1))):
            if valor:
                f += max(0.0, 1 - math.hypot(u - cu, v - cv))
        return f + (onda(x, y) - 0.5) * 0.22 * math.sin(math.pi * u) * math.sin(math.pi * v)

    return terra


def beira_dagua(mascara, quadro=0):
    im = nova(32, 32)
    terra = campo_dos_cantos(mascara, 91 + mascara)
    grama = chao_de_grama(300 + mascara, deco_simples)
    for y in range(32):
        for x in range(32):
            v = terra(x + 0.5, y + 0.5)
            if v >= 0.5:
                im.putpixel((x, y), (GRAMA[1] + (255,)) if v < 0.54 else grama.getpixel((x, y)))
            elif v >= 0.43 - 0.02 * ((quadro + (x + y) // 3) % 3):
                im.putpixel((x, y), AGUA[5] + (255,))  # espuma
            elif v >= 0.33:
                im.putpixel((x, y), AGUA[3] + (130,))  # água rasa (transparente: a animada aparece embaixo)
    return im


def beira_da_terra(mascara):
    # grama por cima da terra (trilhas): a terra fica transparente e a grama ganha a franja de tufinhos
    im = nova(32, 32)
    grama_ = campo_dos_cantos(mascara, 191 + mascara)
    grama = chao_de_grama(400 + mascara, deco_simples)
    for y in range(32):
        for x in range(32):
            v = grama_(x + 0.5, y + 0.5)
            if v >= 0.5:
                im.putpixel((x, y), (GRAMA[2] + (255,)) if v < 0.55 else grama.getpixel((x, y)))
            elif v >= 0.46 and (x + y) % 2 == 0:
                im.putpixel((x, y), GRAMA[1] + (255,))
            elif v >= 0.42:
                im.putpixel((x, y), TERRA[1] + (255,))  # a beirada mais escura da terra
    return im


# ---------- Mata fechada: copas apertadas, dando a volta (64 x 64) ----------
def copa_redonda(im, cx, cy, raio, r, tons=COPA, contorno=True):
    # um tufo da copa: círculo com luz de cima à esquerda, em faixas, e pintinhas de folha clara
    pts = []
    for y in range(int(cy - raio) - 1, int(cy + raio) + 2):
        for x in range(int(cx - raio) - 1, int(cx + raio) + 2):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            d = math.hypot(dx, dy)
            if d <= raio:
                luz = (-dx * 0.55 - dy * 0.8) / raio  # -1 (sombra) a +1 (luz)
                if luz > 0.45:
                    cor = tons[4]
                elif luz > 0.0:
                    cor = tons[3]
                elif luz > -0.5:
                    cor = tons[2]
                else:
                    cor = tons[1]
                pts.append((x, y, cor))
    for x, y, cor in pts:
        px(im, x, y, cor)
    # folhinhas claras na parte iluminada
    for _ in range(int(raio * 1.2)):
        a = r.uniform(math.pi * 0.9, math.pi * 1.6)
        d = r.uniform(0.2, 0.8) * raio
        x, y = int(cx + math.cos(a) * d), int(cy + math.sin(a) * d)
        px(im, x, y, tons[5])
        if r.random() < 0.5:
            px(im, x + 1, y, tons[4])


def mata():
    im = nova(64, 64)
    r = random.Random(5)
    for y in range(64):
        for x in range(64):
            px(im, x, y, COPA[0])
    tufos = [(r.uniform(0, 64), r.uniform(0, 64), r.uniform(9, 13)) for _ in range(26)]
    tufos.sort(key=lambda t: t[1])
    for cx, cy, raio in tufos:
        for ox in (-64, 0, 64):
            for oy in (-64, 0, 64):
                tmp = nova(64, 64)
                copa_redonda(tmp, cx + ox, cy + oy, raio, random.Random(int(cx * 7 + cy)))
                for y in range(64):
                    for x in range(64):
                        p = tmp.getpixel((x, y))
                        if p[3]:
                            im.putpixel((x, y), p)
                # a borda escura de cada tufo (o contorno das copas de trás)
                for a in range(0, 360, 4):
                    x = int(cx + ox + math.cos(math.radians(a)) * (raio + 0.6))
                    y = int(cy + oy + math.sin(math.radians(a)) * (raio + 0.6))
                    if 0 <= x < 64 and 0 <= y < 64 and math.sin(math.radians(a)) > -0.2:
                        im.putpixel((x, y), COPA[0] + (255,))
    return im


# ---------- Objetos (com o contorno escuro e a sombra) ----------
def arvore(largura, altura, semente, frutas=False):
    r = random.Random(semente)
    im = nova(largura, altura)
    base = altura - 3
    sombra(im, largura / 2, base - 1, largura * 0.36, 5)
    # tronco com a raiz abrindo embaixo
    meio = largura // 2
    alto_do_tronco = int(altura * 0.32)
    for y in range(base - alto_do_tronco, base + 1):
        abrir = 1 if y > base - 3 else 0
        for x in range(meio - 4 - abrir, meio + 4 + abrir):
            luz = (x - (meio - 4)) / 8
            px(im, x, y, TRONCO[3] if luz < 0.25 else (TRONCO[2] if luz < 0.7 else TRONCO[1]))
    for y in range(base - alto_do_tronco + 2, base, 4):
        px(im, meio + r.randint(-2, 1), y, TRONCO[1])
    # copa: um tufo grande e vários menores em volta (de trás para a frente)
    topo = 2
    cy = topo + (altura - alto_do_tronco - topo) * 0.55
    raio = largura * 0.3
    tufos = [(meio, cy, raio * 1.05)]
    for i in range(7):
        a = math.radians(-180 + i * 30 + r.uniform(-10, 10))
        tufos.append((meio + math.cos(a) * raio * 0.85, cy + math.sin(a) * raio * 0.75 - 1, raio * r.uniform(0.5, 0.65)))
    tufos.append((meio - raio * 0.6, cy + raio * 0.45, raio * 0.55))
    tufos.append((meio + raio * 0.6, cy + raio * 0.45, raio * 0.55))
    tufos.sort(key=lambda t: (t[1], -abs(t[0] - meio)))
    for cx, y, rr in tufos:
        copa_redonda(im, cx, y, rr, r)
    if frutas:
        for _ in range(6):
            a, d = r.uniform(0, math.tau), r.uniform(0.2, 0.8) * raio
            x, y = int(meio + math.cos(a) * d), int(cy + math.sin(a) * d)
            px(im, x, y, FLORES[4])
            px(im, x + 1, y, (176, 40, 44))
            px(im, x, y - 1, (255, 170, 160))
    return contornar(im)


def arbusto(semente, frutinhas=False):
    r = random.Random(semente)
    im = nova(32, 32)
    sombra(im, 16, 27, 12, 3.5)
    for cx, cy, rr in sorted([(16, 17, 9), (9, 20, 6.5), (23, 20, 6.5), (12, 13, 6), (21, 13, 6)], key=lambda t: t[1]):
        copa_redonda(im, cx, cy, rr, r)
    if frutinhas:
        for _ in range(7):
            x, y = r.randint(8, 24), r.randint(11, 23)
            if cheio(im, x, y):
                px(im, x, y, (214, 52, 90))
                px(im, x, y - 1, (255, 150, 180))
    return contornar(im)


def pedra(largura, altura, semente, musgo=False):
    r = random.Random(semente)
    im = nova(largura, altura)
    cx, cy = largura / 2, altura * 0.55
    rx, ry = largura * 0.42, altura * 0.38
    sombra(im, cx + 1, cy + ry * 0.7, rx * 1.05, ry * 0.45)
    forma = ruido_suave(semente, 64, 5)
    for y in range(altura):
        for x in range(largura):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            ang = (math.atan2(dy, dx) + math.pi) / math.tau
            limite = 1 + (forma(ang * 64, 3) - 0.5) * 0.25
            d = math.hypot(dx, dy)
            if d <= limite:
                luz = -dx * 0.5 - dy * 0.85
                if d > limite - 0.18 and luz < 0:
                    cor = PEDRA[1]
                elif luz > 0.55:
                    cor = PEDRA[4]
                elif luz > 0.1:
                    cor = PEDRA[3]
                elif luz > -0.4:
                    cor = PEDRA[2]
                else:
                    cor = PEDRA[1]
                px(im, x, y, cor)
    # rachadura e pintinhas
    x, y = int(cx + r.uniform(-2, 3)), int(cy - ry * 0.2)
    for i in range(max(2, int(ry))):
        px(im, x, y + i, PEDRA[1])
        x += r.choice((-1, 0, 0, 1))
    if musgo:
        for y in range(int(cy - ry), int(cy - ry * 0.2)):
            for x in range(int(cx - rx), int(cx + rx * 0.4)):
                if cheio(im, x, y) and r.random() < 0.55:
                    px(im, x, y, MUSGO[1] if r.random() < 0.6 else MUSGO[0])
    return contornar(im)


def tronco_caido(l=64, a=32):
    im = nova(l, a)
    k = a / 32
    sombra(im, l / 2, a * 0.76, l * 0.44, 4 * k)
    y0, y1 = int(9 * k), int(23 * k)
    fim = l - int(8 * k)
    for y in range(y0, y1):
        for x in range(int(6 * k), fim):
            luz = (y - y0) / (y1 - y0)
            cor = MADEIRA[3] if luz < 0.2 else (MADEIRA[2] if luz < 0.6 else MADEIRA[1])
            px(im, x, y, cor)
    r = random.Random(l)
    for x in range(int(10 * k), fim - 4, 7):
        px(im, x, y0 + int(4 * k), MADEIRA[1])
        px(im, x + 1, y0 + int(8 * k), MADEIRA[1])
    # a ponta cortada, redonda, com os anéis
    cx, cy, rx, ry = fim, (y0 + y1) / 2, 6 * k, (y1 - y0) / 2 + 1
    for y in range(int(cy - ry) - 1, int(cy + ry) + 1):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 1):
            d = math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry)
            if d <= 1:
                px(im, x, y, MADEIRA[3] if d > 0.7 else (TERRA[3] if d > 0.35 else MADEIRA[2]))
    # musgo e um cogumelo em cima
    for x in range(int(14 * k), int(l * 0.5)):
        if x % 3:
            px(im, x, y0, MUSGO[1])
    cx = int(l * 0.35)
    px(im, cx, y0 - 2, FLORES[4])
    px(im, cx + 1, y0 - 2, FLORES[4])
    px(im, cx, y0 - 1, FLORES[0])
    px(im, cx + 1, y0 - 1, (236, 220, 200))
    return contornar(im)


def toco():
    im = nova(32, 32)
    sombra(im, 16, 25, 11, 3.5)
    for y in range(13, 25):
        for x in range(8, 24):
            luz = (x - 8) / 16
            px(im, x, y, TRONCO[3] if luz < 0.3 else (TRONCO[2] if luz < 0.7 else TRONCO[1]))
    for y in range(9, 16):
        for x in range(8, 24):
            d = math.hypot((x + 0.5 - 16) / 8, (y + 0.5 - 12.5) / 3.5)
            if d <= 1:
                px(im, x, y, TERRA[4] if d < 0.4 else (TERRA[3] if d < 0.75 else MADEIRA[2]))
    px(im, 7, 24, TRONCO[2])
    px(im, 24, 24, TRONCO[1])
    return contornar(im)


def ponte(em_pe=True, comprimento=96, largo=48):
    # tábuas atravessadas no sentido de quem passa, com os corrimãos dos dois lados
    l, a = (largo, comprimento) if em_pe else (comprimento, largo)
    im = nova(l, a)
    sombra(im, l / 2, a - 4, l * 0.45, 4)
    for y in range(4, a - 6):
        for x in range(8, l - 8):
            ao_longo = y if em_pe else x
            borda = (ao_longo - 4) % 7 == 6
            tabua = (ao_longo - 4) // 7
            cor = MADEIRA[0] if borda else (MADEIRA[2] if tabua % 2 else (192, 132, 76))
            if not borda and ((x if em_pe else y) in (9, 10)):
                cor = MADEIRA[3]
            px(im if em_pe else im, x if em_pe else x, y if em_pe else y, cor)
    for lado in ((3, 4, 5, 6) if True else ()):
        for y in range(1, a - 4):
            if em_pe:
                px(im, lado, y, MADEIRA[2] if lado < 5 else MADEIRA[1])
                px(im, l - 1 - lado, y, MADEIRA[2] if lado < 5 else MADEIRA[1])
    if not em_pe:
        for x in range(1, l - 1):
            for lado in (4, 5, a - 8, a - 7):
                px(im, x, lado, MADEIRA[2])
    for ao_longo in range(2, (a if em_pe else l) - 4, 14):
        for e in range(2, 8):
            if em_pe:
                px(im, e, ao_longo, MADEIRA[1])
                px(im, l - 1 - e, ao_longo, MADEIRA[1])
            else:
                px(im, ao_longo, e, MADEIRA[1])
                px(im, ao_longo, a - 1 - e, MADEIRA[1])
    return contornar(im)


def penhasco(semente):
    # a face do penhasco sobre o mar (Parte 19): a beirada de grama em cima, a rocha alaranjada com camadas e a espuma
    # embaixo; vai na casa de mar logo abaixo da terra (o mapa em leque acaba em penhascos)
    r = random.Random(semente)
    im = nova(32, 32)
    ROCHA = [(108, 62, 40), (150, 92, 56), (190, 128, 78), (220, 162, 104)]
    for y in range(32):
        for x in range(32):
            if y < 3:
                cor = GRAMA[3] if y < 2 else GRAMA[1]
            elif y == 3:
                cor = CONTORNO
            elif y < 27:
                faixa = (y - 4) // 5
                luz = ((x + faixa * 3) % 11) / 11
                cor = ROCHA[3] if luz < 0.15 else (ROCHA[2] if luz < 0.6 else ROCHA[1])
                if (y - 4) % 5 == 4:
                    cor = ROCHA[0]
            elif y < 29:
                cor = ROCHA[0]
            else:
                cor = AGUA[5] if (x + y + semente) % 3 else AGUA[4]
            px(im, x, y, cor)
    for _ in range(4):
        x, y = r.randrange(32), r.randrange(6, 24)
        px(im, x, y, ROCHA[0])
        px(im, x, y + 1, ROCHA[0])
    # tufinhos pendurados na beirada
    for x in range(0, 32, 5):
        px(im, (x + semente) % 32, 4, GRAMA[2])
    return im


def cachoeira(quadro):
    # a água do rio caindo do penhasco: faixas brancas e azuis descendo (3 quadros) e a espuma embaixo
    im = nova(32, 32)
    for y in range(32):
        for x in range(32):
            if y >= 28:
                cor = AGUA[5] if (x + quadro) % 2 else AGUA[4]
            else:
                listra = (y - quadro * 4 + (x % 5) * 3) % 12
                cor = AGUA[5] if listra < 2 else (AGUA[4] if listra < 6 else AGUA[3])
                if x in (0, 31):
                    cor = AGUA[2]
            px(im, x, y, cor)
    return im


def cogumelos():
    im = nova(16, 16)
    sombra(im, 8, 13, 6, 2)
    for cx, cy, rr, cor in ((5, 9, 3, FLORES[4]), (10, 8, 3.5, (226, 120, 60))):
        for y in range(int(cy), 14):
            px(im, int(cx), y, (236, 226, 206))
        for y in range(int(cy - rr), int(cy) + 1):
            for x in range(int(cx - rr), int(cx + rr) + 1):
                if math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.4) <= rr:
                    px(im, x, y, cor)
        px(im, int(cx) - 1, int(cy) - 1, FLORES[0])
    return contornar(im)


# ---------- Monta tudo ----------
pecas = {}
for i, deco in enumerate(GRAMAS):
    pecas[f'bloco-grama-{i + 1}'] = chao_de_grama(20 + i, deco)
for i in range(3):
    pecas[f'bloco-terra-{i + 1}'] = chao_de_terra(40 + i)
quadros_da_agua = [agua(q) for q in range(3)]
pecas['mata-fechada-64x64'] = mata()
pecas['arvore-redonda-64x64'] = arvore(64, 64, 3)
pecas['arvore-grande-64x80'] = arvore(64, 80, 8)
pecas['arvore-frutas-64x64'] = arvore(64, 64, 13, frutas=True)
pecas['arvore-pequena-48x56'] = arvore(48, 56, 21)
pecas['arbusto'] = arbusto(4)
pecas['arbusto-com-frutinhas'] = arbusto(9, True)
pecas['pedra-pequena-24x20'] = pedra(24, 20, 2)
pecas['pedra-media-32x28'] = pedra(32, 28, 6)
pecas['pedra-grande-48x40'] = pedra(48, 40, 12, musgo=True)
pecas['tronco-caido-64x32'] = tronco_caido()
pecas['tronco-caido-96x40'] = tronco_caido(96, 40)
pecas['arvore-enorme-96x112'] = arvore(96, 112, 31)
pecas['pedra-64x48'] = pedra(64, 48, 17)
pecas['pedra-80x60'] = pedra(80, 60, 23, musgo=True)
pecas['pedra-96x72'] = pedra(96, 72, 29, musgo=True)
pecas['rochedo-128x96'] = pedra(128, 96, 37, musgo=True)
pecas['ponte-em-pe-96x256'] = ponte(True, 256, 96)
pecas['ponte-deitada-256x96'] = ponte(False, 256, 96)
pecas['penhasco'] = penhasco(1)
pecas['toco'] = toco()
pecas['ponte-em-pe-48x96'] = ponte(True)
pecas['ponte-deitada-96x48'] = ponte(False)
pecas['cogumelos-16x16'] = cogumelos()

for nome, im in pecas.items():
    salvar(nome, im)
salvar('bloco-agua-animada', quadros_da_agua[0], quadros_da_agua)
quadros_da_cachoeira = [cachoeira(q) for q in range(3)]
salvar('cachoeira', quadros_da_cachoeira[0], quadros_da_cachoeira)
# as 16 beiras (a folha com todas, numerada pela máscara, e cada quadro da espuma)
beiras = [[beira_dagua(m, q) for m in range(16)] for q in range(3)]
for q in range(3):
    folha = nova(32 * 16, 32)
    for m in range(16):
        folha.paste(beiras[q][m], (m * 32, 0))
    folha.save(os.path.join(SAIDA, f'beira-dagua-16-mascaras_quadro-{q + 1}.png'))
salvar('beira-dagua-canto', beiras[0][1])
beiras_da_terra = [beira_da_terra(m) for m in range(16)]
folha = nova(32 * 16, 32)
for m in range(16):
    folha.paste(beiras_da_terra[m], (m * 32, 0))
folha.save(os.path.join(SAIDA, 'beira-da-terra-16-mascaras.png'))
salvar('beira-da-terra-canto', beiras_da_terra[7])
salvar('beira-dagua-lado', beiras[0][3])
print('peças:', len(pecas) + 2)


# ---------- A cena de prova: um pedaço de floresta de 20 x 12 blocos (640 x 384) ----------
def cena_de_prova():
    L, A = 20, 12
    cena = nova(L * 32, A * 32)
    r = random.Random(77)

    # o mundo por cantos (0..L, 0..A): 'agua' num rio que serpenteia, 'terra' nas trilhas, 'grama' no resto
    def canto(cx, cy):
        rio = 6.0 + 1.4 * math.sin(cx * 0.42 + 0.6) + 0.5 * math.sin(cx * 1.1)
        if abs(cy - rio) < 1.15:
            return 'agua'
        trilha1 = abs(cy - (2.2 + cx * 0.12)) < 0.75 and cx < 11
        trilha2 = abs(cy - (10.2 - (cx - 10) * 0.08)) < 0.75 and cx > 8
        trilha3 = abs(cx - 9.5) < 0.75 and 2 < cy < 10.5
        return 'terra' if (trilha1 or trilha2 or trilha3) else 'grama'

    for ty in range(A):
        for tx in range(L):
            c = [canto(tx, ty), canto(tx + 1, ty), canto(tx + 1, ty + 1), canto(tx, ty + 1)]
            terra_firme = sum(1 << i for i in range(4) if c[i] != 'agua')
            grama_m = sum(1 << i for i in range(4) if c[i] == 'grama')
            x, y = tx * 32, ty * 32
            if terra_firme != 15:
                cena.paste(quadros_da_agua[0], (x, y))
                if terra_firme:
                    cena.alpha_composite(beiras[0][terra_firme], (x, y))
                continue
            if grama_m == 15:
                i = 1 if r.random() < 0.5 else r.randint(1, 6)
                cena.paste(pecas[f'bloco-grama-{i}'], (x, y))
            else:
                cena.paste(pecas[f'bloco-terra-{r.randint(1, 3)}'], (x, y))
                if grama_m:
                    cena.alpha_composite(beiras_da_terra[grama_m], (x, y))
    # objetos, de trás para a frente (x, y do canto de cima)
    objetos = [
        ('arvore-grande-64x80', -6, -30), ('arvore-redonda-64x64', 70, -14), ('arvore-frutas-64x64', 548, -20),
        ('arvore-pequena-48x56', 470, -6), ('arbusto', 190, 36), ('pedra-grande-48x40', 330, 22), ('toco', 250, 64),
        ('cogumelos-16x16', 280, 88), ('arbusto-com-frutinhas', 600, 70), ('tronco-caido-64x32', 420, 100),
        ('pedra-media-32x28', 20, 118), ('ponte-em-pe-48x96', 280, 150), ('pedra-pequena-24x20', 470, 150),
        ('arvore-redonda-64x64', 560, 262), ('arvore-grande-64x80', -12, 276), ('arbusto', 120, 336),
        ('pedra-media-32x28', 440, 300), ('arbusto-com-frutinhas', 520, 344), ('arvore-pequena-48x56', 200, 300),
    ]
    objetos.sort(key=lambda o: o[2] + pecas[o[0]].height)
    for nome, x, y in objetos:
        colar(cena, pecas[nome], x, y)
    # os 5 personagens do Pablo no tamanho real, com a sombra embaixo, na grama perto da ponte
    for i, classe in enumerate(['guerreiro', 'mago', 'tanque', 'sacerdote', 'arqueiro']):
        p = Image.open(os.path.join(PERSONAGENS, f'{classe}.png')).convert('RGBA')
        x, y = 330 + i * 36, 240 + (i % 2) * 6
        s_ = nova(32, 8)
        sombra(s_, 16, 4, 9, 2.6)
        colar(cena, s_, x, y + 27)
        colar(cena, p, x, y)
    return cena


def colar(fundo, im, x, y):
    # cola com transparência, cortando o que sai da cena
    x0, y0 = max(0, -x), max(0, -y)
    recorte = im.crop((x0, y0, min(im.width, fundo.width - x), min(im.height, fundo.height - y)))
    if recorte.width > 0 and recorte.height > 0:
        fundo.alpha_composite(recorte, (max(0, x), max(0, y)))


cena = cena_de_prova()
cena.save(os.path.join(SAIDA, 'cena-de-prova-640x384.png'))
grande = cena.resize((1280, 768), Image.NEAREST)
fundo = Image.new('RGBA', (1366, 768), (16, 20, 34, 255))
fundo.alpha_composite(grande, (43, 0))
fundo.save(os.path.join(SAIDA, 'cena-de-prova-1366x768.png'))
# lado a lado com a rodada 1 (a cena de 640 x 384 de cada uma, em 2x)
r1 = Image.open(os.path.join(SAIDA, '..', 'cena-de-prova-640x384.png')).convert('RGBA')
lado = Image.new('RGBA', (1280 * 2 + 24, 768), (16, 20, 34, 255))
lado.alpha_composite(r1.resize((1280, 768), Image.NEAREST), (0, 0))
lado.alpha_composite(grande, (1280 + 24, 0))
lado.save(os.path.join(SAIDA, 'rodada-1-e-rodada-2-lado-a-lado.png'))
print('cena ok')

# ---------- As cópias com os nomes que o jogo procura (dados/arte.js, arteDaFloresta) ----------
if JOGO:
    os.makedirs(JOGO, exist_ok=True)
    copias = {
        **{f'grama-{i + 1}': f'bloco-grama-{i + 1}' for i in range(6)},
        **{f'terra-{i + 1}': f'bloco-terra-{i + 1}' for i in range(3)},
        'mata': 'mata-fechada-64x64',
        'arvore-1': 'arvore-pequena-48x56',
        'arvore-2': 'arvore-redonda-64x64',
        'arvore-3': 'arvore-frutas-64x64',
        'arvore-4': 'arvore-grande-64x80',
        'arvore-5': 'arvore-enorme-96x112',
        'arbusto': 'arbusto',
        'arbusto-2': 'arbusto-com-frutinhas',
        'tronco': 'tronco-caido-96x40',
        'toco': 'toco',
        'cogumelos': 'cogumelos-16x16',
        'pedrinha-1': 'pedra-pequena-24x20',
        'pedrinha-2': 'pedra-media-32x28',
        'pedra-pequena': 'pedra-64x48',
        'pedra-media': 'pedra-80x60',
        'pedra-grande': 'pedra-96x72',
        'ponte-em-pe': 'ponte-em-pe-96x256',
        'ponte-deitada': 'ponte-deitada-256x96',
        'pedra-gigante': 'rochedo-128x96',
        'penhasco': 'penhasco',
    }
    for destino, origem in copias.items():
        pecas[origem].save(os.path.join(JOGO, f'{destino}.png'))
    for q in range(3):
        quadros_da_agua[q].save(os.path.join(JOGO, f'agua-{q + 1}.png'))
        quadros_da_cachoeira[q].save(os.path.join(JOGO, f'cachoeira-{q + 1}.png'))
        folha = nova(32 * 16, 32)
        for m in range(16):
            folha.paste(beiras[q][m], (m * 32, 0))
        folha.save(os.path.join(JOGO, f'beira-dagua-{q + 1}.png'))
    print('cópias para o jogo:', len(copias) + 6)
