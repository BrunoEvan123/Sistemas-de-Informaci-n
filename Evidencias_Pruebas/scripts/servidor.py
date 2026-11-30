"""Servidor exclusivo de QA. Uso: python servidor.py <Trabajo_grupo> <evidencias>"""
import sys,json,subprocess,shutil
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
root=Path(sys.argv[1]).resolve(); out=Path(sys.argv[2]).resolve(); scripts=Path(__file__).parent
class H(SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=str(root),**k)
    def do_GET(self):
        if self.path.split('?')[0]=='/ensayo.html':
            data=(scripts/'ensayo.html').read_bytes();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(data)
        else:super().do_GET()
    def do_POST(self):
        if self.headers.get('Origin')!='http://127.0.0.1:8766' or self.path!='/resultado':self.send_error(403);return
        x=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        if x['tipo']=='foto':
            nombres=['tienda/01-catalogo','producto/02-detalle','personaliza/03-movil','persistencia/04-pendiente','taller/05-detalle','pago/06-contrapropuesta','pago/07-pago','persistencia/08-pagado','taller/09-cierre','persistencia/10-error']
            name=nombres[int(x['n'])];dest=out/(name+'.png');dest.parent.mkdir(parents=True,exist_ok=True)
            subprocess.run(['import','-window','root',str(dest)],check=True)
        elif x['tipo'] in ['casos','consola','estado','persistencia','entorno']:
            (out/(x['tipo']+'.json')).write_text(json.dumps(x['dato'],indent=2,ensure_ascii=False))
        self.send_response(200);self.end_headers()
ThreadingHTTPServer(('127.0.0.1',8766),H).serve_forever()
