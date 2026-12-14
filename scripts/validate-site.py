"""Preserve legacy behavior and verify the publication contract without live mutations."""
from pathlib import Path
import json,re,subprocess,tempfile,os,shutil,base64
root=Path(__file__).resolve().parent.parent
manifest=json.loads((root/"contracts/assets.json").read_text())
contract=json.loads((root/"contracts/bridge-v1.json").read_text())
for name,assets in manifest.items():
    html=(root/name).read_text()
    for file in [assets["css"],*assets["js"]]:
        assert ("./"+file+"?v=dnma-1") in html,file
        assert (root/file).is_file(),file
    for file in assets["js"]:subprocess.run(["node","--check",str(root/file)],check=True)
    joined="".join((root/file).read_text() for file in assets["js"])
    subprocess.run(["node","--check","-"],input=joined,text=True,check=True)
    assert "<style>" not in html
index=(root/"index.html").read_text()
flow=(root/"assets/js/unlock-link-flow.js").read_text()
for target in contract["publish"]["targets"]:
    assert len(re.findall(r"^\s*"+re.escape(target)+r":",index,re.M))==1,target
assert all(key in flow for key in contract["social"]["keys"])
positions=[flow.index('n: "'+name+'"') for name in contract["social"]["order"]]
assert positions==sorted(positions)
assert contract["publisher"]+contract["social"]["path"] in flow
# Use a temporary copy; never change real links or call the Worker.
with tempfile.TemporaryDirectory() as directory:
    p=Path(directory);shutil.copyfile(root/"index.html",p/"index.html")
    before=(p/"index.html").read_text()
    item={"gb_WA_pro":{"mediafire_url":"https://www.mediafire.com/file/fixture/fixture.zip/file","version_suffix":"99.1"}}
    env={**os.environ,"TARGET_CONFIG":json.dumps({"request_id":"fixture","items":item})}
    subprocess.run(["python3",str(root/"scripts/publish-links.py")],cwd=p,env=env,check=True)
    after=(p/"index.html").read_text()
    assert "GB WA PRO TERBARU V99.1" in after
    url=re.search(r'gb_WA_pro:\s*"([^"]+)"',after)[1]
    payload=url.split("&v=")[1]
    assert json.loads(base64.urlsafe_b64decode(payload+"="*(-len(payload)%4)))["url"]==item["gb_WA_pro"]["mediafire_url"]
    for target in contract["publish"]["targets"][1:]:
        pattern=r"^\s*"+re.escape(target)+r":.*$"
        assert re.search(pattern,before,re.M)[0]==re.search(pattern,after,re.M)[0],target
    env["TARGET_CONFIG"]=json.dumps({"items":{"unknown":{"mediafire_url":"https://example.com"}}})
    assert subprocess.run(["python3",str(root/"scripts/publish-links.py")],cwd=p,env=env,capture_output=True).returncode!=0
    assert (p/"index.html").read_text()==after
subprocess.run(["node",str(root/"scripts/admin-direct-test.mjs")],check=True)
print("PASS: asset structure, syntax, six task order, publisher fixture, unchanged other links, rejected invalid target")
