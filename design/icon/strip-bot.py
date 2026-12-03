import sys,re,xml.etree.ElementTree as ET
ET.register_namespace('','http://www.w3.org/2000/svg')
src,dst=sys.argv[1:3]
t=ET.parse(src);r=t.getroot();NS='{http://www.w3.org/2000/svg}'
def walk(p):
    for c in list(p):
        cls=c.get('class','')
        if c.tag==NS+'style' or 'blink' in cls.split() or 'z' in cls.split(): p.remove(c); continue
        walk(c)
walk(r)
for k in ('class','style','role','aria-label'): r.attrib.pop(k,None)
t.write(dst)
