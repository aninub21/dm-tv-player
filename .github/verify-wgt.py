"""Check widget contents and XML signatures, without assuming Samsung device trust."""
from pathlib import Path
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
import zipfile

author = "author-signature.xml"
distributor = "signature1.xml"
ds = "{http://www.w3.org/2000/09/xmldsig#}"

with zipfile.ZipFile(sys.argv[1]) as original, zipfile.ZipFile(sys.argv[2]) as signed, tempfile.TemporaryDirectory() as folder:
    files = set(original.namelist())
    expected = files | {author, distributor}
    if sorted(signed.namelist()) != sorted(expected):
        raise ValueError(signed.namelist())
    for name in expected:
        data = signed.read(name)
        if name in files and data != original.read(name):
            raise ValueError("Payload changed: " + name)
        Path(folder, name).write_bytes(data)
    for name in (author, distributor):
        raw = signed.read(name)
        if b'<!DOCTYPE' in raw:
            raise ValueError("Unexpected DTD")
        root = ET.fromstring(raw)
        refs = [el.attrib['URI'] for el in root.findall(ds+'SignedInfo/'+ds+'Reference')]
        print(name, refs, flush=True)
        required = files if name == author else files | {author}
        if {uri for uri in refs if not uri.startswith('#')} != required:
            raise ValueError("Incorrect signature coverage")
        # Check signature math and every digest using the embedded certificate.
        # SDK development certificates are not in the runner's OS trust store.
        subprocess.run(["xmlsec1", "--verify", "--insecure", "--id-attr:Id", "Object", name],
                       cwd=folder, check=True)
    print("Both XML signatures verified. Payload matches the unsigned WGT.")
