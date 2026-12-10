"""Builds 2.html (the /2 home page option) from index.html.

/2 is the same home page with two differences:
  - it opens in the brown theme unless the visitor has picked another (data-default-theme="clay")
  - its hero is centred: the words in the middle, the four cards in one row below (class="hero-center")

Run from the site folder after changing index.html:   python3 tools/make_home2.py
"""
import os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
s = s.replace('<html lang="en">', '<html lang="en" data-default-theme="clay">', 1)
s = s.replace('<title>Sundargaan · সুন্দরগান</title>', '<title>Sundargaan · সুন্দরগান (option 2)</title>', 1)
s = s.replace('<header class="page-head home-hero">', '<header class="page-head home-hero hero-center">', 1)
s = s.replace('<body>', '<!-- /2: made from index.html by tools/make_home2.py. Do not edit by hand. -->\n<body>', 1)
assert 'hero-center' in s and 'data-default-theme' in s
open(os.path.join(root, '2.html'), 'w', encoding='utf-8').write(s)
print('2.html written')
