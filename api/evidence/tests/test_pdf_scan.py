"""FR-EVD-005: active content in PDFs is refused, stream data that spells a name by chance is not."""
import base64
import hashlib
import re
import zlib

import pytest

from core.errors import Invalid
from evidence import services
from evidence.models import Evidence

# 640 bytes of 16-colour pixels (no "/" among them), compressed with zlib level 9. The Huffman-coded output
# happens to hold the bytes "/JS" followed by a delimiter, which the old raw-byte regex refused.
IMAGE_STREAM = base64.b64decode(
    "eNoVkkkSACEIA7/OqoAsXx7Gk2UFTBqGE44doeoDlEDKaPcQdB6Xev5GEW7ruWjngrP6vVes2p+aqKMgM2pYDU4ghnC4ZD6JAnBNvWNN4Qb1mO"
    "cNIwFXcqr44wNxJemUgHvJwHbqkHPCdFAhQo+nOZT1A3xlCTrUhZK9B14arLwgbxOE3PRrWuiEWbNNpqKCX5c8I96IOAOwDwLKty9KU55SpWyA"
    "xDlxtiiv4m1cPyJn5OC7NuxVS6OdWfIuuHy1HB49hMbLsq2fy1trNKx9G3qhbF7F9WSXR7piQ22e0JRqw5JD0b1l4Qv7IRmB4EhwGk1qEj2hZf"
    "1f+wfDDsQZrfXmHA1/F7QJTUpwWXr2zkiKH1P7ydW7RE4keI/qRU/M+5Jph3KaiaOJC8b24wjYIEmPimejtql2ly7HTODYKjVo5aO9+5NXjp6x"
    "fzks2ruXw8p3Ro8MVkqDjN4Yu2WF7BPilefmB7k/UsE="
)
OLD_RULE = re.compile(rb"/(JavaScript|JS|Launch|EmbeddedFile)\b")


def _stream(dictionary: bytes, data: bytes) -> bytes:
    return b"<< " + dictionary + b" /Length %d >>\nstream\n" % len(data) + data + b"\nendstream"


def _pdf(*objects: bytes, root_extra: bytes = b"") -> bytes:
    """A small PDF with a correct cross-reference table. Object 1 is the catalog, 2 the page tree, 3 the page;
    `objects` are numbered from 4."""
    bodies = [
        b"<< /Type /Catalog /Pages 2 0 R " + root_extra + b">>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im1 4 0 R >> >> >>",
        *objects,
    ]
    out = bytearray(b"%PDF-1.7\n%\xe2\xe3\xcf\xd3\n")
    offsets = []
    for n, body in enumerate(bodies, start=1):
        offsets.append(len(out))
        out += b"%d 0 obj\n" % n + body + b"\nendobj\n"
    xref = len(out)
    out += b"xref\n0 %d\n0000000000 65535 f \n" % (len(bodies) + 1)
    out += b"".join(b"%010d 00000 n \n" % o for o in offsets)
    out += b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (len(bodies) + 1, xref)
    return bytes(out)


IMAGE = _stream(b"/Type /XObject /Subtype /Image /Width 32 /Height 20 /ColorSpace /DeviceGray "
                b"/BitsPerComponent 8 /Filter /FlateDecode", IMAGE_STREAM)
JS_ACTION = b"<< /S /JavaScript /JS (app.alert('hi')) >>"


def _objstm(objects: list[bytes], **kw) -> bytes:
    """An object stream (PDF 1.5) holding `objects`, numbered from 10."""
    header, body = [], b""
    for n, obj in enumerate(objects, start=10):
        header.append(b"%d %d" % (n, len(body)))
        body += obj + b"\n"
    head = b" ".join(header) + b"\n"
    raw = head + body
    data = kw.get("encode", lambda b: zlib.compress(b))(raw)
    filt = kw.get("filter", b"/Filter /FlateDecode")
    return _stream(b"/Type /ObjStm /N %d /First %d " % (len(objects), len(head)) + filt, data)


def problem(data):
    return services.content_problem(data, "application/pdf")


# --------------------------------------------------------------------------- what the user asked for

def test_compressed_stream_that_spells_js_is_accepted(gh, people):
    """The 4 December 2026 seed failure: compressed bytes can hold "/JS" by chance. Such a PDF is stored."""
    assert zlib.decompress(IMAGE_STREAM) and b"/" not in zlib.decompress(IMAGE_STREAM)
    pdf = _pdf(IMAGE)
    assert OLD_RULE.search(pdf), "the sample no longer spells /JS in its stream; pick another"
    assert problem(pdf) is None
    ev = services.store(data=pdf, country=gh, uploaded_by=people["client"], content_type="application/pdf")
    assert ev.scan_status == "clean"


def test_js_action_in_a_dictionary_is_refused(gh, people):
    pdf = _pdf(IMAGE, b"<< /S /JavaScript /JS (app.alert(1)) >>", root_extra=b"/OpenAction 5 0 R ")
    with pytest.raises(Invalid) as e:
        services.store(data=pdf, country=gh, uploaded_by=people["client"], content_type="application/pdf")
    assert e.value.extra["reason"] == "pdf_active_content"
    assert not Evidence.objects.filter(sha256=hashlib.sha256(pdf).hexdigest()).exists()


@pytest.mark.parametrize("action", [
    b"<< /S /JavaScript /J#53 (app.alert(1)) >>",
    b"<< /S /Java#53cript /#4A#53 (app.alert(1)) >>",
    b"<< /S /#4Cau#6Ech /F (cmd.exe) >>",
])
def test_hex_escaped_names_are_refused(action):
    assert problem(_pdf(action, root_extra=b"/OpenAction 4 0 R ")) == "pdf_active_content"


# --------------------------------------------------------------------------- more ways active content can sit

@pytest.mark.parametrize("pdf", [
    _pdf(IMAGE, root_extra=b"/AA << /WC " + JS_ACTION + b" >> "),
    _pdf(IMAGE, b"<< /S /Launch /F (calc.exe) >>", root_extra=b"/OpenAction 5 0 R "),
    _pdf(_stream(b"/Type /EmbeddedFile", b"MZ payload"), root_extra=b"/Names << /EmbeddedFiles << /Names "
         b"[(a.exe) << /Type /Filespec /F (a.exe) /EF << /F 4 0 R >> >>] >> >> "),
    _pdf(_stream(b"", b"payload"), b"<< /Type /Filespec /F (a.exe) /EF << /F 4 0 R >> >>"),
], ids=["aa-javascript", "launch", "embedded-file", "filespec-ef"])
def test_other_active_content_is_refused(pdf):
    assert problem(pdf) == "pdf_active_content"


def test_js_inside_a_compressed_object_stream_is_refused():
    assert problem(_pdf(IMAGE, _objstm([JS_ACTION]), root_extra=b"/OpenAction 10 0 R ")) == "pdf_active_content"


def test_js_inside_an_ascii85_flate_object_stream_is_refused():
    pdf = _pdf(_objstm([JS_ACTION], encode=lambda b: base64.a85encode(zlib.compress(b)) + b"~>",
                       filter=b"/Filter [/ASCII85Decode /FlateDecode]"))
    assert problem(pdf) == "pdf_active_content"


def test_clean_object_stream_is_accepted():
    pdf = _pdf(IMAGE, _objstm([b"<< /Title (Receipt) /Producer (Tenmina) >>", b"[0 0 595 842]"]))
    assert problem(pdf) is None


def test_object_stream_that_cannot_be_decoded_is_refused():
    pdf = _pdf(_objstm([JS_ACTION], encode=lambda b: b"\x00" * 40))
    assert problem(pdf) == "pdf_unreadable"


def test_object_hidden_in_stream_data_is_still_read():
    """Stream data with an object header inside is read, because a reader that follows the cross-reference
    table could parse an object there."""
    hidden = b"9 0 obj " + JS_ACTION + b" endobj"
    assert problem(_pdf(_stream(b"/Filter /FlateDecode", hidden))) == "pdf_active_content"


def test_fake_stream_keyword_in_a_string_hides_nothing():
    pdf = _pdf(b"<< /Title (>> stream\n) " + b"/OpenAction " + JS_ACTION + b" /X (endstream) >>")
    assert problem(pdf) == "pdf_active_content"


def test_names_that_only_start_like_active_ones_are_accepted():
    assert problem(_pdf(IMAGE, b"<< /JSON (x) /Launcher 1 /EmbeddedFileName (y) >>")) is None


def test_release_instruction_pdfs_are_accepted():
    """The generated bank instruction PDFs that the test seed stores pass the scanner."""
    import json

    from escrow.pdf import render

    for i in range(20):
        doc = {"kind": "release", "instruction_id": f"ins-{i}", "escrow_reference": f"ESC-{i:05d}",
               "currency": "GHS", "amount": f"{i * 1234}.00", "payee": {"name": "Accra Academy", "bank": "Bank"}}
        assert problem(render(json.dumps(doc).encode(), document_sha256=f"{i:064x}")) is None
