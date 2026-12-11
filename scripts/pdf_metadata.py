#!/usr/bin/env python3
"""
Add document language, display metadata and full XMP (incl. PDF/UA-1 id) to the
CV PDF without disturbing the existing structure tree or page content.

This is a *metadata-only* rewrite: pikepdf opens the file, patches the catalog,
Info dictionary and adds a /Metadata stream, then saves with a fresh xref table.

Usage:
    python3 scripts/pdf_metadata.py public/JoshuaDolor.pdf

Requires: pikepdf  (pip install pikepdf)
"""
import sys
from pathlib import Path

try:
    import pikepdf
    from pikepdf import Dictionary, Name, String
except ImportError:  # pragma: no cover
    sys.exit("pikepdf is required: pip install pikepdf")

TITLE = "Joshua Dolor — Curriculum Vitae"
CREATOR = "Joshua Dolor"
LANG = "en-US"

XMP = """<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:pdf="http://ns.adobe.com/pdf/1.3/"
    xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/"
    xmlns:xmp="http://ns.adobe.com/xap/1.0/"
    xmlns:xmpMM="http://ns.adobe.com/xap/1.0/mm/">
   <dc:title>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">{title}</rdf:li>
    </rdf:Alt>
   </dc:title>
   <dc:creator>
    <rdf:Seq>
     <rdf:li>{creator}</rdf:li>
    </rdf:Seq>
   </dc:creator>
   <dc:description>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">Curriculum Vitae — senior web engineer who ships with AI.</rdf:li>
    </rdf:Alt>
   </dc:description>
   <dc:language>
    <rdf:Bag>
     <rdf:li>{lang}</rdf:li>
    </rdf:Bag>
   </dc:language>
   <pdf:Producer>{producer}</pdf:Producer>
   <pdfuaid:part>1</pdfuaid:part>
   <xmp:CreatorTool>{creator}</xmp:CreatorTool>
   <xmp:MetadataDate>{date}</xmp:MetadataDate>
   <xmpMM:DocumentID>uuid:8b6f0a2e-jd-cv-4a1c-9d6e-portfolio0001</xmpMM:DocumentID>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>"""


def main(path: Path) -> None:
    pdf = pikepdf.open(path, allow_overwriting_input=True)

    # Catalog: document language + XMP metadata pointer.
    pdf.Root.Lang = String(LANG)
    # Keep structure tagging information intact; do not touch /StructTreeRoot.
    pdf.Root.MarkInfo = pdf.Root.get(
        "/MarkInfo", Dictionary(Type=Name.MarkInfo, Marked=True)
    )

    info = pdf.docinfo
    producer = str(info.get("/Producer", "")) or "pikepdf"
    info["/Title"] = String(TITLE)
    info["/Author"] = String(CREATOR)
    info["/Creator"] = String(CREATOR)
    info["/Subject"] = String("Curriculum Vitae — senior web engineer")
    info["/Lang"] = String(LANG)

    xmp = XMP.format(
        title=TITLE,
        creator=CREATOR,
        lang=LANG,
        producer=producer,
        date="2026-12-10T00:00:00Z",
    )
    stream = pikepdf.Stream(pdf, xmp.encode("utf-8"))
    stream.Type = Name.Metadata
    stream.Subtype = Name.XML
    pdf.Root.Metadata = pdf.make_indirect(stream)

    pdf.save(path, linearize=False, fix_metadata_version=True)
    print(f"updated {path}: /Lang={LANG}, XMP + pdfuaid:part=1 embedded")


if __name__ == "__main__":
    target = Path(sys.argv[1] if len(sys.argv) > 1 else "public/JoshuaDolor.pdf")
    main(target)
