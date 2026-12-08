"""Small helpers for words shown to people."""


def plural(n: int, one: str, many: str | None = None) -> str:
    """'1 document', '3 documents'; pass `many` for irregular words ('1 child', '2 children')."""
    return f"{n} {one if n == 1 else (many or one + 's')}"
