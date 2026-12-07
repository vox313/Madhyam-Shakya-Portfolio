from math import cos, pi, sin
from pathlib import Path
from subprocess import Popen, PIPE
from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT, FPS, CHAPTER_SECONDS = 640, 360, 24, 4
PALE = "#e9f1f7"
MUTED = "#9eb3c8"
COLORS = ("#86e5d3", "#bcaaff", "#ffc38e", "#81c9ff", "#f3a6b8")
CAPTIONS = ("SEARCH DISCOVERY", "SOCIAL CREATIVE", "CAMPAIGN TESTING", "EMAIL JOURNEY", "VISUAL SYSTEM")
ROOT = Path(__file__).resolve().parents[1]
FONT_FOLDER = Path("C:/Windows/Fonts")

def font(name, size):
    try:
        return ImageFont.truetype(str(FONT_FOLDER / name), size)
    except OSError:
        return ImageFont.load_default(size=size)

LABEL = font("consola.ttf", 18)
TITLE = font("arialbd.ttf", 21)
SMALL = font("arial.ttf", 15)


def ease(value):
    return 1 - (1 - min(max(value, 0), 1)) ** 3


def mix(color, base, amount):
    color = tuple(bytes.fromhex(color[1:]))
    base = tuple(bytes.fromhex(base[1:]))
    return tuple(round(a * amount + b * (1 - amount)) for a, b in zip(color, base))


def frame(chapter, fraction):
    accent = COLORS[chapter]
    image = Image.new("RGB", (WIDTH, HEIGHT), "#102236")
    d = ImageDraw.Draw(image)
    for y in range(0, HEIGHT, 24):
        for x in range(0, WIDTH, 24):
            d.point((x, y), fill="#3c536a")
    d.line((32, 62, 608, 62), fill="#4d6075")
    d.text((33, 29), CAPTIONS[chapter], fill=accent, font=LABEL)
    d.text((552, 29), f"0{chapter + 1}/05", fill=MUTED, font=LABEL)

    def box(rect, fill="#1a334b", outline="#526d84", radius=8):
        d.rounded_rectangle(rect, radius=radius, fill=fill, outline=outline, width=1)

    def type_at(pos, message, role=SMALL, color=PALE):
        d.text(pos, message, font=role, fill=color)

    if chapter == 0:
        box((64, 90, 575, 137), "#213c55")
        d.ellipse((83, 102, 99, 118), outline=accent, width=2)
        d.line((96, 117, 105, 126), fill=accent, width=2)
        query = "what customers search for"
        type_at((117, 104), query[:round(len(query) * ease(fraction / 0.38))], TITLE)
        for i, (heading, detail) in enumerate((("Useful pages", "Match the intent"), ("Search visibility", "Show up for relevant questions"), ("Clear next step", "Make it easy to enquire"))):
            p = ease((fraction - 0.08 - i * 0.10) / 0.26)
            y = 154 + i * 51 + (1 - p) * 17
            box((64, y, 575, y + 42), mix("#214963", "#14293e", p), mix(accent, "#263b50", p * 0.57))
            type_at((83, y + 9), heading, TITLE, mix(PALE, "#1d3650", p))
            type_at((340, y + 12), detail, SMALL, mix(MUTED, "#1d3650", p))
            d.line((83, y + 38, 83 + (437 - i * 110) * p, y + 38), fill=mix(accent, "#1d3650", p * 0.82), width=2)

    elif chapter == 1:
        for i, heading in enumerate(("STORY", "REEL", "CAROUSEL")):
            p = ease((fraction - i * 0.09) / 0.34)
            x = 105 + 150 * i
            y = 112 + (1-p) * 35 + sin(fraction * pi * 2 + i) * 7
            box((x, y, x + 130, y + 184), "#172d4b", mix(accent, "#45546a", p))
            d.rounded_rectangle((x+10, y+18, x+120, y+128), radius=5, fill=mix(accent, "#374f68", 0.32 + i * 0.16))
            d.ellipse((x+34, y+35+i*8, x+91, y+92+i*8), fill=mix(PALE, accent, 0.44))
            d.polygon([(x+11,y+119),(x+45+i*5,y+76),(x+90,y+120)], fill="#354564")
            type_at((x+11,y+150), heading, LABEL, accent)

    elif chapter == 2:
        for i, (heading, color) in enumerate((("Creative A", accent), ("Creative B", "#86e5d3"))):
            p = ease((fraction - i * 0.12) / 0.36)
            x = 74 + i * 252 + (1 - p) * (-27 if i == 0 else 27)
            box((x, 99, x+235, 219))
            type_at((x+17,111),heading,TITLE,color)
            for stripe in range(4):
                d.line((x+18,147+stripe*15,x+18+(175-stripe*22)*p,147+stripe*15),fill=mix(color,"#31485b", 0.78-stripe*0.14),width=5)
            d.line((x+117,220,x+117,240,320,265),fill=color,width=2)
        box((221,263,419,313), "#1b354c", accent)
        type_at((253,278),"Compare signals",TITLE)

    elif chapter == 3:
        entries = ("Welcome", "Follow-up", "Next action")
        track = ease(fraction / 0.7)
        d.line((106,181,534,181),fill="#527087",width=2)
        d.line((106,181,106+428*track,181),fill=accent,width=3)
        for i, title in enumerate(entries):
            x=106+214*i
            p=ease((fraction-i*0.16)/0.28)
            d.ellipse((x-8,173,x+8,189),fill=mix(accent,"#2a4a62",p))
            box((x-56,106,x+56,156), "#1c384f", "#5888a8")
            d.rectangle((x-24,119,x+24,143),outline=accent,width=2)
            d.line((x-24,119,x,131,x+24,119),fill=accent,width=2)
            type_at((x-48,215),title,TITLE,mix(PALE,"#203d56",p))

    else:
        p=ease(fraction/0.5)
        box((81,93,334,302),"#192b44",accent)
        d.rectangle((97,109,318,285),fill="#ebaeaa")
        d.ellipse((137 + 42 * p,139,261 + 42 * p,263),fill="#482f66")
        d.polygon([(98,244),(170+46*p,120),(271+28*p,284),(98,284)],fill="#f9debd")
        type_at((111,248),"CAMPAIGN",LABEL,"#312545")
        for i, (name,color) in enumerate((("Colour","#eaa8b4"),("Type","#ae9bdd"),("Layout","#f3d39e"))):
            y=104+67*i
            box((364,y,557,y+52))
            d.rounded_rectangle((375,y+10,409,y+42),radius=5,fill=color)
            type_at((425,y+13),name,TITLE)

    d.line((34,329,606,329),fill="#53667b",width=1)
    d.line((34,329,34+572*fraction,329),fill=accent,width=2)
    return image


def main():
    strip = Image.new("RGB", (WIDTH * len(CAPTIONS), HEIGHT))
    path = ROOT / "src/assets/hero-motion-reel.mp4"
    encode = ["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
              "-s", f"{WIDTH}x{HEIGHT}", "-r", str(FPS), "-i", "-", "-c:v", "libx264",
              "-pix_fmt", "yuv420p", "-crf", "24", "-movflags", "+faststart", str(path)]
    with Popen(encode, stdin=PIPE) as process:
        assert process.stdin
        for chapter in range(len(CAPTIONS)):
            for i in range(CHAPTER_SECONDS * FPS):
                original=frame(chapter, i / (CHAPTER_SECONDS * FPS - 1))
                # Quick fades keep the handoff between distinct diagrams legible.
                light = min(1, 0.38 + i / 9, 0.45 + (CHAPTER_SECONDS * FPS - 1 - i) / 9)
                if light < 1:
                    original = Image.blend(Image.new("RGB", original.size, "#102236"), original, light)
                process.stdin.write(original.tobytes())
            strip.paste(frame(chapter, 0.64), (WIDTH * chapter, 0))
        process.stdin.close()
        if process.wait() != 0:
            raise RuntimeError("FFmpeg could not encode the hero reel")
    strip.resize((1600,180),Image.Resampling.LANCZOS).save(ROOT / "src/assets/hero-motion-frames.webp",quality=82,method=6)


if __name__ == "__main__":
    main()
