from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os, re
class Handler(SimpleHTTPRequestHandler):
 def send_head(self):
  self.remaining=None
  if not self.path.split('?')[0].endswith('.mp4') or not self.headers.get('Range'):
   return super().send_head()
  path=self.translate_path(self.path)
  if not os.path.isfile(path):
   self.send_error(404);return None
  size=os.path.getsize(path)
  m=re.fullmatch(r'bytes=(\d+)-(\d*)',self.headers['Range'])
  if not m:
   return super().send_head()
  start=int(m.group(1));end=min(int(m.group(2)) if m.group(2) else size-1,size-1)
  if end<start:
   self.send_error(416);return None
  self.remaining=end-start+1
  f=open(path,'rb'); f.seek(start)
  self.send_response(206)
  self.send_header('Content-Type','video/mp4')
  self.send_header('Accept-Ranges','bytes')
  self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
  self.send_header('Content-Length',str(self.remaining))
  self.end_headers()
  return f
 def copyfile(self,source,outputfile):
  if self.remaining is None:
   return super().copyfile(source,outputfile)
  while self.remaining:
   data=source.read(min(65536,self.remaining))
   if not data:break
   outputfile.write(data);self.remaining-=len(data)
ThreadingHTTPServer(('127.0.0.1',int(os.environ.get('PORT','4190'))),Handler).serve_forever()
