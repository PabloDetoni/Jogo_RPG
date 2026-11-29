# Parte 18 (28/11/2026): os mobs, os animais e os NPCs no estilo dos personagens do Pablo (contorno escuro, 2 a 3 tons
# por cor, cores vivas), com as animações de andar, aviso e ataque. Desenhados pixel a pixel por código (sem gerador de
# imagem e sem PixelLab), olhando para a direita (o jogo espelha para a esquerda).
# Quadrúpedes (lobo, Lobo Alfa, javali, cervo, coelho), aranhas (aranha, Aranha-Mãe) e humanoides cabeçudinhos com as
# mãos e os pés soltos, como os heróis do Pablo (goblins, orc, Ogro e os NPCs do Reino).
# Uso: python bichos.py <pasta da amostra> [<pasta da arte do jogo>]
#   salva as faixas (quadros lado a lado) e a prévia 6x de cada uma na amostra; com a pasta do jogo, as faixas com os
#   nomes que ele procura (dados/arte.js): <tipo>-<animação>-direita.png e npc-<id>.png.
import math
import os
import random
import sys

from PIL import Image

SAIDA = sys.argv[1]
JOGO = sys.argv[2] if len(sys.argv) > 2 else None
os.makedirs(SAIDA, exist_ok=True)
CONTORNO = (32, 32, 40)
OLHO = (24, 22, 30)


def nova(l, a):
    return Image.new('RGBA', (l, a), (0, 0, 0, 0))


def px(im, x, y, cor):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), cor + (255,) if len(cor) == 3 else cor)


def contornar(im):
    l, a = im.size
    m = [[im.getpixel((x, y))[3] > 200 for x in range(l)] for y in range(a)]
    for y in range(a):
        for x in range(l):
            if not m[y][x] and any(0 <= x + dx < l and 0 <= y + dy < a and m[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                im.putpixel((x, y), CONTORNO + (255,))
    return im


def elipse(im, cx, cy, rx, ry, tons, luz=(-0.55, -0.85)):
    # elipse com luz de cima à esquerda, em faixas (3 tons: escuro, meio, claro)
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            dx, dy = (x + 0.5 - cx) / max(rx, 0.5), (y + 0.5 - cy) / max(ry, 0.5)
            if dx * dx + dy * dy <= 1:
                l = dx * luz[0] + dy * luz[1]
                px(im, x, y, tons[2] if l > 0.35 else (tons[1] if l > -0.35 else tons[0]))


def ret(im, x0, y0, l, a, cor):
    for y in range(int(y0), int(y0 + a)):
        for x in range(int(x0), int(x0 + l)):
            px(im, x, y, cor)


def linha(im, x0, y0, x1, y1, cor, esp=1):
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for i in range(n + 1):
        t = i / max(1, n)
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        for e in range(esp):
            px(im, x, y + e, cor)


def sombra(im, cx, cy, rx, ry):
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 and 0 <= x < im.width and 0 <= y < im.height and im.getpixel((x, y))[3] == 0:
                im.putpixel((x, y), (14, 30, 22, 80))


def faixa(quadros):
    l = quadros[0].width
    f = nova(l * len(quadros), quadros[0].height)
    for i, q in enumerate(quadros):
        f.paste(q, (i * l, 0))
    return f


# ---------- Quadrúpedes ----------
def quadrupede(S, p, pose):
    """pose: {'passo': 0..3, 'agacha': 0/1, 'bote': 0..3, 'boca': bool}"""
    im = nova(S, S)
    k = S / 32
    chao = S - 3 * k
    passo = pose.get('passo', 0)
    agacha = pose.get('agacha', 0)
    bote = pose.get('bote', 0)
    avanco = [0, 2, 4, 1][bote] * k
    sobe = (-1 if passo in (1, 3) else 0) + agacha
    cx = S * 0.45 + avanco
    cy = chao - p['altura_pernas'] * k - p['ry'] * k + sobe
    # pernas (de trás para a frente): 4, alternando
    fases = [(0, 1), (1, 0), (0, -1), (-1, 0)][passo]
    for i, (px_, lado) in enumerate([(-0.55, 0), (0.55, 0), (-0.4, 1), (0.65, 1)]):
        x = cx + px_ * p['rx'] * k
        balanca = (fases[0] if i % 2 == 0 else -fases[0]) * 1.5 * k
        if bote and i in (1, 3):
            balanca += 2 * k
        cor = p['pernas'][0] if lado == 0 else p['pernas'][1]
        topo = cy + p['ry'] * k * 0.4
        base = chao - (1 if (fases[1] if i % 2 == 0 else -fases[1]) > 0 else 0)
        ret(im, x - p['grossura'] * k / 2 + balanca * 0.5, topo, p['grossura'] * k, base - topo, cor)
        ret(im, x - p['grossura'] * k / 2 + balanca, base - 1.5 * k, p['grossura'] * k + 1, 1.5 * k, p['patas'])
    # cauda
    if p.get('cauda') == 'lobo':
        for t in range(int(7 * k)):
            px(im, cx - p['rx'] * k - t, cy - 2 * k - t * 0.5 + math.sin(t * 0.6 + passo) * 0.6, p['cor'][1])
            px(im, cx - p['rx'] * k - t, cy - 1 * k - t * 0.5 + math.sin(t * 0.6 + passo) * 0.6, p['cor'][0])
    elif p.get('cauda') == 'pompom':
        elipse(im, cx - p['rx'] * k - 0.5, cy - 1 * k, 1.8 * k, 1.8 * k, [(220, 220, 214), (242, 242, 236), (255, 255, 250)])
    elif p.get('cauda') == 'curta':
        linha(im, cx - p['rx'] * k, cy - 1 * k, cx - p['rx'] * k - 3 * k, cy - 3 * k, p['cor'][0])
    # corpo
    elipse(im, cx, cy, p['rx'] * k, p['ry'] * k, p['cor'])
    if p.get('barriga'):
        elipse(im, cx + 1 * k, cy + p['ry'] * k * 0.45, p['rx'] * k * 0.6, p['ry'] * k * 0.35, p['barriga'])
    if p.get('juba'):
        elipse(im, cx + p['rx'] * k * 0.55, cy - p['ry'] * k * 0.3, p['rx'] * k * 0.45, p['ry'] * k * 0.9, p['juba'])
    if p.get('pintas'):
        r = random.Random(3)
        for _ in range(4):
            elipse(im, cx + r.uniform(-0.6, 0.4) * p['rx'] * k, cy + r.uniform(-0.5, 0.1) * p['ry'] * k, 1.1 * k, 0.9 * k, [p['pintas']] * 3)
    # cabeça
    hx = cx + p['rx'] * k * 0.95 + p['cabeca_frente'] * k
    hy = cy - p['ry'] * k * 0.55 + p.get('cabeca_alto', 0) * k + agacha * 1.5 * k
    if p.get('chifres'):
        for lado in (-1, 1):
            base_x = hx - 1 * k + lado * 1.2 * k
            linha(im, base_x, hy - p['rcab'] * k, base_x - 1 * k, hy - p['rcab'] * k - 6 * k, p['chifres'])
            linha(im, base_x - 1 * k, hy - p['rcab'] * k - 4 * k, base_x - 3.5 * k, hy - p['rcab'] * k - 6.5 * k, p['chifres'])
            linha(im, base_x - 0.5 * k, hy - p['rcab'] * k - 3 * k, base_x + 2 * k, hy - p['rcab'] * k - 6 * k, p['chifres'])
    for orelha in p.get('orelhas', []):
        ox, oy, ol, oa = orelha
        for t in range(int(oa * k)):
            larg = ol * k * (1 - t / (oa * k))
            ret(im, hx + ox * k - larg / 2, hy - p['rcab'] * k - t + oy * k, max(1, larg), 1, p['cor'][1])
    elipse(im, hx, hy, p['rcab'] * k, p['rcab'] * k * 0.9, p['cor'])
    # focinho
    fx = hx + p['rcab'] * k * 0.7
    fy = hy + p['rcab'] * k * 0.25
    elipse(im, fx + p['focinho'] * k * 0.4, fy, p['focinho'] * k * 0.6 + 1, p['rcab'] * k * 0.45, p.get('cor_focinho', p['cor']))
    px(im, fx + p['focinho'] * k * 0.95, fy - 0.5 * k, OLHO)  # nariz
    if pose.get('boca'):
        ret(im, fx - 0.5 * k, fy + p['rcab'] * k * 0.3, p['focinho'] * k + 1, 1.5 * k, (120, 30, 40))
        px(im, fx + p['focinho'] * k * 0.5, fy + p['rcab'] * k * 0.3, (250, 250, 240))
    if p.get('presas'):
        linha(im, fx + 0.5 * k, fy + 0.5 * k, fx + 2 * k, fy - 1.5 * k, (250, 246, 228))
    # olho
    ox, oy = hx + p['rcab'] * k * 0.2, hy - p['rcab'] * k * 0.2
    px(im, ox, oy, OLHO)
    px(im, ox, oy + 1, OLHO)
    if p.get('olho_bravo'):
        px(im, ox, oy, p['olho_bravo'])
    if p.get('cicatriz'):
        linha(im, ox - 1, oy - 2, ox + 1, oy + 2, p['cicatriz'])
    contornar(im)
    sombra(im, cx + 1, chao + 0.5 * k, p['rx'] * k * 1.05, 1.6 * k)
    return im


BICHOS = {
    'lobo': dict(S=32, rx=8, ry=4.5, altura_pernas=5, grossura=2, rcab=4, cabeca_frente=1, focinho=3.5,
                 cor=[(92, 98, 116), (138, 146, 164), (186, 194, 210)], barriga=[(176, 180, 194), (204, 208, 220), (228, 232, 240)],
                 pernas=[(92, 98, 116), (120, 128, 146)], patas=(70, 74, 90), orelhas=[(-1.5, 1, 2.5, 3.5), (1, 1, 2.5, 3.5)], cauda='lobo', olho_bravo=(240, 200, 60)),
    'loboAlfa': dict(S=40, rx=10.5, ry=5.8, altura_pernas=6, grossura=2.6, rcab=5, cabeca_frente=1, focinho=4.2,
                     cor=[(46, 48, 62), (72, 76, 94), (104, 110, 132)], juba=[(36, 38, 50), (58, 62, 78), (86, 90, 110)], barriga=[(96, 100, 118), (122, 126, 146), (150, 156, 176)],
                     pernas=[(46, 48, 62), (64, 68, 84)], patas=(34, 36, 46), orelhas=[(-1.8, 1, 3, 4.5), (1.2, 1, 3, 4.5)], cauda='lobo', olho_bravo=(236, 60, 60), cicatriz=(214, 90, 96)),
    'javali': dict(S=36, rx=10, ry=6.2, altura_pernas=4, grossura=2.4, rcab=5, cabeca_frente=-0.5, focinho=3.4,
                   cor=[(96, 54, 34), (140, 84, 52), (178, 118, 76)], juba=[(66, 36, 24), (96, 56, 36), (126, 76, 48)], pernas=[(80, 44, 28), (110, 66, 42)], patas=(46, 28, 20),
                   orelhas=[(-1, 1.5, 2.5, 3)], cauda='curta', presas=True, cor_focinho=[(170, 100, 84), (206, 136, 116), (230, 168, 148)], olho_bravo=(240, 150, 50)),
    'cervo': dict(S=40, rx=8.5, ry=5, altura_pernas=9, grossura=1.8, rcab=3.6, cabeca_frente=1.5, focinho=3, cabeca_alto=-4,
                  cor=[(158, 98, 52), (200, 136, 80), (230, 176, 116)], barriga=[(222, 196, 160), (240, 222, 192), (252, 240, 220)], pernas=[(150, 92, 50), (182, 120, 70)], patas=(70, 46, 30),
                  orelhas=[(-1, 1, 2.2, 3)], cauda='pompom', chifres=(116, 76, 46), pintas=(246, 230, 206)),
    'coelho': dict(S=20, rx=6, ry=4.2, altura_pernas=1.6, grossura=2.2, rcab=3.6, cabeca_frente=-0.5, focinho=1.4, cabeca_alto=-1,
                   cor=[(186, 176, 166), (222, 214, 204), (246, 242, 236)], pernas=[(176, 166, 156), (206, 198, 188)], patas=(160, 150, 142),
                   orelhas=[(-1, 1, 2, 6.5), (0.8, 1, 2, 6)], cauda='pompom', cor_focinho=[(230, 210, 204), (246, 228, 224), (255, 240, 238)]),
}


def animacoes_de_quadrupede(nome):
    p = BICHOS[nome]
    S = p['S']
    andar = [quadrupede(S, p, {'passo': i}) for i in range(4)]
    parado = [quadrupede(S, p, {'passo': 0}), quadrupede(S, p, {'passo': 0, 'agacha': 1})]
    aviso = [quadrupede(S, p, {'agacha': 1, 'boca': True}), quadrupede(S, p, {'agacha': 1, 'boca': False})]
    ataque = [quadrupede(S, p, {'bote': b, 'boca': b in (1, 2)}) for b in (1, 2, 3)]
    return {'parado': parado, 'andando': andar, 'aviso': aviso, 'atacando': ataque}


# ---------- Aranhas ----------
def aranha(S, p, pose):
    im = nova(S, S)
    k = S / 28
    chao = S - 3 * k
    passo = pose.get('passo', 0)
    bote = pose.get('bote', 0)
    agacha = pose.get('agacha', 0)
    avanco = [0, 2, 3, 1][bote] * k
    cx, cy = S * 0.46 + avanco, chao - 7 * k + agacha
    # 8 pernas (4 de cada lado vistas de lado: as de trás mais escuras), dobradas em dois segmentos
    for i in range(4):
        for tras in (True, False):
            ang = math.radians(-150 + i * 40) if not tras else math.radians(-140 + i * 40)
            mexe = math.sin(passo * math.pi / 2 + i * 1.3 + (0 if tras else 1.5)) * 1.2 * k
            joelho = (cx + math.cos(ang) * 6 * k * 1.25 + (1 if not tras else -1) * 0, cy - 4 * k + mexe * 0.4)
            pe = (cx + math.cos(ang) * 10 * k * 1.15 + mexe, chao - (1 if mexe > 0.6 else 0))
            cor = p['pernas'][0] if tras else p['pernas'][1]
            linha(im, cx + math.cos(ang) * 2 * k, cy - 1 * k, joelho[0], joelho[1], cor, max(1, int(k)))
            linha(im, joelho[0], joelho[1], pe[0], pe[1], cor, max(1, int(k)))
    # abdome atrás e o corpo da frente
    elipse(im, cx - 5 * k, cy - 2 * k, 6 * k, 5 * k, p['cor'])
    if p.get('marca'):
        elipse(im, cx - 5.5 * k, cy - 3 * k, 1.6 * k, 2.4 * k, [p['marca']] * 3)
    elipse(im, cx + 2.5 * k, cy - 0.5 * k, 3.6 * k, 3 * k, p['cor'])
    # olhos (vários, vermelhos) e as presas
    for dx, dy in ((4.2, -2), (5.2, -1.2), (3.4, -1.4)):
        px(im, cx + dx * k, cy + dy * k, p['olhos'])
    linha(im, cx + 5 * k, cy + 1 * k, cx + 6 * k + (1 if pose.get('boca') else 0), cy + 2.5 * k, (236, 226, 206))
    contornar(im)
    sombra(im, cx, chao + 0.5 * k, 9 * k, 1.6 * k)
    return im


ARANHAS = {
    'aranha': dict(S=28, cor=[(58, 34, 64), (92, 54, 102), (132, 84, 144)], pernas=[(40, 24, 46), (70, 42, 80)], olhos=(240, 60, 70)),
    'aranhaMae': dict(S=44, cor=[(46, 20, 40), (82, 36, 72), (124, 62, 110)], pernas=[(32, 14, 30), (62, 28, 56)], olhos=(255, 90, 60), marca=(226, 52, 60)),
}


def animacoes_de_aranha(nome):
    p = ARANHAS[nome]
    S = p['S']
    return {
        'parado': [aranha(S, p, {'passo': 0}), aranha(S, p, {'passo': 0, 'agacha': 1})],
        'andando': [aranha(S, p, {'passo': i}) for i in range(4)],
        'aviso': [aranha(S, p, {'agacha': 1, 'boca': True}), aranha(S, p, {'agacha': 0})],
        'atacando': [aranha(S, p, {'bote': b, 'boca': True}) for b in (1, 2, 3)],
    }


# ---------- Humanoides cabeçudinhos (como os heróis do Pablo: mãos e pés soltos, flutuando) ----------
def humanoide(S, p, pose):
    im = nova(S, S)
    k = S / 32
    passo = pose.get('passo', 0)
    golpe = pose.get('golpe', 0)  # 0 nada, 1 levanta, 2 bate, 3 volta
    sobe = -1 if passo in (1, 3) else 0
    cx = S / 2
    pe_y = S - 4 * k
    # pés soltos
    for lado, fase in ((-1, 0), (1, 2)):
        ergue = -1 if passo == fase + 1 else 0
        elipse(im, cx + lado * 3.6 * k, pe_y + ergue, 2.6 * k, 1.6 * k, p['pes'])
    # corpo pequeno
    elipse(im, cx, pe_y - 6 * k + sobe, 5 * k * p.get('largo', 1), 4.2 * k, p['roupa'])
    if p.get('barriga'):
        elipse(im, cx + 0.5 * k, pe_y - 5.5 * k + sobe, 3.6 * k * p.get('largo', 1), 3 * k, p['barriga'])
    if p.get('avental'):
        ret(im, cx - 3 * k, pe_y - 8 * k + sobe, 6 * k, 6 * k, p['avental'])
    # cabeça grande
    hy = pe_y - 15 * k + sobe
    elipse(im, cx + 0.5 * k, hy, 7.5 * k * p.get('cabeca_larga', 1), 7 * k, p['pele'])
    if p.get('orelhas'):
        for lado in (-1, 1):
            for t in range(int(4 * k)):
                px(im, cx + lado * (7.5 * k + t), hy - 1 * k - t * 0.6, p['pele'][1])
                px(im, cx + lado * (7.5 * k + t), hy - t * 0.6, p['pele'][0])
    # rosto (olhando para a direita)
    olho_x = cx + 3 * k
    for dx in (0, 3 * k):
        ret(im, olho_x + dx - 0.5, hy - 1 * k, max(1, int(k)), max(2, int(2 * k)), OLHO)
    if p.get('olhos'):
        for dx in (0, 3 * k):
            px(im, olho_x + dx, hy - 1 * k, p['olhos'])
    if p.get('presas'):
        px(im, cx + 3 * k, hy + 3.5 * k, (250, 246, 228))
        px(im, cx + 6 * k, hy + 3.5 * k, (250, 246, 228))
    if p.get('bigode'):
        ret(im, cx + 2 * k, hy + 2 * k, 6 * k, 1.3 * k, p['bigode'])
    if p.get('barba'):
        elipse(im, cx + 3 * k, hy + 4.5 * k, 4.5 * k, 2.6 * k, p['barba'])
    # chapéu
    chapeu = p.get('chapeu')
    if chapeu == 'capacete':
        elipse(im, cx + 0.5 * k, hy - 3.5 * k, 7.8 * k, 4.6 * k, [(96, 92, 86), (138, 132, 122), (186, 180, 168)])
        ret(im, cx - 7 * k, hy - 1.5 * k, 15 * k, 1.5 * k, (110, 104, 96))
    elif chapeu == 'capuz':
        elipse(im, cx - 0.5 * k, hy - 2 * k, 8.2 * k, 6.5 * k, p['capuz'])
        elipse(im, cx + 2.5 * k, hy + 0.5 * k, 5 * k, 4.6 * k, p['pele'])
    elif chapeu == 'cocar':
        for i, cor in enumerate([(216, 72, 62), (255, 213, 74), (63, 167, 160), (216, 72, 62)]):
            linha(im, cx - 3 * k + i * 2 * k, hy - 6 * k, cx - 4 * k + i * 2.5 * k, hy - 12 * k, cor, max(1, int(k)))
        ret(im, cx - 6 * k, hy - 6 * k, 13 * k, 1.6 * k, (232, 220, 192))
    elif chapeu == 'aba':
        ret(im, cx - 9 * k, hy - 5 * k, 19 * k, 1.8 * k, p['chapeu_cor'][0])
        elipse(im, cx + 0.5 * k, hy - 7 * k, 5.5 * k, 3.4 * k, p['chapeu_cor'])
        ret(im, cx - 5 * k, hy - 6 * k, 11 * k, 1.2 * k, (217, 164, 65))
    elif chapeu == 'pena':
        elipse(im, cx + 0.5 * k, hy - 6 * k, 7 * k, 3.6 * k, p['chapeu_cor'])
        linha(im, cx - 4 * k, hy - 7 * k, cx - 8 * k, hy - 13 * k, (216, 72, 62), max(1, int(k)))
    elif chapeu == 'chifres':
        for lado in (-1, 1):
            linha(im, cx + lado * 5 * k, hy - 5 * k, cx + lado * 7 * k, hy - 9 * k, (236, 226, 200), max(1, int(k)))
    # mãos soltas e a arma na mão da frente (a direita)
    ang = {0: -0.4, 1: -1.6, 2: 0.9, 3: 0.2}[golpe]
    mao_x, mao_y = cx + 7 * k + (1 if golpe == 2 else 0) * k, pe_y - 6 * k + sobe + (-2 * k if golpe == 1 else 0)
    elipse(im, cx - 7 * k, pe_y - 6 * k + sobe - (1 if passo == 1 else 0), 2 * k, 1.8 * k, p['pele'])
    arma = p.get('arma')
    if arma == 'lanca':
        dx, dy = math.cos(ang - 0.6) * 13 * k, math.sin(ang - 0.6) * 13 * k
        if golpe == 2:
            dx, dy = 14 * k, -1 * k
        linha(im, mao_x - dx * 0.4, mao_y - dy * 0.4, mao_x + dx, mao_y + dy, (138, 90, 43), max(1, int(k)))
        elipse(im, mao_x + dx, mao_y + dy, 1.6 * k, 1.6 * k, [(150, 156, 170), (195, 203, 214), (232, 236, 242)])
    elif arma in ('clava', 'machado', 'martelo'):
        # parada, a arma pesada vai inclinada para a frente (fora da cabeça grande); no golpe, levanta e desce
        pesada = {0: 0.6, 1: -0.4, 2: 1.6, 3: 1.0}[golpe]
        dx, dy = math.cos(pesada - 1.2) * 10 * k, math.sin(pesada - 1.2) * 10 * k
        linha(im, mao_x, mao_y, mao_x + dx, mao_y + dy, (118, 76, 40), max(1, int(1.5 * k)))
        if arma == 'clava':
            elipse(im, mao_x + dx, mao_y + dy, 3 * k, 3 * k, [(96, 60, 34), (138, 90, 52), (170, 120, 72)])
        elif arma == 'machado':
            elipse(im, mao_x + dx + 1.5 * k, mao_y + dy, 2.5 * k, 3.4 * k, [(130, 136, 150), (180, 188, 200), (226, 230, 238)])
        else:
            ret(im, mao_x + dx - 2.5 * k, mao_y + dy - 2 * k, 5 * k, 4 * k, (120, 124, 136))
            ret(im, mao_x + dx - 2.5 * k, mao_y + dy - 2 * k, 5 * k, 1.2 * k, (176, 182, 196))
    elif arma == 'arco':
        for t in range(-6, 7):
            px(im, mao_x + 2 * k - abs(t) * 0.25 * k + (1 if golpe == 2 else 0), mao_y + t * k, (138, 90, 43))
        linha(im, mao_x - (2 if golpe == 1 else 0) * k, mao_y - 6 * k, mao_x - (2 if golpe == 1 else 0) * k, mao_y + 6 * k, (239, 230, 210))
    elif arma == 'cajado':
        linha(im, mao_x, mao_y + 6 * k, mao_x + (2 if golpe == 2 else 0) * k, mao_y - 9 * k, (138, 90, 43), max(1, int(k)))
        elipse(im, mao_x + (2 if golpe == 2 else 0) * k, mao_y - 10 * k, 2 * k, 2 * k, [(90, 190, 100), (155, 227, 122), (220, 255, 200)])
    elif arma == 'saco':
        elipse(im, mao_x + 1 * k, mao_y + 2 * k, 3 * k, 3.4 * k, [(150, 110, 60), (196, 150, 90), (226, 188, 128)])
    elif arma == 'chicote':
        # Parte 25: o chicote do cocheiro (o cabo e a corda caindo em curva)
        linha(im, mao_x, mao_y, mao_x + 3 * k, mao_y - 7 * k, (110, 70, 38), max(1, int(k)))
        for t in range(9):
            px(im, mao_x + 3 * k + t * 0.8 * k, mao_y - 7 * k + (t * t) * 0.12 * k, (70, 44, 26))
    elif arma == 'livro':
        ret(im, mao_x - 1 * k, mao_y - 2 * k, 5 * k, 6 * k, (120, 40, 60))
        ret(im, mao_x, mao_y - 1.5 * k, 3.5 * k, 5 * k, (236, 226, 200))
    elipse(im, mao_x, mao_y, 2 * k, 1.8 * k, p['pele'])
    contornar(im)
    sombra(im, cx, S - 2.5 * k, 8 * k * p.get('largo', 1), 1.6 * k)
    return im


GOBLIN = [(70, 110, 40), (111, 154, 58), (156, 196, 90)]
HUMANOS = {
    'goblinLanceiro': dict(S=32, pele=GOBLIN, roupa=[(96, 64, 40), (134, 92, 56), (170, 124, 76)], pes=[(70, 48, 32), (98, 70, 46), (120, 90, 60)], orelhas=True, chapeu='capacete', arma='lanca', olhos=(250, 220, 80)),
    'goblinArqueiro': dict(S=32, pele=[(86, 122, 50), (127, 166, 74), (170, 206, 106)], roupa=[(70, 92, 56), (98, 126, 76), (130, 160, 100)], pes=[(70, 48, 32), (98, 70, 46), (120, 90, 60)], orelhas=True, chapeu='capuz', capuz=[(54, 76, 42), (78, 104, 58), (104, 134, 76)], arma='arco', olhos=(250, 220, 80)),
    'goblinXama': dict(S=32, pele=[(60, 104, 76), (92, 138, 106), (130, 176, 140)], roupa=[(100, 46, 80), (140, 70, 112), (176, 104, 146)], pes=[(70, 48, 32), (98, 70, 46), (120, 90, 60)], orelhas=True, chapeu='cocar', arma='cajado', olhos=(120, 255, 160)),
    'orc': dict(S=44, pele=[(62, 82, 46), (85, 112, 63), (116, 146, 86)], roupa=[(80, 56, 40), (112, 80, 56), (140, 106, 76)], pes=[(54, 40, 30), (78, 58, 42), (100, 78, 58)], presas=True, chapeu='capacete', arma='machado', olhos=(255, 80, 60), largo=1.25, cabeca_larga=1.1),
    'ogro': dict(S=80, pele=[(110, 80, 44), (150, 112, 64), (190, 150, 96)], roupa=[(90, 60, 34), (124, 86, 50), (156, 116, 72)], barriga=[(170, 128, 80), (200, 160, 108), (224, 190, 140)], pes=[(80, 56, 34), (110, 80, 50), (136, 104, 70)], presas=True, chapeu='chifres', arma='clava', olhos=(255, 200, 60), largo=1.35, cabeca_larga=1.1),
}
NPCS = {
    'comerciante': dict(S=32, pele=[(196, 136, 96), (226, 170, 128), (246, 204, 166)], roupa=[(130, 40, 46), (170, 62, 64), (210, 96, 90)], pes=[(70, 44, 30), (100, 66, 44), (126, 88, 60)], chapeu='aba', chapeu_cor=[(80, 46, 26), (107, 63, 34), (140, 90, 52)], bigode=(59, 38, 24), arma='saco'),
    'ferreiro': dict(S=32, pele=[(176, 112, 76), (210, 146, 104), (236, 180, 140)], roupa=[(70, 76, 92), (100, 108, 126), (136, 146, 166)], avental=(90, 58, 36), pes=[(54, 40, 30), (78, 58, 42), (100, 78, 58)], barba=[(150, 70, 30), (190, 100, 46), (220, 140, 70)], arma='martelo', largo=1.15),
    # Parte 25: o cocheiro da Caravana (chapéu de aba, casaco verde, lenço vermelho e o chicote)
    'cocheiro': dict(S=32, pele=[(186, 128, 88), (222, 166, 122), (244, 202, 162)], roupa=[(46, 92, 52), (66, 124, 66), (98, 160, 88)], pes=[(60, 40, 28), (88, 60, 40), (116, 84, 58)], chapeu='aba', chapeu_cor=[(96, 66, 36), (128, 92, 52), (164, 124, 74)], bigode=(90, 60, 36), arma='chicote'),
    'mestre': dict(S=32, pele=[(206, 150, 110), (234, 184, 144), (250, 214, 182)], roupa=[(34, 46, 100), (43, 58, 107), (74, 92, 150)], pes=[(40, 36, 60), (60, 54, 86), (84, 78, 116)], chapeu='pena', chapeu_cor=[(30, 40, 84), (43, 58, 107), (70, 88, 146)], arma='livro'),
}


def animacoes_de_humanoide(p):
    S = p['S']
    return {
        'parado': [humanoide(S, p, {'passo': 0}), humanoide(S, p, {'passo': 1})],
        'andando': [humanoide(S, p, {'passo': i}) for i in range(4)],
        'aviso': [humanoide(S, p, {'golpe': 1}), humanoide(S, p, {'golpe': 1, 'passo': 1})],
        'atacando': [humanoide(S, p, {'golpe': g}) for g in (1, 2, 3)],
    }


# ---------- Monta tudo ----------
todos = {}
for nome in BICHOS:
    todos[nome] = animacoes_de_quadrupede(nome)
for nome in ARANHAS:
    todos[nome] = animacoes_de_aranha(nome)
for nome, p in HUMANOS.items():
    todos[nome] = animacoes_de_humanoide(p)
npcs = {nome: animacoes_de_humanoide(p) for nome, p in NPCS.items()}

folha_geral = []
for nome, anims in {**todos, **{f'npc-{n}': a for n, a in npcs.items()}}.items():
    for animacao, quadros in anims.items():
        f = faixa(quadros)
        f.save(os.path.join(SAIDA, f'{nome}-{animacao}.png'))
    linha_ = faixa(anims['andando'] + anims['atacando'])
    folha_geral.append((nome, linha_))
# a folha de todos (prévia 4x), para a página do grupo
alt = sum(l.height * 4 + 8 for _, l in folha_geral)
larg = max(l.width * 4 for _, l in folha_geral)
geral = Image.new('RGBA', (larg + 16, alt + 8), (236, 240, 226, 255))
y = 8
for nome, l in folha_geral:
    geral.alpha_composite(l.resize((l.width * 4, l.height * 4), Image.NEAREST), (8, y))
    y += l.height * 4 + 8
geral.save(os.path.join(SAIDA, 'todos-os-bichos_previa-4x.png'))
print('bichos:', len(todos), 'npcs:', len(npcs))

if JOGO:
    os.makedirs(JOGO, exist_ok=True)
    for nome, anims in todos.items():
        for animacao, quadros in anims.items():
            faixa(quadros).save(os.path.join(JOGO, f'{nome}-{animacao}-direita.png'))
    for nome, anims in npcs.items():
        anims['parado'][0].save(os.path.join(JOGO, f'npc-{nome}.png'))
        faixa(anims['parado']).save(os.path.join(JOGO, f'npc-{nome}-parado.png'))
    print('no jogo:', len(todos) * 4 + len(npcs) * 2)
