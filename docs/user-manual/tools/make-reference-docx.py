"""Builds reference.docx: the Word styles (fonts, colours, tables) for the manual.

Run once after changing styles:  python3 make-reference-docx.py
Needs pandoc and python-docx.
"""
import subprocess
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor, Cm

HERE = Path(__file__).parent
OUT = HERE / "reference.docx"

DARK_GREEN = RGBColor(0x1C, 0x3D, 0x1C)
GREEN = RGBColor(0x15, 0x80, 0x3D)
GREY = RGBColor(0x55, 0x5F, 0x55)

subprocess.run(["pandoc", "-o", str(OUT), "--print-default-data-file", "reference.docx"], check=True)
doc = Document(OUT)


class _Styles:
    """Look styles up by their visible name (python-docx lowercases built-in ones)."""

    def __init__(self, styles):
        self._by_name = {s.name: s for s in styles}

    def __getitem__(self, name):
        return self._by_name[name]

    def __contains__(self, name):
        return name in self._by_name


st = _Styles(doc.styles)

def font(style, size=None, color=None, bold=None, name="Calibri"):
    s = st[style]
    s.font.name = name
    rpr = s.element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts"); rpr.append(rfonts)
    for attr in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rfonts.set(qn(attr), name)
    for attr in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
        if rfonts.get(qn(attr)) is not None:
            del rfonts.attrib[qn(attr)]
    if size: s.font.size = Pt(size)
    if color is not None: s.font.color.rgb = color
    if bold is not None: s.font.bold = bold
    return s

for name in ("Normal", "Body Text", "First Paragraph", "Compact"):
    if name in st:
        font(name, 11)
        st[name].paragraph_format.space_after = Pt(6)
        st[name].paragraph_format.line_spacing = 1.15

font("Title", 30, DARK_GREEN, True)
font("Subtitle", 16, GREEN, False)
font("Date", 11, GREY)
font("Heading 1", 20, DARK_GREEN, True).paragraph_format.space_before = Pt(18)
font("Heading 2", 14, GREEN, True).paragraph_format.space_before = Pt(14)
font("Heading 3", 12, DARK_GREEN, True)
for name in ("Image Caption", "Table Caption"):
    if name in st:
        s = font(name, 9.5, GREY)
        s.font.italic = True
        s.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
        s.paragraph_format.space_after = Pt(12)
if "Captioned Figure" in st:
    st["Captioned Figure"].paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    st["Captioned Figure"].paragraph_format.keep_with_next = True
if "Block Text" in st:
    s = font("Block Text", 10.5, DARK_GREEN)
    s.paragraph_format.left_indent = Cm(0.6)
    ppr = s.element.get_or_add_pPr()
    shd = OxmlElement("w:shd"); shd.set(qn("w:val"), "clear"); shd.set(qn("w:fill"), "EAF5EC"); ppr.append(shd)

# Table style: light green header row and thin borders.
tbl = st["Table"].element
tblPr = tbl.find(qn("w:tblPr"))
if tblPr is None:
    tblPr = OxmlElement("w:tblPr"); tbl.append(tblPr)
borders = OxmlElement("w:tblBorders")
for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
    b = OxmlElement(f"w:{edge}")
    b.set(qn("w:val"), "single"); b.set(qn("w:sz"), "4"); b.set(qn("w:color"), "C9D6C9")
    borders.append(b)
tblPr.append(borders)
mar = OxmlElement("w:tblCellMar")
for edge in ("top", "bottom", "left", "right"):
    m = OxmlElement(f"w:{edge}"); m.set(qn("w:w"), "80"); m.set(qn("w:type"), "dxa"); mar.append(m)
tblPr.append(mar)
for old in tbl.findall(qn("w:tblStylePr")):
    tbl.remove(old)
first = OxmlElement("w:tblStylePr"); first.set(qn("w:type"), "firstRow")
rpr = OxmlElement("w:rPr"); b = OxmlElement("w:b"); rpr.append(b); first.append(rpr)
tcpr = OxmlElement("w:tcPr"); shd = OxmlElement("w:shd")
shd.set(qn("w:val"), "clear"); shd.set(qn("w:fill"), "DCEFE0"); tcpr.append(shd); first.append(tcpr)
tbl.append(first)

# A4 page, 2 cm margins.
for section in doc.sections:
    section.page_width, section.page_height = Cm(21), Cm(29.7)
    for side in ("left_margin", "right_margin", "top_margin", "bottom_margin"):
        setattr(section, side, Cm(2))

doc.save(OUT)
print(f"wrote {OUT}")
