from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess,os,hashlib
for pm in ['apk','opkg']:
 with TemporaryDirectory() as td:
  t=Path(td)
  for name in ['etc/openwrt_release','usr/share/ucode/luci/template/themes/bootstrap/header.ut','usr/share/ucode/luci/template/themes/hornet/header.ut','www/luci-static/resources/menu-hornet.js','www/luci-static/hornet/hornet.css','www/luci-static/hornet/hornet.js','usr/share/hornet/version']:
   f=t/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_text('1.0.0-r6')
  (t/'www/luci-static/bootstrap').mkdir()
  (t/'tmp').mkdir()
  def script(name,body):
   p=t/name;p.parent.mkdir(exist_ok=True,parents=True);p.write_text('#!/bin/sh\n'+body+'\n');p.chmod(0o755)
  script('id','echo 0')
  script('uci','case "$*" in *"get luci.main.mediaurlbase") echo /luci-static/bootstrap;; esac')
  script('etc/init.d/rpcd','exit 0')
  script(pm,'echo "$*" >> calls; echo "Status: install ok installed"')
  name='luci-theme-hornet-1.0.0-r6.apk' if pm=='apk' else 'luci-theme-hornet_1.0.0-r6_all.ipk'
  (t/name).write_bytes(b'mock')
  (t/'SHA256SUMS').write_text(hashlib.sha256(b'mock').hexdigest()+'  '+name+'\n')
  src=Path('install.sh').read_text()
  for directory in ['/tmp/','/www/','/usr/','/etc/']:
   src=src.replace(directory,td+directory)
  script('install.sh',src.replace('/www$fallback',td+'/www$fallback'))
  def run():
   return subprocess.run(['sh','./install.sh','local'],cwd=td,env=dict(os.environ,PATH=td+':/usr/bin:/bin'),capture_output=True,text=True)
  r=run();assert r.returncode==0,(r.stdout,r.stderr)
  assert name in (t/'calls').read_text()
  (t/'calls').unlink()
  (t/name).write_bytes(b'incorrect')
  r=run();assert r.returncode!=0 and not (t/'calls').exists()
  print('PASS mock install + reject bad checksum',pm)
