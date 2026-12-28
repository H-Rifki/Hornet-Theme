#!/usr/bin/env python3
"""Repackage the repository's checksum-pinned r3 IPK, overlay only reviewed V1.0.5 source."""
import argparse, gzip, hashlib, io, os, shutil, tarfile
from pathlib import Path
VERSION = '1.0.5'
OLD_HASH = '86adba6ca22416a126b04a38353015179d86af3d37f023328c7fad4f2388bee4'
REPO = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser()
parser.add_argument('--base', type=Path, default=REPO/'luci-theme-hornet_1.0.0-r3_all.ipk')
parser.add_argument('--out', type=Path, default=REPO/'candidate')
args=parser.parse_args()
source=args.base.read_bytes()
if hashlib.sha256(source).hexdigest()!=OLD_HASH:
    raise SystemExit('Base IPK SHA256 mismatch')
out=args.out.resolve()
out.mkdir(parents=True,exist_ok=True)
for name in ('root','control'):
    path=out/name
    if path.exists(): raise SystemExit(f'Refusing to overwrite {path}')
    path.mkdir()
with tarfile.open(fileobj=io.BytesIO(source),mode='r:gz') as outer:
    for name,target in [('data',out/'root'),('control',out/'control')]:
        with tarfile.open(fileobj=outer.extractfile('./'+name+'.tar.gz'),mode='r:gz') as tar:
            tar.extractall(target,filter='data')
root=out/'root'
overlay=REPO/'dashboard-src'
for p in sorted(overlay.rglob('*')):
    if p.is_file():
        dest=root/p.relative_to(overlay)
        if p.relative_to(overlay).as_posix() in ('usr/bin/hornet-link','usr/bin/hornet-ping','usr/bin/hornet-usage'):
            shutil.copyfile(p,dest)
            dest.chmod(0o755)
            continue
        if not dest.is_file(): raise SystemExit(f'Unexpected new overlay path: {dest}')
        mode=dest.stat().st_mode
        shutil.copyfile(p,dest)
        dest.chmod(mode & 0o777)
ctrl=out/'control'/'control'
s=ctrl.read_text()
assert 'Version: 1.0.0-r3' in s
s=s.replace('Version: 1.0.0-r3','Version: '+VERSION)
lines=s.splitlines()
size=sum(p.stat().st_size for p in root.rglob('*') if p.is_file())
lines=['Installed-Size: '+str(size) if l.startswith('Installed-Size:') else l for l in lines]
ctrl.write_text('\n'.join(lines)+'\n')
def normalized(info):
    info.uid=info.gid=0;info.uname=info.gname='root';info.mtime=0
    return info
def compressed_tree(folder):
    data=io.BytesIO()
    with gzip.GzipFile(fileobj=data,mode='wb',mtime=0,filename='') as gz:
        with tarfile.open(fileobj=gz,mode='w') as tar:
            tar.add(folder,arcname='.',filter=normalized)
    return data.getvalue()
pkg=out/f'luci-theme-hornet_{VERSION}_all.ipk'
with pkg.open('wb') as f:
    with gzip.GzipFile(fileobj=f,mode='wb',mtime=0,filename='') as gz:
        with tarfile.open(fileobj=gz,mode='w') as tar:
            for name,payload in [('debian-binary',b'2.0\n'),('control.tar.gz',compressed_tree(out/'control')),('data.tar.gz',compressed_tree(root))]:
                info=tarfile.TarInfo('./'+name);info.size=len(payload);info.mode=0o644
                tar.addfile(normalized(info),io.BytesIO(payload))
with tarfile.open(pkg,'r:gz') as ipk:
    assert ipk.extractfile('./debian-binary').read()==b'2.0\n'
    with tarfile.open(fileobj=ipk.extractfile('./data.tar.gz'),mode='r:gz') as data:
        assert data.extractfile('./usr/share/hornet/version').read().strip()==VERSION.encode()
        assert data.extractfile('./www/luci-static/hornet/hornet.js').read()==(overlay/'www/luci-static/hornet/hornet.js').read_bytes()
    with tarfile.open(fileobj=ipk.extractfile('./control.tar.gz'),mode='r:gz') as control:
        assert ('Version: '+VERSION).encode() in control.extractfile('./control').read()
print(pkg, hashlib.sha256(pkg.read_bytes()).hexdigest())
