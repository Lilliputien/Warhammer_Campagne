cp ../sect2/gl.js gl.js; cp ../sect2/sys.js sys.js; python3 p8.py && python3 - <<'P'
h=open('shell.html').read()
js="""<script>
{
const $=i=>document.getElementById(i),hero=$('hero'),cv=$('cv'),g=cv.getContext('2d'),ttl=$('ttl');
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let W=0,H=0,D=2,t0=performance.now(),still=false,raf=0,seen=true,light=false;
"""+open('dos.js').read()+open('gl.js').read()+open('gl2.js').read()+open('struct.js').read()+open('ships.js').read()+open('map.js').read()+open('ui.js').read()+"}\n"
open('index.html','w').write(h.replace('@@SCRIPT@@',js))
P
