"""Builds 2.html (the /2 home page option) from index.html.

The home page (index.html) has the centred hero: words in the middle, four cards in one row.
/2 keeps the earlier layout as an option: words on the left, the bento grid on the right.

Run from the site folder after changing index.html:   python3 tools/make_home2.py
"""
import os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
s = s.replace('<header class="page-head home-hero hero-center">', '<header class="page-head home-hero">', 1)
s = s.replace('<title>Sundargaan · সুন্দরগান</title>', '<title>Sundargaan · সুন্দরগান (option 2)</title>', 1)
s = s.replace('<body>', '<!-- /2: made from index.html by tools/make_home2.py. Do not edit by hand. -->\n<body>', 1)
assert 'hero-center' not in s.split('<main>')[0]
open(os.path.join(root, '2.html'), 'w', encoding='utf-8').write(s)
print('2.html written')
