#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
bundle.py — Zakat Universelle
Reconstitue un fichier UNIQUE et 100 % hors-ligne (dist/index.html)
a partir du squelette index.html + style.css + src/*.js.

C'est l'inverse exact du split : on reinjecte le CSS dans un <style>
et chaque module dans un <script> inline, dans l'ordre du squelette.

Usage :  python bundle.py
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent

# Console Windows : forcer l'UTF-8 pour les emojis/accents des messages
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass

# Ordre CRITIQUE — identique a celui du squelette index.html
MODULES = [
    "rules", "i18n-texts", "engine", "core-i18n", "ui-setup", "ui-tijara", "ui-anam", "ui-zuru",
    "ui-results", "ui-guided", "storage", "guide",
]

def read(p: pathlib.Path) -> str:
    if not p.exists():
        sys.exit(f"❌ Introuvable : {p}")
    return p.read_text(encoding="utf-8")

def main():
    html = read(ROOT / "index.html")

    # 1) CSS : <link ...> -> <style> ... </style>
    link = '<link rel="stylesheet" href="style.css">'
    if link not in html:
        sys.exit("❌ Balise <link> style.css introuvable dans index.html")
    css = read(ROOT / "style.css")
    html = html.replace(link, "<style>\n" + css + "\n</style>")

    # 2) JS : chaque <script src> -> <script> inline
    for m in MODULES:
        tag = f'<script src="src/{m}.js"></script>'
        if tag not in html:
            sys.exit(f"❌ Balise <script src> manquante : {m}.js")
        js = read(ROOT / "src" / f"{m}.js")
        html = html.replace(tag, "<script>\n" + js + "\n</script>")

    # Garde-fou : plus aucune ressource externe ne doit subsister
    for stray in ('href="style.css"', 'src="src/'):
        if stray in html:
            sys.exit(f"❌ Reference externe residuelle : {stray}")

    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    out = dist / "index.html"
    out.write_text(html, encoding="utf-8")

    lines = len(html.splitlines())
    kb = len(html.encode("utf-8")) / 1024
    print(f"✅ Bundle écrit : {out}")
    print(f"   {lines} lignes · {kb:.1f} Ko · 100 % hors-ligne, fichier unique")

if __name__ == "__main__":
    main()
