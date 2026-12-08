"""How numbers are spoken (and years: 1999 nineteen ninety-nine; clock times: 6:27 six twenty-seven): say(text) turns the numbers in a script line into words before the voice reads it, so "205" is
"two hundred and five" (Kokoro reads it "two hundred, five", with a pause where the "and" belongs). Only the voice gets the
words; the script, captions and cards keep the digits. Rules:
  - every whole number from 100 up becomes words, with "and" before the last part: 205 two hundred and five,
    2,651 two thousand, six hundred and fifty-one, 23,621 twenty-three thousand, six hundred and twenty-one, 3,050 three
    thousand and fifty;
  - numbers under 100, decimals (2.2) and years (1900-2099 written without a comma) are left to the voice, which reads them well.
python3 saynum.py "some line"  prints what the voice will be given."""
import re, sys
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def under100(n): return ONES[n] if n < 20 else TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
def under1000(n):
    h, r = divmod(n, 100)
    if not h: return under100(r)
    return ONES[h] + ' hundred' + (' and ' + under100(r) if r else '')
def words(n):
    if n < 1000: return under1000(n)
    parts, rest = [], n
    for size, name in ((10 ** 9, 'billion'), (10 ** 6, 'million'), (1000, 'thousand')):
        if rest >= size: parts.append(under1000(rest // size) + ' ' + name); rest %= size
    if rest: parts.append(('and ' if rest < 100 else '') + under1000(rest))
    return ', '.join(parts[:-1]) + (' ' if parts[-1].startswith('and ') else ', ') + parts[-1] if len(parts) > 1 else parts[0]
NUM = re.compile(r'(?<![\d.,])(\d{1,3}(?:,\d{3})+|\d+)(?![\d]|[.,]\d)')
def year(n):   # 1999 nineteen ninety-nine, 2013 twenty thirteen, 2000 two thousand, 2005 two thousand and five, 1905 nineteen oh five
    hi, lo = divmod(n, 100)
    if n % 1000 < 10 and n >= 2000: return words(n)
    return under100(hi) + (' hundred' if lo == 0 else ' oh ' + ONES[lo] if lo < 10 else ' ' + under100(lo))
CLOCK = re.compile(r'(?<![\d:])(\d{1,2}):(\d{2})(?![\d:])')   # a clock time: 6:27 six twenty-seven, 10:05 ten oh five, 7:00 seven o'clock
YEAR = re.compile(r'(?<![\d.,$])(1[89]\d\d|20\d\d)(?![\d.,]\d)')
def say(text):
    text = CLOCK.sub(lambda m: (ONES[int(m.group(1))] if int(m.group(1)) < 20 else under100(int(m.group(1)))) + (" o'clock" if int(m.group(2)) == 0 else ' oh ' + ONES[int(m.group(2))] if int(m.group(2)) < 10 else ' ' + under100(int(m.group(2)))), text)
    text = YEAR.sub(lambda m: year(int(m.group(1))), text)
    def sub(m):
        s = m.group(1); n = int(s.replace(',', ''))
        if n < 100: return s
        return words(n)
    return NUM.sub(sub, text)
if __name__ == '__main__':
    for t in sys.argv[1:] or ['205 dollars', '150 dollars', '2,651 dollars', '23,621', '24,000', '787 dollar', '3,050', '100 a month', '2.2 percent', 'in 2025', '1,000,250', 'May 20th, 1999', 'at 6:27 in the evening', 'At 12:49,', 'From 1999 to 2013', 'in 2000', 'in 1905', '7:00']:
        print(f'{t!r:22} -> {say(t)}')
