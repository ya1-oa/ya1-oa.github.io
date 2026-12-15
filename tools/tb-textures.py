"""Cut the TRIPLE BLACK reference boards into small textures for the 3D stations.

    TB_REF=<folder with the boards> python3 tools/tb-textures.py

Writes 3blak/tex/<name>.jpg. Coordinates are in thumbnail space: boards at 900 px wide, the
workshop photograph at 720. Crops avoid anything private: the workshop photo stops short of
its book stack, and no crop includes a portrait of a real person.
"""
import os
from PIL import Image

REF = os.environ.get('TB_REF', '/mnt/user-data/uploads')
OUT = os.path.join(os.path.dirname(__file__), '..', '3blak', 'tex')
CROPS = {
    'corridor': ('0eda4737', (0, 412, 330, 600)), 'solder': ('0eda4737', (618, 410, 770, 600)),
    'tower': ('0eda4737', (768, 405, 900, 600)), 'case': ('0eda4737', (690, 8, 900, 180)),
    'tattoo': ('0eda4737', (0, 0, 362, 425)), 'culture': ('0eda4737', (655, 243, 895, 402)),
    'futeng': ('0eda4737', (318, 408, 632, 598)), 'tbposter': ('0eda4737', (365, 12, 650, 405)),
    'mural': ('3252d1a9', (0, 455, 200, 600)), 'crt': ('3252d1a9', (695, 462, 793, 598)),
    'future': ('3252d1a9', (795, 462, 900, 598)), 'archbook': ('3252d1a9', (505, 462, 597, 598)),
    'renpost': ('3252d1a9', (595, 462, 695, 598)), 'treat': ('3252d1a9', (0, 0, 900, 106)),
    'tbpost2': ('3252d1a9', (0, 105, 195, 395)), 'knowledge': ('3252d1a9', (280, 205, 575, 380)),
    'begin': ('3252d1a9', (715, 105, 900, 395)), 'blueprint': ('3252d1a9', (345, 462, 500, 598)),
    'hood': ('5f59b6d8', (0, 205, 145, 330)), 'sax': ('5f59b6d8', (555, 228, 725, 380)),
    'terminal': ('5f59b6d8', (680, 70, 845, 185)), 'dish': ('5f59b6d8', (590, 20, 700, 170)),
    'columns': ('5f59b6d8', (780, 215, 895, 325)), 'books': ('5f59b6d8', (710, 235, 795, 325)),
    'keyhole': ('5f59b6d8', (160, 220, 265, 320)), 'wrench': ('5f59b6d8', (0, 355, 135, 475)),
    'tree': ('5f59b6d8', (10, 465, 120, 580)), 'pyramid': ('5f59b6d8', (380, 430, 545, 512)),
    'equation': ('5f59b6d8', (780, 365, 898, 470)), 'heads': ('5f59b6d8', (280, 300, 570, 440)),
    'atom': ('5f59b6d8', (595, 355, 765, 475)), 'headwrap': ('6f8c96ec', (0, 245, 185, 490)),
    'visor': ('6f8c96ec', (735, 300, 900, 600)), 'skyline': ('6f8c96ec', (0, 495, 270, 600)),
    'bldg': ('6f8c96ec', (560, 130, 900, 240)), 'winged': ('6f8c96ec', (250, 468, 625, 600)),
    'bookcity': ('6d4b1e4a', (5, 410, 200, 525)), 'globe': ('6d4b1e4a', (765, 15, 897, 178)),
    'workshop': ('332bd22a', (0, 60, 520, 760)),
}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    total = 0
    for name, (src, box) in CROPS.items():
        im = Image.open(f'{REF}/{src}-image.png').convert('RGB')
        f = im.width / (720 if src == '332bd22a' else 900)
        c = im.crop(tuple(int(v * f) for v in box))
        c.thumbnail((256, 256), Image.LANCZOS)
        p = os.path.join(OUT, f'{name}.jpg')
        c.save(p, quality=72, optimize=True)
        total += os.path.getsize(p)
    print(len(CROPS), 'textures', total // 1024, 'KB')
