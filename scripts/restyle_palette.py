"""把组件里写死的 Tailwind 调色板类（emerald/amber/rose/...）映射为设计令牌：
- emerald/teal/green/lime → success
- amber/orange/yellow → warning
- red/rose/pink → destructive
- violet/purple/blue/sky/indigo/cyan/fuchsia → 中性（bg→muted, text→fg-3, border→border ...）
浅色底纹（50/100 或 dark 下的 900+）→ 带透明度的色调（bg-success/15 等），其余为实色。
用法: python3 scripts/restyle_palette.py <file.tsx> [...]
"""
import re
import sys

FAMILIES = {
    'success': ['emerald', 'teal', 'green', 'lime'],
    'warning': ['amber', 'orange', 'yellow'],
    'destructive': ['red', 'rose', 'pink'],
    'neutral': ['violet', 'purple', 'blue', 'sky', 'indigo', 'cyan', 'fuchsia', 'slate'],
}
FAMILY_TO_TOKEN = {f: t for t, fs in FAMILIES.items() for f in fs}
KINDS = 'bg|text|border|ring|from|to|via|fill|stroke|outline|decoration|accent|caret|shadow|divide|placeholder'
PAT = re.compile(rf'(?<![\w-])(?P<variants>(?:[\w-]+:)*)?(?P<kind>{KINDS})-(?P<family>{"|".join(FAMILY_TO_TOKEN)})-(?P<shade>\d{{2,3}})(?P<op>/\d+)?')


def repl(m):
    variants = m.group('variants') or ''
    kind = m.group('kind')
    token = FAMILY_TO_TOKEN[m.group('family')]
    shade = int(m.group('shade'))
    op = m.group('op') or ''
    is_dark = 'dark:' in variants
    tint = shade <= 100 or (is_dark and shade >= 900)
    if token == 'neutral':
        if kind in ('bg', 'from', 'to', 'via', 'fill', 'accent'):
            return f'{variants}{kind}-muted'
        if kind in ('text', 'caret', 'placeholder', 'decoration'):
            return f'{variants}{kind}-fg-3'
        if kind == 'border':
            return f'{variants}border-border'
        if kind == 'ring':
            return f'{variants}ring-ring'
        if kind == 'shadow':
            return f'{variants}shadow-foreground/10'
        if kind == 'divide':
            return f'{variants}divide-border'
        return f'{variants}{kind}-fg-3'
    # 语义色
    if tint:
        alpha = '/40' if kind in ('border', 'ring', 'divide') else '/15'
        return f'{variants}{kind}-{token}{alpha}'
    if kind == 'shadow':
        return f'{variants}shadow-{token}/30'
    return f'{variants}{kind}-{token}{op}'


def main(paths):
    total = 0
    for p in paths:
        s = open(p, encoding='utf-8').read()
        new, n = PAT.subn(repl, s)
        if n:
            open(p, 'w', encoding='utf-8').write(new)
        print(f'{p}: {n} replacements')
        total += n
    print('total', total)


if __name__ == '__main__':
    main(sys.argv[1:])
