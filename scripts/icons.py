from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1] / 'public'
im = Image.new('RGB', (512, 512), '#172435')
d = ImageDraw.Draw(im)
for x in range(56, 480, 40):
    d.line((x, 72, x, 440), fill='#25374a', width=2)
    d.line((72, x, 440, x), fill='#25374a', width=2)
d.rounded_rectangle((76, 76, 436, 436), radius=80, outline='#3c587a', width=4)
d.line([(135, 321), (135, 225), (186, 225), (216, 181), (248, 269), (279, 181), (311, 269), (341, 225), (377, 225)], fill='#d9ecff', width=16, joint='curve')
for x, y in [(135, 324), (377, 225)]:
    d.ellipse((x-18, y-18, x+18, y+18), fill='#80baff', outline='#172435', width=4)
im.save(root / 'icon-512.png')
im.resize((192, 192), Image.Resampling.LANCZOS).save(root / 'icon-192.png')
im.resize((180, 180), Image.Resampling.LANCZOS).save(root / 'apple-touch-icon.png')
