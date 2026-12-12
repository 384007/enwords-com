#!/usr/bin/env python3
"""Generate lib/content/word-pinyin.json: tone-marked pinyin for every
play word's Chinese meaning (723 words: sui1 game bank + site letter
words, same merge as lib/content/play-words.ts).

Requires pypinyin (pip install pypinyin). Pinyin is generated offline
and committed as data; the site never guesses pronunciation at runtime.
Phrase-level reading handles most heteronyms （音乐 yin yue, 银行 yin
hang); OVERRIDES below fixes readings pypinyin picks wrong for our
specific word meanings. Re-run after adding words, then spot-check.
"""
import glob
import json
import re
import sys

try:
    from pypinyin import Style, pinyin
except ImportError:
    sys.exit("pypinyin missing: pip install pypinyin")

# slug -> correct tone-marked pinyin where phrase reading is wrong
# for this word's meaning.
OVERRIDES = {
    # slug: (tone-marked, plain) — 长裙 long dress, not zhǎng
    "gown": ("cháng qún", "changqun"),
}

words = {}
for row in json.load(open("lib/content/game-words.json")):
    words[row["slug"]] = row["zh"]
for path in sorted(glob.glob("lib/content/letter-words/part*.ts")):
    for m in re.finditer(r"\{ word: '([^']+)', ipa: '[^']*', zh: '([^']*)'", open(path).read()):
        words.setdefault(m.group(1), m.group(2))

out = {}
for slug, zh in sorted(words.items()):
    hanzi = re.sub(r"[^一-鿿]", "", zh)
    syllables = [p[0] for p in pinyin(hanzi, style=Style.TONE)]
    plain = "".join(p[0] for p in pinyin(hanzi, style=Style.NORMAL)).replace("ü", "v")
    tone, plain = OVERRIDES.get(slug, (" ".join(syllables), plain))
    out[slug] = {
        "pinyin": tone,
        "plain": plain,
        "initial": plain[0].upper() if plain else "?",
    }

with open("lib/content/word-pinyin.json", "w") as f:
    json.dump(out, f, ensure_ascii=False, indent=1, sort_keys=True)
    f.write("\n")
print(f"wrote {len(out)} words")
