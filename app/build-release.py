"""Package only distributable DM-tv files. Signing is performed on the user's device."""
from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256
import re

root = Path(__file__).resolve().parent
out = root / "dist"
out.mkdir(exist_ok=True)
version = ElementTree.parse(root / "tv/config.xml").getroot().get("version", "")
if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version):
    raise ValueError("Expected a numeric three-part widget version")
tag = "v" + (version[:-4] if version.endswith(".0.0") else version)
wgt = out / ("DM-tv-" + tag + "-unsigned.wgt")
bundle = out / ("DM-tv-" + tag + ".zip")
files = ["app.js", "config.xml", "icon.png", "index.html", "style.css"]

def pack(target, entries):
    with ZipFile(target, "w") as z:
        for name, path in entries:
            if path.is_symlink() or not path.resolve().is_relative_to(root):
                raise ValueError(name)
            info = ZipInfo(name, (2020, 1, 1, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            z.writestr(info, path.read_bytes(), compress_type=ZIP_DEFLATED)
    with ZipFile(target) as z:
        if z.testzip() is not None:
            raise ValueError("Corrupt archive")

pack(wgt, [(f, root / "tv" / f) for f in files])
extras = ["README.txt", "github/index.html", "player.html", "pairing.py",
          "test_pair.py", "host.py", "Start-TV.cmd", "RELEASE.md", "build-release.py"]
extras += [p.name for p in sorted(root.glob("test-*.js"))]
pack(bundle, [(wgt.name, wgt)] + [("tv/" + f, root / "tv" / f) for f in files]
     + [(f, root / f) for f in extras])
(out / "version").write_text(tag + "\n")
(out / "SHA256SUMS.txt").write_text("".join(
    sha256(p.read_bytes()).hexdigest() + "  " + p.name + "\n" for p in (wgt, bundle)))
