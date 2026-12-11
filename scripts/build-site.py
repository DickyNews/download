"""Publish only browser assets, never source tooling."""
from pathlib import Path
import shutil, json
root=Path(__file__).resolve().parent.parent
dist=root/"dist"
if dist.exists():shutil.rmtree(dist)
dist.mkdir()
manifest=json.loads((root/"contracts/assets.json").read_text())
files=set(manifest)|{"robots.txt","sitemap.xml"}
for entry in manifest.values():files.update([entry["css"],*entry["js"]])
for file in sorted(files):
    target=dist/file;target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(root/file,target)
(dist/".nojekyll").touch()
print("PASS: staged",len(files),"public files; no workflows, source tools or tests")
