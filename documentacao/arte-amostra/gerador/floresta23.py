# Parte 23 (29/11/2026): a Floresta recortada do mapa do mundo. Árvores no estilo do MapaRPG.jpeg (copas redondas,
# cheias, de um verde vivo com brilho, densas, tronco curto), a mata fechada com as mesmas copas, a cadeia de montanhas
# (picos cinzentos com o lado da luz claro e o da sombra escuro, como no mapa). (As ilhotas no mar são do terreno: mata
# fechada cercada de mar, com o penhasco e a espuma da beira; a função ilha() fica para uma prévia.) Pixel a pixel, sem gerador de imagem; o mesmo contorno escuro dos personagens do Pablo.
# Uso: python floresta23.py <pasta da arte do jogo (src/assets/arte/floresta)> [<pasta da prévia>]
import math
import os
import random
import sys

from PIL import Image

JOGO = sys.argv[1]
PREVIA = sys.argv[2] if len(sys.argv) > 2 else None

CONTORNO = (32, 32, 40)
# a copa do mapa: sombra funda, verde forte, verde vivo, brilho amarelado (de cima à esquerda)
COPA = [(14, 52, 28), (22, 84, 34), (34, 118, 38), (58, 156, 40), (104, 196, 48), (176, 230, 84), (226, 248, 150)]
TRONCO = [(70, 40, 30), (110, 66, 38), (150, 94, 52)]
PICO = [(42, 44, 58), (78, 82, 98), (112, 118, 136), (150, 156, 172), (190, 196, 208), (228, 232, 240)]
VERDE_DO_PE = [(40, 110, 40), (70, 150, 50)]
PENHASCO = [(86, 50, 34), (126, 78, 46), (164, 108, 62), (196, 140, 84)]
ESPUMA = (232, 250, 255)
SOMBRA = (10, 30, 20, 96)


def nova(l, a):
    return Image.new('RGBA', (l, a), (0, 0, 0, 0))


def px(im, x, y, cor):
    x, y = int(x), int(y)
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), cor if len(cor) == 4 else cor + (255,))


def cheio(im, x, y):
    return 0 <= x < im.width and 0 <= y < im.height and im.getpixel((x, y))[3] > 200


def contornar(im, cor=CONTORNO):
    out = im.copy()
    for y in range(im.height):
        for x in range(im.width):
            if im.getpixel((x, y))[3] > 200:
                continue
            if any(cheio(im, x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out.putpixel((x, y), cor + (255,))
    return out


def sombra(im, cx, cy, rx, ry):
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            if 0 <= x < im.width and 0 <= y < im.height and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and im.getpixel((x, y))[3] == 0:
                px(im, x, y, SOMBRA)


def tufo(im, cx, cy, raio, r, tons=COPA):
    # um tufo redondo da copa do mapa: a luz de cima à esquerda em faixas, o brilho amarelado e a sombra funda embaixo
    for y in range(int(cy - raio) - 1, int(cy + raio) + 2):
        for x in range(int(cx - raio) - 1, int(cx + raio) + 2):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            d = math.hypot(dx, dy)
            if d > raio:
                continue
            luz = (-dx * 0.6 - dy * 0.8) / raio
            borda = d > raio - 1.3
            if borda and luz < 0.25:
                cor = tons[0]
            elif luz > 0.72:
                cor = tons[5]
            elif luz > 0.38:
                cor = tons[4]
            elif luz > -0.05:
                cor = tons[3]
            elif luz > -0.5:
                cor = tons[2]
            else:
                cor = tons[1]
            px(im, x, y, cor)
    for _ in range(int(raio * 0.6)):
        a = r.uniform(math.pi * 1.05, math.pi * 1.45)
        d = r.uniform(0.35, 0.7) * raio
        px(im, cx + math.cos(a) * d, cy + math.sin(a) * d, tons[6])


def copa(im, meio, cy, raio, r, n=8):
    tufos = [(meio, cy + raio * 0.1, raio)]
    for i in range(n):
        a = math.radians(-200 + i * (240 / max(1, n - 1)) + r.uniform(-8, 8))
        tufos.append((meio + math.cos(a) * raio * 0.72, cy + math.sin(a) * raio * 0.62, raio * r.uniform(0.5, 0.62)))
    tufos.append((meio - raio * 0.55, cy + raio * 0.5, raio * 0.55))
    tufos.append((meio + raio * 0.55, cy + raio * 0.5, raio * 0.55))
    tufos.append((meio, cy + raio * 0.62, raio * 0.55))
    tufos.sort(key=lambda t: t[1])
    for cx, y, rr in tufos:
        tufo(im, cx, y, rr, r)


def arvore(largura, altura, semente):
    r = random.Random(semente)
    im = nova(largura, altura)
    base = altura - 3
    meio = largura / 2
    sombra(im, meio, base - 1, largura * 0.38, max(3, largura // 14))
    # tronco curto (como no mapa: a copa cobre quase tudo)
    alto = int(altura * 0.22)
    for y in range(base - alto, base + 1):
        abrir = 1 if y > base - 2 else 0
        for x in range(int(meio - 3 - abrir), int(meio + 3 + abrir)):
            luz = (x - (meio - 3)) / 6
            px(im, x, y, TRONCO[2] if luz < 0.3 else (TRONCO[1] if luz < 0.75 else TRONCO[0]))
    raio = largura * 0.36
    cy = 2 + raio * 1.05
    copa(im, meio, cy, raio, r, n=7 + largura // 32)
    return contornar(im)


def mata():
    # a mata fechada: copas do mapa apertadas, dando a volta (o tile emenda dos quatro lados)
    im = nova(64, 64)
    for y in range(64):
        for x in range(64):
            px(im, x, y, COPA[0])
    r = random.Random(23)
    tufos = [(r.uniform(0, 64), r.uniform(0, 64), r.uniform(9, 12.5)) for _ in range(24)]
    tufos.sort(key=lambda t: t[1])
    for cx, cy, raio in tufos:
        for ox in (-64, 0, 64):
            for oy in (-64, 0, 64):
                if -raio - 2 < cx + ox < 64 + raio + 2 and -raio - 2 < cy + oy < 64 + raio + 2:
                    tufo(im, cx + ox, cy + oy, raio, random.Random(int(cx * 7 + cy)))
                    for a in range(0, 360, 3):
                        s = math.sin(math.radians(a))
                        if s > -0.1:
                            px(im, cx + ox + math.cos(math.radians(a)) * (raio + 0.5), cy + oy + s * (raio + 0.5), COPA[0])
    return im


def montanha(largura, altura, semente, picos=2):
    # a cadeia de montanhas do mapa: picos cinzentos, o lado esquerdo claro (luz) e o direito escuro, com as arestas
    # recortadas e um pé verde
    r = random.Random(semente)
    im = nova(largura, altura)
    base = altura - 4
    tops = []
    for i in range(picos):
        cx = largura * (0.32 + 0.4 * i / max(1, picos - 1)) + r.uniform(-4, 4) if picos > 1 else largura / 2
        alto = altura * (0.92 if i == 0 else r.uniform(0.66, 0.8))
        tops.append((cx, base - alto, largura * r.uniform(0.32, 0.4)))
    tops.sort(key=lambda t: -t[1])  # o mais baixo por último (na frente)
    for cx, ty, meia in tops:
        dentes = []
        v = 0
        for _ in range(int(altura) + 2):
            v = max(-4, min(4, v + r.uniform(-1.6, 1.6)))
            dentes.append(v)
        for y in range(int(ty), base + 1):
            f = (y - ty) / (base - ty)
            mx = meia * f + dentes[int(y - ty)] * f
            for x in range(int(cx - mx), int(cx + mx) + 1):
                rel = (x - cx) / max(1, mx)
                if rel < -0.15:
                    cor = PICO[4] if f < 0.25 or rel < -0.7 else PICO[3]
                elif rel < 0.12:
                    cor = PICO[3] if (x + y) % 7 else PICO[4]
                elif rel < 0.6:
                    cor = PICO[2]
                else:
                    cor = PICO[1]
                if f < 0.12:
                    cor = PICO[5] if rel < 0.1 else PICO[3]
                elif int(y + rel * 6) % 9 == 0 and rel > -0.9:
                    cor = PICO[max(0, PICO.index(cor) - 1)]
                px(im, x, y, cor)
        # a aresta do meio (a crista) e as fendas
        for y in range(int(ty), base):
            f = (y - ty) / (base - ty)
            px(im, cx + 1 + math.sin(y * 0.4) * 1.2 * f, y, PICO[1])
        for _ in range(4):
            fy = r.uniform(0.3, 0.8)
            y0 = ty + (base - ty) * fy
            x0 = cx + r.uniform(0.1, 0.5) * meia * fy
            for k in range(6):
                px(im, x0 + k * 0.5, y0 + k, PICO[1])
    # o pé verde (a mata encostando na montanha)
    for x in range(largura):
        h = 3 + int(2.5 * math.sin(x * 0.35 + semente) + r.uniform(0, 2))
        for y in range(base - h, base + 1):
            if im.getpixel((x, y))[3] > 0 or y > base - 2:
                px(im, x, y, VERDE_DO_PE[1] if y < base - h + 2 else VERDE_DO_PE[0])
    return contornar(im)


def chao_de_montanha():
    # o chão pedregoso entre os picos (64 x 64, emenda)
    im = nova(64, 64)
    r = random.Random(7)
    for y in range(64):
        for x in range(64):
            v = (math.sin(x * 0.21) + math.sin(y * 0.17 + x * 0.05)) * 0.5
            px(im, x, y, PICO[2] if v > 0.3 else (PICO[1] if v < -0.4 else (96, 100, 118)))
    for _ in range(40):
        x, y = r.randrange(64), r.randrange(64)
        px(im, x, y, PICO[3])
        px(im, (x + 1) % 64, y, PICO[4])
    return im


def ilha(largura, altura, semente, arvores=2):
    # ilhota no mar: penhasco marrom em faixas, grama por cima, árvores pequenas e a espuma na linha d'água
    r = random.Random(semente)
    im = nova(largura, altura)
    topo_ry = altura * 0.2
    cy = altura * 0.48
    rx = largura * 0.44
    queda = int(altura * 0.26)
    for x in range(largura):
        dx = (x - largura / 2) / rx
        if abs(dx) > 1:
            continue
        meia = topo_ry * math.sqrt(1 - dx * dx)
        fundo = cy + meia + queda + int(2 * math.sin(x * 0.7 + semente))
        for y in range(int(cy + meia), int(fundo)):
            faixa = (y + (x // 6) % 2 * 3) // 4 % 3
            cor = PENHASCO[1 + faixa] if dx < 0.2 else PENHASCO[faixa]
            px(im, x, y, cor)
        px(im, x, fundo, ESPUMA)
        px(im, x, fundo + 1, (170, 226, 246))
        for y in range(int(cy - meia), int(cy + meia) + 1):
            luz = -(x - largura / 2) / rx - (y - cy) / topo_ry
            px(im, x, y, (110, 196, 64) if luz > 0.6 else ((70, 160, 50) if luz > -0.6 else (46, 124, 42)))
    im = contornar(im)
    for i in range(arvores):
        l = int(largura * r.uniform(0.32, 0.42))
        a = int(l * 1.12)
        arv = arvore(l, a, semente * 10 + i)
        ax = int(largura / 2 + (i - (arvores - 1) / 2) * largura * 0.26 - l / 2)
        ay = int(cy - a + topo_ry * 0.5 + r.uniform(-2, 2))
        im.alpha_composite(arv, (max(0, ax), max(0, ay)))
    return im


pecas = {
    'arvore-1': arvore(48, 52, 101),
    'arvore-2': arvore(64, 66, 102),
    'arvore-3': arvore(64, 68, 103),
    'arvore-4': arvore(72, 76, 104),
    'arvore-5': arvore(96, 100, 105),
    'mata': mata(),
    'montanha-1': montanha(128, 120, 201, 2),
    'montanha-2': montanha(112, 104, 202, 2),
    'montanha-3': montanha(96, 112, 203, 1),
    'chao-de-montanha': chao_de_montanha(),
}
os.makedirs(JOGO, exist_ok=True)
for nome, im in pecas.items():
    im.save(os.path.join(JOGO, f'{nome}.png'))
print('peças:', len(pecas))
if PREVIA:
    W = sum(im.width for im in pecas.values()) + 8 * len(pecas)
    H = max(im.height for im in pecas.values())
    folha = Image.new('RGBA', (W, H), (40, 120, 190, 255))
    x = 0
    for im in pecas.values():
        folha.alpha_composite(im, (x, H - im.height))
        x += im.width + 8
    folha.resize((W * 3, H * 3), Image.NEAREST).save(PREVIA)
