"""Masks bad words in chat. Add words (any language, English letters) to the lists."""
import re

# matched with any ending: fuck, fucking, fucker ...
STEMS = ("fuck motherfuck bitch shit asshole bastard cunt whore slut dickhead porn nigger nigga "
         "xnxx xvideos xhamster chutiya madarchod bhenchod").split()
EXACT = "ass dick cock pussy boobs sex sexy".split()   # whole word only, so "class" stays
LOOK = {"a": "a@4", "e": "e3", "i": "i1!", "o": "o0", "s": "s$5", "u": "u*"}


def spelled(word):   # also catches fuuuck, f u c k, f.u.c.k, sh1t
    return r"[ ._\-]*".join(f"[{re.escape(LOOK.get(c, c))}]+" for c in word)


BAD = re.compile(r"(?<![a-z0-9])(?:(?:%s)[a-z]*(?:\.(?:com|net|tv))?|(?:%s))(?![a-z0-9])" % (
    "|".join(map(spelled, STEMS)), "|".join(map(spelled, EXACT))), re.I)


def clean(text):
    return BAD.sub("******", text)
