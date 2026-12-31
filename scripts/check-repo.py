"""Periksa tautan Markdown lokal dan berkas privat yang masuk indeks Git."""

from pathlib import Path
from urllib.parse import unquote, urlsplit
import os
import re
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r"!?\[[^]\n]*\]\(([^()\s]+)(?:\s+\"[^\"]*\")?\)")
FENCES = re.compile(r"(?ms)^(~~~+|\x60{3,})[^\n]*\n.*?^\1\s*$")


def sensitive(file):
    name = file.name.lower()
    return (
        name == ".env"
        or (name.startswith(".env.") and not name.endswith(".example"))
        or name.endswith((".dump", ".sqlite", ".sqlite3", ".pfx", ".p12", ".key"))
        or name in {"id_rsa", "id_ed25519", "auth.json", "runadapt.local.md"}
        or "backups" in file.parts
        or file.as_posix().startswith(("deploy/vm-frontend/site/", "frontend/out/"))
    )


def main():
    names = subprocess.check_output(
        ["git", "ls-files", "-z"], cwd=ROOT, encoding="utf8"
    ).split("\0")
    files = {Path(n) for n in names if n}
    dirs = {parent for f in files for parent in f.parents}
    problems = []
    count = 0

    for file in sorted(files):
        if sensitive(file):
            problems.append(f"{file}: keluarkan data privat atau hasil build dari Git")
            continue
        if file.suffix.lower() != ".md":
            continue
        path = ROOT / file
        if not path.is_file():
            problems.append(f"{file}: berkas yang dilacak hilang")
            continue
        body = FENCES.sub("", path.read_text(encoding="utf-8-sig"))
        for target in LINK.findall(body):
            parts = urlsplit(target)
            if parts.scheme or parts.netloc or not parts.path:
                continue
            count += 1
            dest = Path(os.path.normpath(file.parent / unquote(parts.path)))
            if dest not in files and dest not in dirs:
                problems.append(f"{file}: tujuan lokal tidak dilacak Git: {dest}")

    for problem in problems:
        print(problem, file=sys.stderr)
    print(f"{len(files)} berkas Git, {count} tautan lokal, {len(problems)} masalah")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
