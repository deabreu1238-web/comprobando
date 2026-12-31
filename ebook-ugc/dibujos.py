"""Dibujos en SVG del ebook."""
V, R, R2, A, J, P, W = '#4b0f2b', '#f9bfd3', '#fde9f0', '#ffdf6b', '#e2374f', '#e9a98a', '#fff'

def persona(x, y, s=1, pelo=V, ropa=J):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-27 6C-30-34 30-34 27 6L30 44H-30Z" fill="{pelo}"/><path d="M-46 92C-46 56-20 50 0 50S46 56 46 92V190H-46Z" fill="{ropa}"/>'
            f'<rect x="-9" y="28" width="18" height="28" rx="8" fill="#d8906f"/><ellipse cy="8" rx="20" ry="25" fill="{P}"/><path d="M-21 4C-20-26 16-28 21 2C8-2-4-8-8-14C-10-6-16 0-21 4Z" fill="{pelo}"/>'
            f'<circle cx="-7" cy="9" r="2" fill="{V}"/><circle cx="8" cy="9" r="2" fill="{V}"/><path d="M-6 19Q1 25 8 19" stroke="{V}" stroke-width="2" fill="none" stroke-linecap="round"/></g>')

def frasco(x, y, s=1, c=W):
    return f'<g transform="translate({x} {y}) scale({s})"><rect x="-9" y="-44" width="18" height="16" rx="3" fill="{V}"/><rect x="-20" y="-30" width="40" height="62" rx="8" fill="{c}"/><rect x="-20" y="-8" width="40" height="18" fill="{J}"/></g>'

def mano(x, y, s=1, f=1):
    return f'<g transform="translate({x} {y}) scale({s*f} {s})"><path d="M-60 40L-16 8C-8 0 6 0 14 4L34 10C42 13 40 22 32 21L12 20L36 28C43 31 40 39 33 38L8 34L-40 66Z" fill="{P}"/></g>'

def cuadro(k):
    f, g = W, ''
    if k == 'cara': f, g = R, persona(50, 72, 1.05)
    elif k == 'problema': f, g = A, ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="{c}" transform="rotate({r} {x} {y})"/>' for x, y, w, h, c, r in [(18,70,34,20,J,-14),(48,62,30,26,V,12),(26,96,44,16,W,6),(60,94,26,30,R,-18),(14,112,30,22,V,9),(46,118,38,18,J,-7)]) + f'<path d="M8 66V146H92V66" fill="none" stroke="{V}" stroke-width="5"/>'
    elif k == 'manos': f, g = R2, frasco(58, 78, 1.1, R) + mano(40, 92, 1.05)
    elif k == 'texto': f, g = J, persona(50, 88, .95, V, A) + f'<rect x="12" y="22" width="76" height="13" rx="4" fill="{W}"/><rect x="24" y="39" width="52" height="13" rx="4" fill="{A}"/>'
    elif k == 'gota': f, g = V, f'<rect x="43" y="0" width="14" height="42" rx="6" fill="{R}"/><path d="M50 52C62 70 62 84 50 84S38 70 50 52Z" fill="{A}"/>' + mano(56, 112, 1.2)
    elif k == 'producto': f, g = A, f'<ellipse cx="50" cy="126" rx="34" ry="7" fill="{V}" opacity=".18"/>' + frasco(50, 88, 1.25)
    elif k in ('cuerpo', 'cuerpo2'):
        c1, c2, f = (J, V, R) if k == 'cuerpo' else (A, J, V)
        pel = V if k == 'cuerpo' else '#7a2a4a'
        g = f'<rect x="16" y="18" width="68" height="134" rx="8" fill="{W}" opacity=".5"/><circle cx="50" cy="40" r="13" fill="{pel}"/><ellipse cx="50" cy="43" rx="8" ry="10" fill="{P}"/><path d="M34 60Q50 52 66 60L62 98H38Z" fill="{c1}"/><path d="M38 97H62L66 144H54L50 110L46 144H34Z" fill="{c2}"/>'
    return f'<svg viewBox="0 0 100 160"><rect width="100" height="160" fill="{f}"/>{g}</svg>'

def telefono():
    return (f'<svg viewBox="0 0 260 480"><rect x="4" y="4" width="252" height="472" rx="38" fill="{V}"/><clipPath id="p"><rect x="16" y="16" width="228" height="448" rx="28"/></clipPath><g clip-path="url(#p)"><rect x="16" y="16" width="228" height="448" fill="{A}"/>'
            + persona(112, 188, 2.5) + frasco(206, 262, 1.35) + f'<g transform="translate(178 330) scale(1.1)"><path d="M-60 120L-10 -34C-4 -50 30 -52 44 -40C52 -30 40 -24 30 -26L40 -14C46 -4 38 2 28 -2L34 10C36 20 26 22 18 18L0 120Z" fill="{P}"/></g></g>'
            f'<g stroke="{W}" stroke-width="5" fill="none" stroke-linecap="round"><path d="M38 84V62H60M200 62H222V84"/></g><circle cx="100" cy="42" r="6" fill="{J}"/><text x="113" y="48" font-family="Fig" font-weight="700" font-size="17" fill="{V}">00:03</text></svg>')

def luz():
    t = f'font-family="Fig" font-weight="600" font-size="11" fill="{V}"'
    return (f'<svg class="dib" viewBox="0 0 400 190"><rect width="400" height="190" rx="10" fill="{R2}"/><path d="M40 14L236 74V120L150 176H40Z" fill="{A}" opacity=".75"/><rect x="26" y="30" width="14" height="130" rx="3" fill="{V}"/><text x="50" y="100" {t}>Ventana</text>'
            f'<rect x="146" y="78" width="9" height="34" rx="3" fill="{V}"/><text x="124" y="130" {t}>Celular</text><circle cx="250" cy="95" r="19" fill="{J}"/><circle cx="246" cy="95" r="11" fill="{V}"/><text x="240" y="132" {t}>Vos</text>'
            f'<path d="M160 95H226" stroke="{V}" stroke-width="1.5" stroke-dasharray="4 4"/><text x="170" y="88" {t}>1 m</text><path d="M274 95H362" stroke="{V}" stroke-width="1.5" stroke-dasharray="4 4"/><text x="300" y="88" {t}>1,5 m</text><rect x="366" y="20" width="8" height="150" fill="{V}"/><text x="322" y="160" {t}>Pared</text></svg>')

def portfolio():
    t = f'font-family="Fig" font-weight="600" font-size="10.5" fill="{V}"'
    v = ''.join(f'<svg x="{36+i*42}" y="68" width="38" height="61" viewBox="0 0 100 160">{cuadro(k)[cuadro(k).index(">")+1:-6]}</svg>' for i, k in enumerate(['gota', 'problema', 'cuerpo']))
    v2 = ''.join(f'<svg x="{36+i*42}" y="133" width="38" height="61" viewBox="0 0 100 160">{cuadro(k)[cuadro(k).index(">")+1:-6]}</svg>' for i, k in enumerate(['cara', 'manos', 'producto']))
    def nota(y, a): return f'<path d="M172 {y}H214" stroke="{J}" stroke-width="1.5"/><circle cx="172" cy="{y}" r="3" fill="{J}"/>' + ''.join(f'<text x="222" y="{y+4+i*14}" {t}>{l}</text>' for i, l in enumerate(a))
    return (f'<svg class="dib" viewBox="0 0 400 262"><rect width="400" height="262" rx="10" fill="{R2}"/><rect x="24" y="16" width="148" height="246" rx="12" fill="{W}"/><rect x="36" y="30" width="96" height="9" rx="3" fill="{V}"/><rect x="36" y="45" width="120" height="6" rx="3" fill="{R}"/><rect x="36" y="55" width="80" height="6" rx="3" fill="{R}"/>'
            + v + v2 + f'<rect x="36" y="204" width="120" height="20" rx="5" fill="{A}"/><rect x="36" y="232" width="120" height="20" rx="6" fill="{J}"/>'
            + nota(36, ['Qué hacés y para qué rubros']) + nota(98, ['Las dos mejores piezas primero']) + nota(163, ['«Pieza de muestra» en', 'las que hiciste por tu cuenta']) + nota(214, ['Qué incluye tu trabajo']) + nota(242, ['WhatsApp y mail']) + '</svg>')
