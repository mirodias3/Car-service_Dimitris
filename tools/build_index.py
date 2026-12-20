#!/usr/bin/env python3
"""Φτιάχνει manuals/search-index.json από το κείμενο (OCR) των PDF στον φάκελο manuals/.
Χρήση:  python3 tools/build_index.py      (χρειάζεται το pdftotext από το poppler-utils)"""
import glob, json, os, re, subprocess, sys

def title_group(name):
    m = re.match(r'celica-vol(\d+)', name)
    if m: return 'Celica · Τόμος ' + m.group(1), 'Celica'
    m = re.match(r'rav4-manual-part(\d+)([ab]?)', name)
    if m: return 'RAV4 · Μέρος ' + m.group(1) + m.group(2), 'RAV4'
    m = re.match(r'alfa-147-elearn-vol(\d+)', name)
    if m: return 'Alfa 147 · Τόμος ' + m.group(1), 'Alfa 147'
    return name, 'Άλλα'

def page_texts(pdf):
    out = subprocess.run(['pdftotext', '-enc', 'UTF-8', pdf, '-'], capture_output=True, check=True).stdout.decode('utf-8', 'replace')
    pages = out.split('\f')
    if pages and not pages[-1].strip(): pages.pop()
    return [re.sub(r'\s+', ' ', p).strip() for p in pages]

def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    manuals = []
    for pdf in sorted(glob.glob(os.path.join(root, 'manuals', '*.pdf'))):
        name = os.path.splitext(os.path.basename(pdf))[0]
        title, group = title_group(name)
        pages = page_texts(pdf)
        manuals.append({'id': name, 'title': title, 'group': group, 'file': 'manuals/' + os.path.basename(pdf), 'pages': pages})
        print(name, len(pages), 'σελίδες', file=sys.stderr)
    with open(os.path.join(root, 'manuals', 'search-index.json'), 'w', encoding='utf-8') as f:
        json.dump({'v': 1, 'manuals': manuals}, f, ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main()
