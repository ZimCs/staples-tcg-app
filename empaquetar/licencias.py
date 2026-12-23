"""Uso: python empaquetar/licencias.py SALIDA. Reúne las licencias de lo que va dentro del ejecutable."""
import sys
from importlib.metadata import distribution
from pathlib import Path

PAQUETES = ["pywebview", "bottle", "proxy_tools", "typing_extensions", "pythonnet", "clr_loader", "cffi", "pycparser", "pyinstaller"]

partes = [("Python", (Path(sys.base_prefix) / "LICENSE.txt").read_text("utf-8"))]
for nombre in PAQUETES:
    d = distribution(nombre)
    textos = [f.read_text("utf-8") for f in d.files if ".dist-info" in str(f) and f.name.upper().startswith(("LICENSE", "COPYING"))]
    partes.append((f"{nombre} {d.version}", "\n".join(textos) or f"{d.metadata['License'] or 'Ver'} {d.metadata['Home-page'] or ''}"))
Path(sys.argv[1]).write_text("\n\n".join(f"{'=' * 70}\n{titulo}\n{'=' * 70}\n{texto}" for titulo, texto in partes), "utf-8")
