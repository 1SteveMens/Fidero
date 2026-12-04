"""Active content in uploaded PDFs (FR-EVD-005; 02 section 6.6).

A PDF is refused when it holds JavaScript, a Launch action or an embedded file.
These show up as PDF names in dictionaries: /JS, /JavaScript, /Launch,
/EmbeddedFile, /EmbeddedFiles and /EF. An /OpenAction or /AA that runs
JavaScript always points to a dictionary holding /S /JavaScript and /JS, so it
is caught there, wherever that dictionary sits.

Stream data is binary, and compressed bytes can spell /JS by chance, so the
names are read everywhere except inside stream data. Stream data is passed
over only when it is plainly stream data:

- the keyword `stream` follows a dictionary, outside strings and comments;
- the data holds no indirect object header (`12 0 obj`), so no object can be
  hidden there for a reader that follows the cross-reference table;
- an object stream (PDF 1.5 and later, /Type /ObjStm) holds whole objects, so
  it is decoded and read like the rest of the file. One that cannot be decoded
  is refused, because it cannot be shown to be free of active content.

Names are read after `#xx` escapes are undone, so /J#53 is /JS. Names inside
strings and comments are read too: a reader never runs them, but reading them
costs only a rare false refusal, and skipping them would let a file that
confuses this parser hide a name from it.
"""
import base64
import re
import zlib

ACTIVE_NAMES = frozenset({b"JS", b"JavaScript", b"Launch", b"EmbeddedFile", b"EmbeddedFiles", b"EF"})
MAX_DECODED = 64 * 1024 * 1024  # bytes per object stream, against decompression bombs (assumption)

_WS = b"\x00\t\n\x0c\r "
_WS_CLASS = rb"\x00\t\n\x0c\r "
_REGULAR = rb"[^\x00\t\n\x0c\r ()<>\[\]{}/%]"
_TOKEN = re.compile(
    rb"(?P<ws>[" + _WS_CLASS + rb"]+)"
    rb"|(?P<comment>%[^\r\n]*)"
    rb"|(?P<dopen><<)|(?P<dclose>>>)"
    rb"|(?P<hex><[^>]*>?)"
    rb"|(?P<name>/" + _REGULAR + rb"*)"
    rb"|(?P<punct>[\[\]{}])"
    rb"|(?P<str>\()"
    rb"|(?P<word>" + _REGULAR + rb"+)"
    rb"|(?P<other>.)",
    re.DOTALL,
)
_NAME = re.compile(rb"/(" + _REGULAR + rb"*)")
_HEX_ESCAPE = re.compile(rb"#([0-9A-Fa-f]{2})")
_OBJ_HEADER = re.compile(rb"\d+[" + _WS_CLASS + rb"]+\d+[" + _WS_CLASS + rb"]+obj(?!" + _REGULAR + rb")")
_STRING_STOP = re.compile(rb"[\\()]")
_INT = re.compile(rb"[+-]?\d+")
_REF = object()

READ, PASS, ACTIVE, UNREADABLE = "read", "pass", "active", "unreadable"


def problem(data: bytes) -> str | None:
    """`pdf_active_content`, `pdf_unreadable` (an object stream that cannot be decoded) or None."""
    return _scan(data, nested=False)


def _name(raw: bytes) -> bytes:
    return _HEX_ESCAPE.sub(lambda m: bytes([int(m.group(1), 16)]), raw)


class _Name(bytes):
    pass


def _scan(data: bytes, *, nested: bool) -> str | None:
    passed = []  # (start, end) of stream data not read for names
    toks = []  # tokens since the last obj, endobj or stream, to read a stream's dictionary
    i, n = 0, len(data)
    while i < n:
        m = _TOKEN.match(data, i)
        kind = m.lastgroup
        if kind == "str":
            i = _end_of_string(data, i)
            toks.append(("str", None))
            continue
        i = m.end()
        if kind in ("ws", "comment"):
            continue
        value = m.group()
        if kind == "name":
            toks.append(("name", _Name(_name(value[1:]))))
        elif kind == "word" and value in (b"obj", b"endobj"):
            toks = []
        elif kind == "word" and value == b"stream":
            verdict, start, end, resume = _stream(data, i, toks, nested)
            toks = []
            if verdict == ACTIVE:
                return "pdf_active_content"
            if verdict == UNREADABLE:
                return "pdf_unreadable"
            if verdict == PASS:
                passed.append((start, end))
                i = resume
        else:
            toks.append((kind, value))
    visible = data
    if passed:
        pieces, last = [], 0
        for start, end in passed:
            pieces.append(data[last:start])
            last = end
        pieces.append(data[last:])
        visible = b" ".join(pieces)
    if any(_name(m.group(1)) in ACTIVE_NAMES for m in _NAME.finditer(visible)):
        return "pdf_active_content"
    return None


def _end_of_string(data: bytes, i: int) -> int:
    """`i` is at the opening parenthesis of a literal string; returns the index after its closing one."""
    depth = 0
    while True:
        m = _STRING_STOP.search(data, i)
        if m is None:
            return len(data)
        c, i = m.group(), m.end()
        if c == b"\\":
            i += 1
        elif c == b"(":
            depth += 1
        else:
            depth -= 1
            if depth == 0:
                return i


def _stream(data: bytes, i: int, toks: list, nested: bool):
    """Called with `i` just after the keyword `stream`. Returns (verdict, data start, data end, resume index)."""
    if not toks or toks[-1][0] != "dclose":
        return READ, i, i, i  # not a stream: no dictionary before it
    depth, k = 0, len(toks) - 1
    while k >= 0:
        depth += {"dclose": 1, "dopen": -1}.get(toks[k][0], 0)
        if depth == 0:
            break
        k -= 1
    dict_toks = toks[max(k, 0):]
    names = {v for kind, v in dict_toks if kind == "name"}
    object_stream = b"ObjStm" in names or b"First" in names
    try:
        d, _ = _value(dict_toks, 0)
        if not isinstance(d, dict):
            raise TypeError("not a dictionary")
    except (IndexError, TypeError, ValueError):
        return (UNREADABLE if object_stream else READ), i, i, i

    start = i
    if data.startswith(b"\r\n", start):
        start += 2
    elif data[start:start + 1] in (b"\n", b"\r"):
        start += 1
    end = None
    length = d.get(b"Length")
    if type(length) is int and length >= 0 and data[start + length:start + length + 64].lstrip(_WS).startswith(
            b"endstream"):
        end = start + length
    if end is None:
        end = data.find(b"endstream", start)
        if end < 0:
            return (UNREADABLE if object_stream else READ), i, i, i
    body = data[start:end]
    if _OBJ_HEADER.search(body):
        return READ, i, i, i  # an object may hide here: read it all
    if object_stream:
        decoded = None if nested else _decode(body, d)
        if decoded is None:
            return UNREADABLE, i, i, i
        found = _scan(decoded, nested=True)
        if found:
            return (ACTIVE if found == "pdf_active_content" else UNREADABLE), i, i, i
    resume = data.find(b"endstream", end) + len(b"endstream")
    return PASS, start, end, resume


def _value(toks: list, k: int):
    """A small reader for one PDF object in a token list. Returns (value, next index)."""
    kind, v = toks[k]
    if kind == "dopen":
        d, k = {}, k + 1
        while toks[k][0] != "dclose":
            if toks[k][0] != "name":
                raise ValueError("dictionary key is not a name")
            key = bytes(toks[k][1])
            d[key], k = _value(toks, k + 1)
        return d, k + 1
    if kind == "punct" and v == b"[":
        out, k = [], k + 1
        while toks[k] != ("punct", b"]"):
            item, k = _value(toks, k)
            out.append(item)
        return out, k + 1
    if kind == "word":
        if _INT.fullmatch(v):
            if k + 2 < len(toks) and toks[k + 1][0] == "word" and _INT.fullmatch(toks[k + 1][1]) \
                    and toks[k + 2] == ("word", b"R"):
                return _REF, k + 3
            return int(v), k + 1
        return v, k + 1
    if kind in ("name", "str", "hex"):
        return v, k + 1
    raise ValueError(f"unexpected {kind}")


def _decode(body: bytes, d: dict) -> bytes | None:
    """Undo the stream's filters. None when a filter or its parameters are not supported."""
    filters = d.get(b"Filter")
    if filters is None:
        filters = []
    elif isinstance(filters, _Name):
        filters = [filters]
    if not isinstance(filters, list) or not all(isinstance(f, _Name) for f in filters):
        return None
    parms = d.get(b"DecodeParms")
    parms = parms if isinstance(parms, list) else [parms]
    if any(p not in (None, b"null", {}) for p in parms):
        return None  # predictors and other parameters are not supported in object streams
    out = body
    try:
        for f in filters:
            if f in (b"FlateDecode", b"Fl"):
                z = zlib.decompressobj()
                out = z.decompress(out, MAX_DECODED)
                if z.unconsumed_tail:
                    return None
            elif f in (b"ASCIIHexDecode", b"AHx"):
                hexdigits = bytes(c for c in out.split(b">", 1)[0] if c not in _WS)
                out = bytes.fromhex((hexdigits + b"0" * (len(hexdigits) % 2)).decode("ascii"))
            elif f in (b"ASCII85Decode", b"A85"):
                text = bytes(c for c in out.split(b"~>", 1)[0] if c not in _WS)
                out = base64.a85decode(text[2:] if text.startswith(b"<~") else text)
            else:
                return None
            if len(out) > MAX_DECODED:
                return None
    except (zlib.error, ValueError):
        return None
    return out
