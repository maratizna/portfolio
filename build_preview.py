"""Create a file:// preview without starting a server or contacting the admin API."""
from pathlib import Path
import json,re,shutil,base64
base=Path(__file__).resolve().parent
out=base.parent/'MaratOS-preview'
out.mkdir(exist_ok=True)
def read(file):
    return (base/file).read_text('utf-8-sig')
data=json.loads(read('data.json'))
data['media']=json.loads(read('media.json'))
html=read('index.html')
html=html.replace('<link rel="stylesheet" href="paper.css?v=clay2">','<style>'+read('paper.css')+'</style>')
html=re.sub(r'<a id="ownerPanelBtn".*?</a>', '', html)
html=html.replace('src="assets/print/clay.png"','src="data:image/png;base64,'+base64.b64encode((base/'assets/print/clay.png').read_bytes()).decode('ascii')+'"')
js=read('print.js').split('media])=>{',1)[1].split('}).catch(e=>{document.querySelector',1)[0]
body=json.dumps(data,ensure_ascii=False).replace('<',r'\u003c')
html=html.replace('<script src="print.js?v=clay2"></script>', '<script>const {works,categories,media}='+body+';'+js+'</script>')
shutil.copytree(base/'assets',out/'assets',dirs_exist_ok=True)
(out/'index.html').write_text(html,encoding='utf-8')
