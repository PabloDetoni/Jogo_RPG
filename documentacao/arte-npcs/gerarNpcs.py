# Gera os NPCs do Reino em cima da BASE HUMANOIDE do Pablo (Parte 36 e o adendo de 30/11, Fase Extra).
#
# A base é documentacao/bases-do-atelie/base-humanoide.png (a do Pablo, convertida com o npm run converter:arte): a
# cabeça grande quadrada com os cantos cortados, o corpo pequeno e largo embaixo, as duas mãos e os dois pés ovais
# flutuando, nenhuma parte encostando na outra. Todo NPC VESTE a base: a silhueta não muda, as mãos e os pés aparecem
# sempre, e cada tom de cinza da base vira o tom correspondente da cor da roupa (o sombreado continua o do Pablo).
# O rosto é liso, sem olhos e sem boca, com UM detalhe só (a barba, o bigode, o capuz com sombra). O chapéu é roupa.
#
# Uso (na raiz do repositório): python documentacao/arte-npcs/gerarNpcs.py   (SEM_JOGO=1: não copia para o jogo)
# Gera, para cada NPC, em documentacao/arte-npcs/: npc-<id>.png (32 × 32), _previa-8x.png, .atelie.json (abre no
# Ateliê) e npc-<id>-parado.png (os 2 quadros); e copia o .png e o -parado.png para programacao/src/assets/arte/bichos/.
# PROVISÓRIO: a aparência é decisão do Pablo; ele pode editar o .atelie.json no Ateliê e trocar o PNG.
import base64
import json
import os
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SAIDA = os.path.join(RAIZ, 'documentacao', 'arte-npcs')
JOGO = os.path.join(RAIZ, 'programacao', 'src', 'assets', 'arte', 'bichos')
BASE = os.path.join(RAIZ, 'documentacao', 'bases-do-atelie', 'base-humanoide.png')

CONTORNO = (32, 32, 40, 255)
VAZIO = (0, 0, 0, 0)


def hexa(cor):
    cor = cor.lstrip('#')
    return tuple(int(cor[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def tons(cor):
    """Os 4 tons de uma cor, como os 4 cinzas da base: o brilho, o claro, o base e o escuro (a luz vem de cima e da
    esquerda)."""
    r, g, b, _ = hexa(cor)
    misturar = lambda alvo, t: tuple(int(c + (alvo - c) * t) for c in (r, g, b)) + (255,)
    return {'brilho': misturar(255, 0.45), 'claro': misturar(255, 0.2), 'base': (r, g, b, 255), 'escuro': misturar(0, 0.32)}


# ---------- A base e as partes ----------
base = Image.open(BASE).convert('RGBA')


def tom_da_base(cor):
    """Que tom da base é o pixel: o contorno (quase preto) ou um dos 4 cinzas, pelo brilho."""
    if cor[3] < 128:
        return None
    luz = cor[0] * 0.3 + cor[1] * 0.59 + cor[2] * 0.11
    if luz < 70:
        return 'contorno'
    if luz >= 180:
        return 'brilho'
    if luz >= 145:
        return 'claro'
    if luz >= 105:
        return 'base'
    return 'escuro'


def parte(x, y):
    """De que parte é o pixel (o mesmo recorte de dados/herois.js: as mãos em y 22 a 25, os pés de 28 para baixo)."""
    if base.getpixel((x, y))[3] < 128:
        return None
    if y >= 28:
        return 'pes'
    if 22 <= y <= 25 and (x <= 10 or x >= 21):
        return 'maos'
    if y <= 21:
        return 'cabeca'
    return 'corpo'


def vestir(npc):
    """A base com as cores do NPC: cada parte na cor dela, o contorno da base mantido."""
    img = Image.new('RGBA', (32, 32), VAZIO)
    for y in range(32):
        for x in range(32):
            p = parte(x, y)
            if not p:
                continue
            tom = tom_da_base(base.getpixel((x, y)))
            img.putpixel((x, y), CONTORNO if tom == 'contorno' else tons(npc[p])[tom])
    npc['detalhe'](img)
    return img


def px(img, pontos, cor):
    for x, y in pontos:
        img.putpixel((x, y), cor if isinstance(cor, tuple) else hexa(cor))


def ret(img, x0, y0, x1, y1, cor):
    px(img, [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)], cor)


# A cabeça da base: o contorno de x 10 a 21, de y 10 a 20; por dentro, de x 11 a 20, de y 11 a 19
def chapeu_de_aba(img, cor, faixa):
    t = tons(cor)
    # a copa, em cima da cabeça
    ret(img, 12, 5, 19, 5, CONTORNO)
    ret(img, 11, 6, 20, 9, t['base'])
    ret(img, 12, 6, 19, 6, t['claro'])
    px(img, [(11, 6), (20, 6), (10, 6), (10, 7), (10, 8), (10, 9), (21, 6), (21, 7), (21, 8), (21, 9)], CONTORNO)
    ret(img, 11, 9, 20, 9, hexa(faixa))
    # a aba, mais larga que a cabeça
    ret(img, 7, 10, 24, 10, t['escuro'])
    ret(img, 8, 10, 23, 10, t['base'])
    px(img, [(6, 10), (25, 10)], CONTORNO)
    ret(img, 6, 11, 25, 11, CONTORNO)
    ret(img, 11, 12, 20, 12, tons('#BE8556')['escuro'])  # a sombra da aba no rosto


def bigode(img, cor):
    t = tons(cor)
    ret(img, 13, 16, 18, 16, t['base'])
    px(img, [(12, 17), (19, 17)], t['base'])
    ret(img, 13, 17, 18, 17, t['escuro'])


def comerciante(img):
    chapeu_de_aba(img, '#8D5B43', '#FDD644')
    bigode(img, '#5C3A22')


def cocheiro(img):
    # o boné de cocheiro com a faixa vermelha e a pala para a frente (a direita)
    t = tons('#4A4038')
    ret(img, 11, 8, 20, 8, CONTORNO)
    ret(img, 11, 9, 20, 12, t['base'])
    ret(img, 12, 9, 19, 9, t['claro'])
    ret(img, 11, 12, 20, 12, hexa('#AA2537'))
    px(img, [(10, 9), (10, 10), (10, 11), (10, 12), (21, 9), (21, 10), (21, 11)], CONTORNO)
    ret(img, 19, 13, 24, 13, t['escuro'])
    ret(img, 21, 12, 24, 12, CONTORNO)
    ret(img, 19, 14, 24, 14, CONTORNO)
    px(img, [(25, 13)], CONTORNO)
    bigode(img, '#9A948F')


def ferreiro(img):
    # a barba grande e cheia, da metade do rosto até o queixo; a careca brilha
    t = tons('#D9D4CC')
    ret(img, 11, 15, 20, 19, t['base'])
    ret(img, 12, 15, 19, 15, t['claro'])
    ret(img, 12, 20, 19, 20, t['base'])
    ret(img, 13, 21, 18, 21, t['escuro'])
    px(img, [(11, 19), (20, 19)], t['escuro'])
    px(img, [(11, 20), (20, 20), (12, 21), (19, 21)], CONTORNO)
    ret(img, 13, 22, 18, 22, CONTORNO) if False else None
    px(img, [(13, 12), (14, 12), (13, 13)], hexa('#F4D2B0'))


def mestre(img):
    # o capuz com sombra: a cabeça inteira é o capuz (na cor da roupa) e o rosto fica na sombra, sem nada desenhado
    ret(img, 13, 14, 20, 18, hexa('#241C2E'))
    ret(img, 14, 15, 19, 18, hexa('#3A2A30'))
    ret(img, 13, 13, 20, 13, CONTORNO)
    px(img, [(12, 14), (12, 15), (12, 16), (12, 17), (12, 18)], CONTORNO)


NPCS = {
    'comerciante': {'cabeca': '#BE8556', 'corpo': '#C9822E', 'maos': '#BE8556', 'pes': '#5C3A22', 'detalhe': comerciante},
    'ferreiro': {'cabeca': '#BE8556', 'corpo': '#8A6A52', 'maos': '#6E7081', 'pes': '#3A2A22', 'detalhe': ferreiro},
    'mestre': {'cabeca': '#3F5AA8', 'corpo': '#3F5AA8', 'maos': '#BE8556', 'pes': '#253675', 'detalhe': mestre},
    'cocheiro': {'cabeca': '#BE8556', 'corpo': '#426E42', 'maos': '#8D5B43', 'pes': '#3A2A22', 'detalhe': cocheiro},
}


def quadro_parado(img):
    """O 2º quadro (como os heróis): a cabeça e o corpo descem 1 px; as mãos e os pés ficam no lugar."""
    novo = Image.new('RGBA', (32, 32), VAZIO)
    for y in range(31, -1, -1):
        for x in range(32):
            cor = img.getpixel((x, y))
            if cor[3] == 0:
                continue
            p = parte(x, y)
            desce = 1 if p in ('cabeca', 'corpo') or (p is None and y < 22) else 0
            if y + desce < 32:
                novo.putpixel((x, y + desce), cor)
    return novo


def atelie(img, nome):
    cores = {}
    for y in range(img.height):
        for x in range(img.width):
            c = img.getpixel((x, y))
            if c[3] >= 128:
                cores[c[:3]] = True
    paleta = [{'id': f'cor-{i + 1}', 'name': 'Cor #%02X%02X%02X' % c, 'rgba': [*c, 255]} for i, c in enumerate(cores)]
    return {
        'schemaVersion': '1.3',
        'encoding': 'rgba8-base64-v2',
        'document': {
            'schemaVersion': '1.3', 'id': f'doc-{nome}', 'name': nome, 'width': img.width, 'height': img.height, 'format': 'rgba8',
            'colorSpace': 'srgb', 'alphaMode': 'binary', 'revision': 0,
            'palette': {'id': 'paleta-npc', 'locked': False, 'colors': paleta},
            'layers': [{'id': 'layer-0', 'name': 'Camada 1', 'visible': True, 'locked': False}],
            'frames': [{'id': 'frame-0', 'durationMs': 150, 'cels': {'layer-0': base64.b64encode(img.tobytes()).decode('ascii')}}],
            'anchor': {'x': img.width // 2, 'y': img.height}, 'history': {'past': [], 'future': []}, 'appliedBatches': [],
        },
    }


if __name__ == '__main__':
    os.makedirs(SAIDA, exist_ok=True)
    folha = Image.new('RGBA', ((len(NPCS) + 1) * 36, 36), (90, 140, 90, 255))
    folha.paste(base, (2, 2), base)
    for i, (id_, npc) in enumerate(NPCS.items()):
        img = vestir(npc)
        nome = f'npc-{id_}'
        img.save(os.path.join(SAIDA, f'{nome}.png'))
        img.resize((256, 256), Image.NEAREST).save(os.path.join(SAIDA, f'{nome}_previa-8x.png'))
        with open(os.path.join(SAIDA, f'{nome}.atelie.json'), 'w', encoding='utf-8') as f:
            json.dump(atelie(img, nome), f)
        faixa = Image.new('RGBA', (64, 32), VAZIO)
        faixa.paste(img, (0, 0))
        faixa.paste(quadro_parado(img), (32, 0))
        faixa.save(os.path.join(SAIDA, f'{nome}-parado.png'))
        if not os.environ.get('SEM_JOGO'):
            img.save(os.path.join(JOGO, f'{nome}.png'))
            faixa.save(os.path.join(JOGO, f'{nome}-parado.png'))
        folha.paste(img, ((i + 1) * 36 + 2, 2), img)
    folha.resize((folha.width * 6, folha.height * 6), Image.NEAREST).save(os.path.join(SAIDA, 'folha-dos-npcs.png'))
    print('NPCs:', ', '.join(NPCS), '- a folha em', os.path.join(SAIDA, 'folha-dos-npcs.png'))
