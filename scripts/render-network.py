"""Render the static destination cards after editing data/network.json."""
import json
import re
from html import escape
from pathlib import Path
root=Path(__file__).resolve().parents[1]
network=json.loads((root/'data/network.json').read_text())
cities={c['code']:c for c in network['destinations']}

def connections(code):
    links=sorted(network['connections'][code],key=lambda dest:cities[dest]['city'])
    seasonal={frozenset(pair) for pair in network.get('seasonal_routes',[])}
    items=[]
    has_seasonal=False
    for d in links:
        is_seasonal=frozenset([code,d]) in seasonal
        has_seasonal=has_seasonal or is_seasonal
        cls=' class="seasonal" title="Seasonal service"' if is_seasonal else ''
        extra='<span class="sr-only"> · Seasonal service</span>' if is_seasonal else ''
        items.append('<li'+cls+'>'+escape(cities[d]['city'])+' <span>('+d+')</span>'+extra+'</li>')
    legend='<p class="seasonal-key"><span aria-hidden="true"></span>Light blue = seasonal</p>' if has_seasonal else ''
    return '<div class="nonstops"><p>Fly nonstop to</p><ul>'+''.join(items)+'</ul>'+legend+'</div>'

bna=cities['BNA']
home='''<article class="home-base" id="destination-bna"><img class="home-base-photo" src="assets/destinations/bna.jpg" alt="Downtown Nashville skyline" width="1000" height="625" loading="lazy"><div class="home-base-copy"><span class="pill">Our home base</span><span class="airport-large">BNA</span><h3>Nashville, Tennessee</h3><p>Good music. Warm welcomes.<br>And the place we call home.</p>'''+connections('BNA')+'</div></article>'
home=home.replace('assets/destinations/bna.jpg',escape(bna.get('photo_src','assets/destinations/bna.jpg'))).replace('Downtown Nashville skyline',escape(bna['alt']))
cards=[]
for c in sorted((c for c in cities.values() if c['code']!='BNA'),key=lambda c:c['city']):
    code=c['code']
    src=c.get('photo_src') or f'assets/destinations/{code.lower()}.jpg'
    position=c.get('photo_position','50% 50%')
    if c.get('photo'):
        visual=f'<img class="destination-photo" style="object-position:{escape(position)}" src="{escape(src)}" alt="{escape(c["alt"])}" width="960" height="640" loading="lazy">'
    else:
        visual=f'<div class="destination-sky" aria-hidden="true"><span>{code}</span><small>Let’s Go!</small></div>'
    cards.append(f'<article class="destination-card" id="destination-{code.lower()}">{visual}<div class="destination-card-copy"><div class="destination-card-heading"><span class="airport-code">{code}</span><h3>{escape(c["city"])}<small>{escape(c["region"])}</small></h3></div>{connections(code)}</div></article>')
block='<!-- NETWORK START -->\n<div class="destination-layout">'+home+'<div class="destination-list" aria-label="Go! destinations">'+''.join(cards)+'</div></div>\n<p class="network-date">Route network updated December 23, 2026.</p>\n<!-- NETWORK END -->'
credit_items=[]
for city in cities.values():
    credit=city.get('photo_credit')
    if not credit: continue
    plus='Unsplash+' in credit['license']
    license_url='https://unsplash.com/plus/license' if plus else 'https://unsplash.com/license'
    license_label='Unsplash+ License' if plus else 'Unsplash License'
    credit_items.append('<li>'+escape(city['city'])+': Photo by <a href="'+escape(credit['source'])+'" target="_blank" rel="noopener noreferrer">'+escape(credit['author'])+'</a> on Unsplash · <a href="'+license_url+'" target="_blank" rel="noopener noreferrer">'+license_label+'</a>.</li>')
credit_block='<details class="photo-credits" id="photo-credits"><summary>Photo credits</summary><p>Photographs resized and cropped to fit.</p><ul>'+''.join(credit_items)+'</ul></details>'
block=block.replace('<!-- NETWORK END -->',credit_block+'\n<!-- NETWORK END -->')

path=root/'index.html'
html=path.read_text()
html=re.sub(r'<details class="photo-credits".*?</details>','',html,flags=re.S)
start=html.index('<!-- NETWORK START -->')
end=html.index('<!-- NETWORK END -->')+len('<!-- NETWORK END -->')
path.write_text(html[:start]+block+html[end:])
print(f'Rendered {len(cities)} destinations and {sum(map(len,network["connections"].values()))} directional connections.')
