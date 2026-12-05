"""locale/*/LC_MESSAGES/django.po → django.mo بدون نیاز به GNU gettext.

    python scripts/compile_messages.py          # می‌سازد
    python scripts/compile_messages.py --check  # اگر .mo کهنه باشد خطا می‌دهد
"""
import ast
import pathlib
import struct
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1] / "src/kashi_persian/django/locale"


def parse_po(text: str) -> dict:
    out, key, cur = {}, None, {}
    for line in text.splitlines() + [""]:
        line = line.strip()
        if line.startswith("msgid "):
            if "msgstr" in cur:
                out[cur["msgid"]] = cur["msgstr"]
            cur, key = {"msgid": ast.literal_eval(line[6:])}, "msgid"
        elif line.startswith("msgstr "):
            cur["msgstr"], key = ast.literal_eval(line[7:]), "msgstr"
        elif line.startswith('"') and key:
            cur[key] += ast.literal_eval(line)
        elif not line and "msgstr" in cur:
            out[cur["msgid"]] = cur["msgstr"]
            cur, key = {}, None
    return out


def build_mo(messages: dict) -> bytes:
    keys = sorted(messages)
    ids = [k.encode() for k in keys]
    strs = [messages[k].encode() for k in keys]
    n = len(keys)
    ko, vo = 7 * 4, 7 * 4 + n * 8
    data_start = vo + n * 8
    id_blob = b"".join(i + b"\0" for i in ids)
    str_blob = b"".join(s + b"\0" for s in strs)
    k_table, pos = [], data_start
    for i in ids:
        k_table += [len(i), pos]
        pos += len(i) + 1
    v_table = []
    for s in strs:
        v_table += [len(s), pos]
        pos += len(s) + 1
    header = struct.pack("Iiiiiii", 0x950412DE, 0, n, ko, vo, 0, 0)
    return header + struct.pack(f"{2 * n}i", *k_table) + struct.pack(f"{2 * n}i", *v_table) + id_blob + str_blob


def main() -> int:
    stale = False
    for po in ROOT.glob("*/LC_MESSAGES/django.po"):
        mo = po.with_suffix(".mo")
        data = build_mo(parse_po(po.read_text(encoding="utf-8")))
        if "--check" in sys.argv:
            if not mo.exists() or mo.read_bytes() != data:
                print(f"{mo} is stale: run python scripts/compile_messages.py")
                stale = True
        else:
            mo.write_bytes(data)
            print(f"wrote {mo}")
    return 1 if stale else 0


if __name__ == "__main__":
    sys.exit(main())
