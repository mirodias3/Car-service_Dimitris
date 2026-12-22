#!/usr/bin/env python3
"""Φτιάχνει manuals/search-index.json από το κείμενο (OCR) των PDF στον φάκελο manuals/.
Χρήση:  python3 tools/build_index.py      (χρειάζεται το pdftotext από το poppler-utils)

Εκτός από το κείμενο κάθε σελίδας (pages), εξάγει και τον τίτλο της ενότητας
στην οποία ανήκει η σελίδα (heads, παράλληλο array), ώστε τα αποτελέσματα
αναζήτησης να δείχνουν σε τι αναφέρεται η κάθε σελίδα. Ο τίτλος πιάνεται από
τη δομή γραμμών του pdftotext πριν τη συμπίεση του κειμένου:
- επικεφαλίδα Mitchell/RAV4: «2005 ENGINE Engine Mechanical - RAV4»
- κωδικός ενότητας Toyota (MA-1, STH-15, EM-74…) μαζί με τις κεφαλαίες
  επικεφαλίδες στην κορυφή της σελίδας (Celica)
- κεφαλαίες επικεφαλίδες κοντά στην κορυφή της σελίδας (Alfa eLearn κ.λπ.)
- τίτλος διαδικασίας Alfa eLearn («... - r r»)
Όταν η σελίδα δεν έχει δική της επικεφαλίδα, κρατιέται η τελευταία ενότητα
του ίδιου manual (carry-forward)."""
import glob, json, os, re, subprocess, sys

def title_group(name):
    m = re.match(r'celica-vol(\d+)', name)
    if m: return 'Celica · Τόμος ' + m.group(1), 'Celica'
    m = re.match(r'rav4-manual-part(\d+)([ab]?)', name)
    if m: return 'RAV4 · Μέρος ' + m.group(1) + m.group(2), 'RAV4'
    m = re.match(r'alfa-147-elearn-vol(\d+)', name)
    if m: return 'Alfa 147 · Τόμος ' + m.group(1), 'Alfa 147'
    return name, 'Άλλα'

# Γραμμές-πλαίσιο (header/footer/υδατογράφημα) που δεν είναι επικεφαλίδες ενότητας
BOILERPLATE = [
    re.compile(r'cardiagn', re.I),
    re.compile(r'^\d{4} Toyota RAV4$', re.I),
    re.compile(r'^Microsoft$', re.I),
    re.compile(r'^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),', re.I),
    re.compile(r'^Page \d+$', re.I),
    re.compile(r'Mitchell Repair Information', re.I),
    re.compile(r'^Courtesy of', re.I),
    re.compile(r'^Fig\.\s*\d+', re.I),
    re.compile(r'eLearn Workshop Manual', re.I),
    re.compile(r'^\d{4} TOYOTA', re.I),
]
# Κωδικός ενότητας Toyota: MA-1, STH-15, EM-74, LU-3, D189 (μόνος του σε γραμμή)
SECTION_CODE = re.compile(r'^[A-Z]{1,3}-?\d{1,3}$')
# Επικεφαλίδα Mitchell: «2005 ENGINE Engine Mechanical - RAV4»
MITCHELL = re.compile(r'^\d{4}\s+(.+?)\s+-\s+RAV4\s*$')
# Τίτλος διαδικασίας Alfa eLearn: «passenger compartment floor soundproofing - r r»
ALFA_PROC = re.compile(r'^(.{4,70}?)\s+-\s+r(?:\s+r)?\s*$')
# Τίτλος εξαρτήματος Alfa eLearn (ηλεκτρικά): «Ignition coil (cyl. 1) ( ENGINE )»
ALFA_COMP = re.compile(r'^(.{3,60}?)\s*\(\s*[A-Z][A-Z ]{2,}\)\s*$')
# Μονές λέξεις που δεν είναι ενότητα: χρώματα καλωδίων Alfa, επίπεδα εξοπλισμού
NOT_HEADING = {'NERO', 'BIANCO', 'ROSSO', 'VERDE', 'GIALLO', 'AZZURRO', 'GRIGIO',
               'MARRONE', 'VIOLA', 'ARANCIO', 'ROSA', 'CELESTE', 'BEIGE',
               'LOWLINE', 'HIGHLINE', 'COLOUR', 'WIRING', 'MEMO'}

def clean(s):
    s = re.sub(r'\s*[~_^]{2,}\S*', '', s)
    s = re.sub(r'\s+', ' ', s).strip(' \t-–—_|«»"\'~^`{}[]<>')
    return s.strip()

def is_boilerplate(line):
    return any(p.search(line) for p in BOILERPLATE)

def caps_heading(line):
    """Κεφαλαία επικεφαλίδα: κυρίως κεφαλαία γράμματα, εύλογο μήκος, χωρίς θόρυβο OCR."""
    if not (3 <= len(line) <= 62): return False
    if line.endswith(('.', ':', ';', ',')): return False
    letters = [c for c in line if c.isalpha()]
    if len(letters) < 3: return False
    upper = sum(1 for c in letters if c.isupper())
    if upper / len(letters) < 0.75: return False
    # θόρυβος OCR: πολλά σύμβολα/ψηφία ανάμεσα στα γράμματα
    if sum(1 for c in line if c.isalpha() or c.isspace()) / len(line) < 0.72: return False
    if len(line.split()) == 1 and len(line) < 4: return False
    if line in NOT_HEADING: return False
    return True

def page_head(lines):
    """Τίτλος ενότητας από τις πρώτες γραμμές της σελίδας ('' αν δεν βρεθεί)."""
    top = [clean(l) for l in lines if clean(l)][:14]
    top = [l for l in top if not is_boilerplate(l)]
    if not top: return ''

    # 1) Mitchell/RAV4: η επικεφαλίδα του header + τυχόν κεφαλαία επικεφαλίδα από κάτω
    for l in top[:6]:
        m = MITCHELL.match(l)
        if m:
            head = clean(m.group(1))
            # τυχόν πραγματική επικεφαλίδα από κάτω (όχι αριθμημένο βήμα διαδικασίας)
            extra = [c for c in top if caps_heading(c) and c not in head.upper()
                     and not re.match(r'^\d+[.)]', c) and '(' not in c
                     and 'RAV4' not in c and len(c.split()) >= 2
                     and sum(1 for ch in c if ch.isalpha()) >= 7]
            for c in extra[:1]:
                if not head.upper().endswith(c):
                    head = head + ' — ' + c.title() if c.isupper() else head + ' — ' + c
            return cap(head)

    # 2) Κωδικός ενότητας Toyota + κεφαλαίες επικεφαλίδες κορυφής (Celica)
    code = ''
    for l in top[:8]:
        if SECTION_CODE.match(l) and any(c.isalpha() for c in l):
            code = l; break
    heads = []
    for l in top[:10]:
        if SECTION_CODE.match(l): continue
        if caps_heading(l):
            if l not in heads: heads.append(l)
            if len(heads) >= 3: break
        elif heads:
            break  # οι επικεφαλίδες είναι συνεχόμενες στην κορυφή
    if heads:
        # πέτα επαναλήψεις/υποσύνολα (π.χ. «OUTSIDE VEHICLE» δύο φορές)
        uniq = []
        for h in heads:
            if not any(h in u or u in h for u in uniq): uniq.append(h)
        head = ' — '.join(uniq[:2])
        if code: head += ' (' + code + ')'
        return cap(head)

    # 3) Τίτλος διαδικασίας/εξαρτήματος Alfa eLearn στις πρώτες γραμμές
    for l in top[:8]:
        m = ALFA_PROC.match(l)
        if m and sum(1 for c in m.group(1) if c.isalpha()) >= 4:
            return cap(clean(m.group(1)).capitalize())
    for l in top[:4]:
        m = ALFA_COMP.match(l)
        if m and sum(1 for c in m.group(1) if c.isalpha()) >= 4:
            return cap(clean(m.group(1)))

    return ''

def cap(s, limit=80):
    s = clean(s)
    if len(s) <= limit: return s
    return s[:limit].rsplit(' ', 1)[0].rstrip(' —-') + '…'

def page_texts_heads(pdf):
    out = subprocess.run(['pdftotext', '-enc', 'UTF-8', pdf, '-'], capture_output=True, check=True).stdout.decode('utf-8', 'replace')
    raw = out.split('\f')
    if raw and not raw[-1].strip(): raw.pop()
    pages, heads, last = [], [], ''
    for p in raw:
        pages.append(re.sub(r'\s+', ' ', p).strip())
        h = page_head(p.split('\n'))
        if h: last = h
        heads.append(last)  # carry-forward τελευταίας ενότητας εντός manual
    return pages, heads

def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    manuals = []
    for pdf in sorted(glob.glob(os.path.join(root, 'manuals', '*.pdf'))):
        name = os.path.splitext(os.path.basename(pdf))[0]
        title, group = title_group(name)
        pages, heads = page_texts_heads(pdf)
        manuals.append({'id': name, 'title': title, 'group': group,
                        'file': 'manuals/' + os.path.basename(pdf), 'pages': pages, 'heads': heads})
        covered = sum(1 for h in heads if h)
        print(name, len(pages), 'σελίδες, τίτλος ενότητας σε', covered, file=sys.stderr)
    with open(os.path.join(root, 'manuals', 'search-index.json'), 'w', encoding='utf-8') as f:
        json.dump({'v': 2, 'manuals': manuals}, f, ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main()
