'use strict';
/* ===== рисование сцены на видеочипе (v196) =====
   Сцена написана на Canvas 2D. На телефоне такой холст часто рисует процессор: точка за точкой, поэтому игра шла 1–14 к/с даже при «низком».
   GL2D понимает те же команды (fillRect, arc, clip, градиенты, текст, картинки…), но превращает их в треугольники и отдаёт видеочипу
   одной пачкой за кадр. Код сцены при этом не меняется: X — либо этот слой, либо обычный холст.
   Нет WebGL 2 или ?gl=0 — работает прежний холст.
   Как устроено:
   • всякая фигура — выпуклые многоугольники в точках экрана + «краска»; координаты краски (uv) — линейная функция от точки экрана;
   • выпуклая обрезка (почти вся) — отсечение многоугольников на процессоре; сложная обрезка и невыпуклые заливки — трафарет (stencil);
   • кадр копится в массивах и уходит в end(); порядок команд сохраняется. */

/* Path2D нельзя прочитать обратно, поэтому запоминаем его команды */
{const N=window.Path2D,LIST=['moveTo','lineTo','arc','rect','ellipse','quadraticCurveTo','bezierCurveTo','roundRect','closePath'];
 class P2 extends N{constructor(a){super(...(a===undefined?[]:[a]));this.ops=a&&a.ops?a.ops.slice():[]}
  addPath(p,m){super.addPath(p,m);this.ops.push(['addPath',p,m||null])}}
 for(const k of LIST)P2.prototype[k]=function(...a){N.prototype[k].apply(this,a);this.ops.push([k,...a])};
 window.Path2D=P2}

/* холсты, которые перерисовываются каждый кадр (свет, муть, подсветка), узнаём по счётчику: рисовали на холсте — картинку надо передать заново */
{const P=CanvasRenderingContext2D.prototype;
 for(const k of ['fillRect','clearRect','strokeRect','fill','stroke','drawImage','fillText','strokeText','putImageData']){const f=P[k];
  P[k]=function(){const c=this.canvas;c._v=(c._v||0)+1;return f.apply(this,arguments)}}}

class GLGrad{constructor(r,a){this.r=r;this.a=a;this.s=[];this.k=''}addColorStop(o,c){this.s.push([o,c]);this.k+=o+c+';'}}
class GLPat{constructor(im,rep){this.im=im;this.rep=rep;this.m=null}setTransform(m){this.m=m}}

const GLCOL=new Map();let glcx=null;
function glColor(s){let c=GLCOL.get(s);if(c)return c;
 let m,r;
 if(s[0]==='#'){const h=s.slice(1),l=h.length;r=l<5?[...h].map(q=>parseInt(q+q,16)):[0,2,4,6].slice(0,l/2).map(i=>parseInt(h.substr(i,2),16));if(r.length<4)r.push(255);r[3]/=255}
 else if((m=/^rgba?\(([^)]+)\)$/.exec(s))){r=m[1].split(/[\s,\/]+/).filter(Boolean).map((q,i)=>q.endsWith('%')?parseFloat(q)*(i<3?2.55:.01):parseFloat(q));if(r.length<4)r.push(1)}
 if(!r||r.some(v=>!(v===v))){glcx=glcx||document.createElement('canvas').getContext('2d');glcx.fillStyle='#000';glcx.fillStyle=s;const q=glcx.fillStyle;if(q===s)r=[0,0,0,1];else return glColor(q)}
 c=[Math.max(0,Math.min(255,Math.round(r[0]))),Math.max(0,Math.min(255,Math.round(r[1]))),Math.max(0,Math.min(255,Math.round(r[2]))),Math.max(0,Math.min(1,r[3]))];
 if(GLCOL.size>6000)GLCOL.clear();GLCOL.set(s,c);return c}

/* фильтры сцены — только перемножение цветов: сводятся к одной матрице 3×3 */
const GLFLT=new Map();
function glFilter(s){if(!s||s==='none')return null;let m=GLFLT.get(s);if(m!==undefined)return m;m=[1,0,0,0,1,0,0,0,1];
 const mul=(a,b)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return o};
 for(const[,f,v]of s.matchAll(/([a-z-]+)\(([^)]*)\)/g)){let x=parseFloat(v);if(v.endsWith('%'))x/=100;let q=null;
  if(f==='brightness')q=[x,0,0,0,x,0,0,0,x];
  else if(f==='saturate')q=[.213+.787*x,.715-.715*x,.072-.072*x,.213-.213*x,.715+.285*x,.072-.072*x,.213-.213*x,.715-.715*x,.072+.928*x];
  else if(f==='grayscale'){const y=1-Math.min(1,x);q=[.2126+.7874*y,.7152-.7152*y,.0722-.0722*y,.2126-.2126*y,.7152+.2848*y,.0722-.0722*y,.2126-.2126*y,.7152-.7152*y,.0722+.9278*y]}
  else if(f==='sepia'){const y=1-Math.min(1,x);q=[.393+.607*y,.769-.769*y,.189-.189*y,.349-.349*y,.686+.314*y,.168-.168*y,.272-.272*y,.534-.534*y,.131+.869*y]}
  else if(f==='hue-rotate'){const a=x*(v.includes('rad')?1:Math.PI/180),c=Math.cos(a),n=Math.sin(a);q=[.213+c*.787-n*.213,.715-c*.715-n*.715,.072-c*.072+n*.928,.213-c*.213+n*.143,.715+c*.285+n*.14,.072-c*.072-n*.283,.213-c*.213-n*.787,.715-c*.715+n*.715,.072+c*.928+n*.072]}
  if(q)m=mul(q,m)}
 GLFLT.set(s,m);return m}

const GLBL={'source-over':[1,771],lighter:[1,1],screen:[1,769],'destination-out':[0,771],'destination-in':[0,770],'source-atop':[772,771],'source-in':[772,0],copy:[1,0],multiply:[774,771]};
const GLUNITS=6;

const GLN=new Float64Array(1024);
class GL2D{
 constructor(cv){this.canvas=cv;this.ok=false;
  const gl=cv.getContext('webgl2',{alpha:false,antialias:true,stencil:true,depth:false,premultipliedAlpha:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!GL2D.force});
  if(!gl)return;this.gl=gl;this.meas=document.createElement('canvas').getContext('2d');
  this.st=[];this.reset();
  this.cap=65536;this.ab=new ArrayBuffer(this.cap*24);this.F=new Float32Array(this.ab);this.U=new Uint32Array(this.ab);this.I=new Uint32Array(this.cap*3);
  this.nv=0;this.ni=0;this.main={cmd:[],cs:null,T:null,clear:true};this.L=this.main;this.lists=[];this.tg_=new Map();this.cur=null;this.tex=new Map();this.frame=1;this.stats={};
  this.sub=[];this.pt=null;this.lost=false;
  this.init();this.ok=true;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;/* не вернули за 5 секунд — рисуем обычным холстом */setTimeout(()=>{if(this.lost&&!document.hidden)glFallback()},5000)});
  cv.addEventListener('webglcontextrestored',()=>{this.tex.clear();this.tg_.clear();if(typeof INT!=='undefined'){INT=null;EXT=null;STBUF=null}this.txt&&this.txt.clear();this.rampO=null;this.init();this.lost=false})}
 reset(){this.m=[1,0,0,1,0,0];this.fillStyle='#000000';this.strokeStyle='#000000';this.lineWidth=1;this.lineCap='butt';this.lineJoin='miter';this.miterLimit=10;this.globalAlpha=1;this.globalCompositeOperation='source-over';
  this.font='10px sans-serif';this.textAlign='start';this.textBaseline='alphabetic';this.shadowBlur=0;this.shadowColor='#000';this.shadowOffsetX=0;this.shadowOffsetY=0;this.filter='none';this.imageSmoothingEnabled=true;this.imageSmoothingQuality='low';this.lineDashOffset=0;this.dash=[];
  this.cl=null;this.cs=null}
 init(){const gl=this.gl,sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o};
  const p=this.pr=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es
layout(location=0)in vec2 p;layout(location=1)in vec2 t;layout(location=2)in vec4 c;layout(location=3)in uvec4 k;uniform vec2 s;out highp vec2 u;out mediump vec4 v;flat out highp uvec4 q;
void main(){gl_Position=vec4(p.x*s.x-1.,1.-p.y*s.y,0.,1.);u=t;v=c;q=k;}`));
  // v198: texture вместо textureGrad — на телефонных видеочипах она заметно дешевле. Вид краски у всех точек треугольника один, поэтому ветки безопасны
  // вид краски q.x: 0 цвет, 1 картинка, 2 градиент вдоль линии, 3 круговой градиент, 4 надпись, 5 размытое свечение, 6 зелёный контур по силуэту
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision mediump float;in highp vec2 u;in vec4 v;flat in highp uvec4 q;uniform sampler2D T[${GLUNITS}];uniform highp sampler2D R;uniform sampler2D A;uniform mat3 M;uniform bool f;out vec4 o;
void main(){vec4 c=v;
 if(q.x==1u){${Array.from({length:GLUNITS},(_,i)=>(i?'else ':'')+(i<GLUNITS-1?`if(q.y==${i}u)`:'')+`c*=texture(T[${i}],u);`).join('')}}
 else if(q.x==2u||q.x==3u){highp float g=q.x==2u?u.x:length(u);c*=texelFetch(R,ivec2(int(clamp(g,0.,1.)*255.+.5),int(q.z)+int(q.w)*256),0);}
 else if(q.x==4u)c*=texture(A,u);
 else if(q.x==5u)c*=exp(-4.5*dot(u,u));
 else if(q.x==6u){highp vec2 e=float(q.z)/16./vec2(textureSize(T[0],0));float a=0.,b=0.;for(int i=0;i<8;i++){float n=float(i)*.7853982;highp vec2 d=vec2(cos(n),sin(n))*e;a=max(a,textureLod(T[0],u+d,0.).a);b+=textureLod(T[0],u+d*3.,0.).a;}
  float z=textureLod(T[0],u,0.).a;c*=max(a,float(q.w)*b*.05)*(1.-z);}
 if(f)c=vec4(min(M*c.rgb,vec3(c.a)),c.a);o=c;}`));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);this.uS=gl.getUniformLocation(p,'s');this.uM=gl.getUniformLocation(p,'M');this.uf=gl.getUniformLocation(p,'f');
  gl.uniform1iv(gl.getUniformLocation(p,'T'),Array.from({length:GLUNITS},(_,i)=>i));gl.uniform1i(gl.getUniformLocation(p,'R'),GLUNITS);gl.uniform1i(gl.getUniformLocation(p,'A'),GLUNITS+1);
  this.va=gl.createVertexArray();gl.bindVertexArray(this.va);this.vb=gl.createBuffer();this.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,8);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,24,16);gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,24,20);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.enable(gl.BLEND);
  const mk=(u,w,h,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,f);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t};
  this.rampT=mk(GLUNITS,256,1024,gl.NEAREST);this.ramp=new Map();this.rq=new Map();this.rampN=0;this.rampB=new Uint8Array(1024);
  this.AT=1024;this.atlT=mk(GLUNITS+1,this.AT,this.AT,gl.LINEAR);this.txt=new Map();this.ax=this.ay=this.ah=0;this.maxT=Math.min(8192,gl.getParameter(gl.MAX_TEXTURE_SIZE))}
 // ---------- состояние ----------
 save(){this.st.push([this.m,this.fillStyle,this.strokeStyle,this.lineWidth,this.lineCap,this.lineJoin,this.globalAlpha,this.globalCompositeOperation,this.font,this.textAlign,this.textBaseline,this.shadowBlur,this.shadowColor,this.filter,this.imageSmoothingEnabled,this.lineDashOffset,this.dash,this.cl,this.cs])}
 restore(){const s=this.st.pop();if(!s)return;[this.m,this.fillStyle,this.strokeStyle,this.lineWidth,this.lineCap,this.lineJoin,this.globalAlpha,this.globalCompositeOperation,this.font,this.textAlign,this.textBaseline,this.shadowBlur,this.shadowColor,this.filter,this.imageSmoothingEnabled,this.lineDashOffset,this.dash,this.cl,this.cs]=s}
 setTransform(a,b,c,d,e,f){this.m=typeof a==='object'?[a.a,a.b,a.c,a.d,a.e,a.f]:a===undefined?[1,0,0,1,0,0]:[a,b,c,d,e,f]}
 resetTransform(){this.m=[1,0,0,1,0,0]}
 getTransform(){return new DOMMatrix(this.m)}
 transform(a,b,c,d,e,f){const m=this.m;this.m=[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*c+m[2]*d,m[1]*c+m[3]*d,m[0]*e+m[2]*f+m[4],m[1]*e+m[3]*f+m[5]]}
 translate(x,y){const m=this.m;this.m=[m[0],m[1],m[2],m[3],m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]}
 scale(x,y){const m=this.m;this.m=[m[0]*x,m[1]*x,m[2]*y,m[3]*y,m[4],m[5]]}
 rotate(r){const m=this.m,c=Math.cos(r),s=Math.sin(r);this.m=[m[0]*c+m[2]*s,m[1]*c+m[3]*s,m[2]*c-m[0]*s,m[3]*c-m[1]*s,m[4],m[5]]}
 setLineDash(a){this.dash=a.length%2?a.concat(a):a.slice()}
 getLineDash(){return this.dash.slice()}
 createLinearGradient(x0,y0,x1,y1){return new GLGrad(0,[x0,y0,x1,y1])}
 createRadialGradient(x0,y0,r0,x1,y1,r1){return new GLGrad(1,[x0,y0,r0,x1,y1,r1])}
 createPattern(im,rep){return new GLPat(im,rep||'repeat')}
 measureText(s){this.meas.font=this.font;return this.meas.measureText(s)}
 getImageData(x,y,w,h){this.end();const b=new Uint8ClampedArray(w*h*4);this.gl.readPixels(x,this.canvas.height-y-h,w,h,this.gl.RGBA,this.gl.UNSIGNED_BYTE,b);return new ImageData(b,w,h)}
 // ---------- контуры (точки сразу в экранных координатах) ----------
 beginPath(){this.sub=[];this.pt=null}
 _p(x,y){const m=this.m;return[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]}
 moveTo(x,y){const m=this.m;this.pt=[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];this.pt.c=false;this.sub.push(this.pt)}
 lineTo(x,y){if(!this.pt)return this.moveTo(x,y);const m=this.m;this._o();this.pt.push(m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5])}
 _o(){if(this.pt.c){const p=[this.pt[0],this.pt[1]];p.c=false;this.pt=p;this.sub.push(p)}}
 closePath(){if(this.pt)this.pt.c=true}
 rect(x,y,w,h){this.moveTo(x,y);this.lineTo(x+w,y);this.lineTo(x+w,y+h);this.lineTo(x,y+h);this.closePath()}
 _n(r){return Math.max(8,Math.ceil(Math.PI/Math.acos(Math.max(.2,1-.18/Math.max(.25,r)))))}
 arc(x,y,r,a,b,ccw){this.ellipse(x,y,r,r,0,a,b,ccw)}
 ellipse(x,y,rx,ry,ro,a,b,ccw){const P=Math.PI*2;let d=b-a;if(!ccw){if(d>=P)d=P;else{d%=P;if(d<0)d+=P}}else{if(d<=-P)d=-P;else{d%=P;if(d>0)d-=P}}
  const m=this.m,s=Math.max(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]))*Math.max(rx,ry),full=Math.abs(d)>=P-1e-6,n=Math.max(1,Math.ceil(this._n(s)*Math.abs(d)/P)),cr=Math.cos(ro),sr=Math.sin(ro);
  if(this.pt)this._o();
  for(let i=0;i<=n;i++){if(full&&i===n&&!this.pt)break;const q=a+d*i/n,ex=rx*Math.cos(q),ey=ry*Math.sin(q);this.lineTo(x+ex*cr-ey*sr,y+ex*sr+ey*cr)}}
 quadraticCurveTo(a,b,x,y){if(!this.pt)this.moveTo(a,b);this._o();const p=this.pt,l=p.length,x0=p[l-2],y0=p[l-1],[x1,y1]=this._p(a,b),[x2,y2]=this._p(x,y),n=Math.max(1,Math.min(40,Math.ceil(Math.sqrt(Math.hypot(x0-2*x1+x2,y0-2*y1+y2)*.9))));
  for(let i=1;i<=n;i++){const t=i/n,u=1-t;p.push(u*u*x0+2*u*t*x1+t*t*x2,u*u*y0+2*u*t*y1+t*t*y2)}}
 bezierCurveTo(a,b,c,d,x,y){if(!this.pt)this.moveTo(a,b);this._o();const p=this.pt,l=p.length,x0=p[l-2],y0=p[l-1],[x1,y1]=this._p(a,b),[x2,y2]=this._p(c,d),[x3,y3]=this._p(x,y),n=Math.max(1,Math.min(48,Math.ceil(Math.sqrt((Math.hypot(x0-2*x1+x2,y0-2*y1+y2)+Math.hypot(x1-2*x2+x3,y1-2*y2+y3))*1.6))));
  for(let i=1;i<=n;i++){const t=i/n,u=1-t,A=u*u*u,B=3*u*u*t,C=3*u*t*t,D=t*t*t;p.push(A*x0+B*x1+C*x2+D*x3,A*y0+B*y1+C*y2+D*y3)}}
 roundRect(x,y,w,h,r){let R=Array.isArray(r)?r.map(v=>typeof v==='object'?v.x:v):[r||0];R=R.length===1?[R[0],R[0],R[0],R[0]]:R.length===2?[R[0],R[1],R[0],R[1]]:R.length===3?[R[0],R[1],R[2],R[1]]:R;if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}
  const k=Math.min(1,w/(R[0]+R[1]||1e-9),w/(R[2]+R[3]||1e-9),h/(R[0]+R[3]||1e-9),h/(R[1]+R[2]||1e-9)),[a,b,c,d]=R.map(v=>v*k),H=Math.PI/2;
  this.moveTo(x+a,y);this.lineTo(x+w-b,y);if(b)this.arc(x+w-b,y+b,b,-H,0);this.lineTo(x+w,y+h-c);if(c)this.arc(x+w-c,y+h-c,c,0,H);this.lineTo(x+d,y+h);if(d)this.arc(x+d,y+h-d,d,H,2*H);this.lineTo(x,y+a);if(a)this.arc(x+a,y+a,a,2*H,3*H);this.closePath()}
 _with(p,f){const s=this.sub,q=this.pt;this.beginPath();this._ops(p);f();this.sub=s;this.pt=q}
 _ops(p){for(const o of p.ops)if(o[0]==='addPath'){const m=this.m;if(o[2])this.transform(o[2].a,o[2].b,o[2].c,o[2].d,o[2].e,o[2].f);this._ops(o[1]);this.m=m}else this[o[0]](o[1],o[2],o[3],o[4],o[5],o[6],o[7],o[8])}
 // ---------- обрезка ----------
 clip(a,b){if(a&&a.ops){this._with(a,()=>this._clip(b));return}this._clip(a)}
 _clip(rule){const S=this.sub.map(GL2D.clean).filter(Boolean);
  if(!S.length){this.cl={p:[],x0:1,y0:1,x1:0,y1:0,r:true};return}
  if(S.length===1&&GL2D.convex(S[0])){let p=S[0];if(GL2D.area(p)<0)p=GL2D.rev(p);if(this.cl){p=GL2D.cut(p,this.cl);if(!p||p.length<6){this.cl={p:[],x0:1,y0:1,x1:0,y1:0,r:true};return}}this.cl=GL2D.mkClip(p);return}
  this.cs=(this.cs||[]).concat([{s:S,eo:rule==='evenodd'}])}
 static clean(p){const o=[];for(let i=0;i<p.length;i+=2){const l=o.length;if(l&&Math.abs(o[l-2]-p[i])<1e-3&&Math.abs(o[l-1]-p[i+1])<1e-3)continue;o.push(p[i],p[i+1])}while(o.length>4&&Math.abs(o[0]-o[o.length-2])<1e-3&&Math.abs(o[1]-o[o.length-1])<1e-3)o.length-=2;return o.length>=6?o:null}
 static area(p){let a=0;const n=p.length;for(let i=0,j=n-2;i<n;j=i,i+=2)a+=p[j]*p[i+1]-p[i]*p[j+1];return a}
 static rev(p){const o=[];for(let i=p.length-2;i>=0;i-=2)o.push(p[i],p[i+1]);return o}
 static convex(p){const n=p.length;if(n===6)return true;let s=0,fx=0,lx=0;let ax=p[0]-p[n-2],ay=p[1]-p[n-1];lx=ax;
  for(let i=0;i<n;i+=2){const j=(i+2)%n,bx=p[j]-p[i],by=p[j+1]-p[i+1],c=ax*by-ay*bx,e=1e-4*(Math.abs(ax)+Math.abs(ay))*(Math.abs(bx)+Math.abs(by));if(c>e){if(s<0)return false;s=1}else if(c<-e){if(s>0)return false;s=-1}else if(ax*bx+ay*by<0)return false;
   if(bx*lx<0){if(++fx>2)return false}if(bx)lx=bx;ax=bx;ay=by}return true}
 static mkClip(p){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
  let r=p.length===8;if(r)for(let i=0;i<8;i+=2)if(Math.min(Math.abs(p[i]-x0),Math.abs(p[i]-x1))>.01||Math.min(Math.abs(p[i+1]-y0),Math.abs(p[i+1]-y1))>.01)r=false;return{p,x0,y0,x1,y1,r}}
 // отсечь выпуклый многоугольник p выпуклой областью c (обход c по часовой на экране: внутри — положительная сторона)
 static cut(p,c){const q=c.p;for(let i=0,n=q.length;i<n&&p.length;i+=2){const ax=q[i],ay=q[i+1],j=(i+2)%n,ex=q[j]-ax,ey=q[j+1]-ay,o=[];let k=p.length-2,px=p[k],py=p[k+1],d0=ex*(py-ay)-ey*(px-ax);
   for(let z=0;z<p.length;z+=2){const x=p[z],y=p[z+1],d=ex*(y-ay)-ey*(x-ax);if((d>=0)!==(d0>=0)){const t=d0/(d0-d);o.push(px+(x-px)*t,py+(y-py)*t)}if(d>=0)o.push(x,y);px=x;py=y;d0=d}p=o}
  return p.length>=6?p:null}
 // ---------- краска ----------
 // возвращает {k вид, y,z,w доп. байты, c цвет, t картинка, A афинное преобразование экран → uv}
 _paint(st){const al=Math.max(0,Math.min(1,this.globalAlpha));
  if(typeof st==='string'){const c=glColor(st),a=c[3]*al;return{k:0,x:0,c:GL2D.pk(c[0]*a,c[1]*a,c[2]*a,a*255),a,A:null}}
  const m=this.m,det=m[0]*m[3]-m[1]*m[2]||1e-12,i0=m[3]/det,i1=-m[1]/det,i2=-m[2]/det,i3=m[0]/det,i4=(m[2]*m[5]-m[3]*m[4])/det,i5=(m[1]*m[4]-m[0]*m[5])/det;let w=GL2D.pk(255*al,255*al,255*al,255*al);
  if(st instanceof GLGrad){const e=this._ramp(st),row=e.n,g=st.a;w=GL2D.pk(255*al*st.mx,255*al*st.mx,255*al*st.mx,255*al*st.mx);
   if(!st.r){const dx=g[2]-g[0],dy=g[3]-g[1],l=dx*dx+dy*dy||1e-12,ux=dx/l,uy=dy/l;return{k:2,x:(row&255)<<16|(row>>8)<<24,c:w,a:.5,A:[i0*ux+i1*uy,0,i2*ux+i3*uy,0,(i4-g[0])*ux+(i5-g[1])*uy,0]}}
   const r=1/(g[5]||1e-9);return{k:3,x:(row&255)<<16|(row>>8)<<24,c:w,a:.5,A:[i0*r,i1*r,i2*r,i3*r,(i4-g[3])*r,(i5-g[4])*r]}}
  if(st instanceof GLPat){const t=this._tex(st.im,true);if(!t)return null;let a=[i0,i1,i2,i3,i4,i5];if(st.m){const n=st.m,d=n.a*n.d-n.b*n.c||1e-12,q=[n.d/d,-n.b/d,-n.c/d,n.a/d,(n.c*n.f-n.d*n.e)/d,(n.b*n.e-n.a*n.f)/d];a=GL2D.mul(q,a)}
   const sx=1/t.w,sy=1/t.h;return{k:1,x:0,c:w,a:.5,t,A:[a[0]*sx,a[1]*sy,a[2]*sx,a[3]*sy,a[4]*sx,a[5]*sy]}}
  if(!GL2D.warned){GL2D.warned=true;console.warn('GL2D: чужая краска',st)}return null}
 static mul(a,b){return[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]}
 static pk(r,g,b,a){return(r+.5|0)|(g+.5|0)<<8|(b+.5|0)<<16|(a+.5|0)<<24}
 // общая прозрачность градиента вынесена в множитель mx: огни и вспышки меняют только её, и новая строка текстуры им не нужна
 _ramp(g){if(g.nk!==g.s.length){const raw=(g.r?g.a[2]/(g.a[5]||1e-9):'|')+g.k,h=this.rq.get(raw);if(h){g.mx=h.mx;g.q=h.q;g.key=h.key;g.nk=g.s.length}else{let mx=0;const q=g.s.map(([o,c])=>[o,glColor(c)]);for(const e of q)mx=Math.max(mx,e[1][3]);g.mx=mx;g.q=q.map(([o,c])=>[o,[c[0],c[1],c[2],mx?Math.round(c[3]/mx*255)/255:0]]);g.nk=g.s.length;g.key=(g.r?Math.round(g.a[2]/(g.a[5]||1e-9)*512)/512:0)+(g.r?'r':'|')+g.q.join(';');if(this.rq.size>3000)this.rq.clear();this.rq.set(raw,{mx,q:g.q,key:g.key})}}
  const key=g.key;let e=this.ramp.get(key);if(e){e.f=this.frame;return e}
  // строки идут по кругу; если строка ещё нужна этому кадру — сначала отдаём накопленное
  const n=this.rampN;this.rampN=(n+1)%1024;const old=this.rampO||(this.rampO=[]);if(old[n]){if(old[n].f===this.frame)this._flush();this.ramp.delete(old[n].key)}
  const S=g.q.map(([o,c],i)=>[o,c,i]).sort((a,b)=>a[0]-b[0]||a[2]-b[2]),B=this.rampB,k0=g.r?Math.round(g.a[2]/(g.a[5]||1e-9)*512)/512:0;
  if(!S.length)S.push([0,[0,0,0,0]]);
  for(let i=0,j=0;i<256;i++){const t=g.r&&k0<1?(i/255-k0)/(1-k0):i/255;while(j<S.length&&S[j][0]<=t)j++;let c;if(!j)c=S[0][1];else if(j===S.length)c=S[j-1][1];else{const a=S[j-1],b=S[j],f=(t-a[0])/(b[0]-a[0]);
    // цвет смешиваем уже умноженным на прозрачность — как это делает браузер
    const x=a[1],y=b[1],al=x[3]+(y[3]-x[3])*f;c=al>0?[(x[0]*x[3]*(1-f)+y[0]*y[3]*f)/al,(x[1]*x[3]*(1-f)+y[1]*y[3]*f)/al,(x[2]*x[3]*(1-f)+y[2]*y[3]*f)/al,al]:[0,0,0,0]}
   B[i*4]=c[0]*c[3]+.5;B[i*4+1]=c[1]*c[3]+.5;B[i*4+2]=c[2]*c[3]+.5;B[i*4+3]=c[3]*255+.5}
  const gl=this.gl;gl.activeTexture(gl.TEXTURE0+GLUNITS);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,n,256,1,gl.RGBA,gl.UNSIGNED_BYTE,B);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  e={n,f:this.frame,key};this.ramp.set(key,e);old[n]=e;return e}
 // ---------- картинки ----------
 // r — сколько точек экрана приходится на точку картинки. Большие листы на экране видны мелко, поэтому хранятся уменьшенными в k раз
 // и заменяются более чёткими, когда камера приблизилась. Уменьшает и распаковывает браузер в стороне (createImageBitmap), кадр не ждёт
 _tex(im,rep,r){let t=this.tex.get(im);if(im._gone){if(t)t.f=this.frame;return t||null}
  const img=im instanceof HTMLImageElement,w=img?im.naturalWidth:im.width,h=img?im.naturalHeight:im.height;if(!w||!h||img&&!im.complete)return null;
  const v=im._v||(img?im.currentSrc:0);
  if(t&&t.v===v&&t.w===w&&t.h===h&&(!rep||t.rep)){t.f=this.frame;if(r&&t.k>1&&r*t.k>1.1&&!t.wait)this._load(im,t,r*1.4>1?1:r*2.8>1?Math.min(2,t.k/2):t.k/2);return t}
  if(img&&!rep&&w*h>4e4&&!(im._bad>1)&&typeof createImageBitmap==='function'){if(!im._wait)this._load(im,null,this._k(w,h,r));return t&&t.v===v?t:null}
  if(t&&t.f===this.frame)this._flush();
  const fresh=!t||t.w!==w||t.h!==h||t.rep!==!!rep;if(t&&fresh)this.gl.deleteTexture(t.t);
  if(fresh)t={t:this.gl.createTexture(),w,h,k:1,rep:!!rep,n:t?t.n:0,img};
  let src=im;if(w>this.maxT||h>this.maxT){const k=this.maxT/Math.max(w,h),c=document.createElement('canvas');c.width=w*k|0;c.height=h*k|0;c.getContext('2d').drawImage(im,0,0,c.width,c.height);src=c}
  this._up(t,src,fresh);t.v=v;t.f=this.frame;this.tex.set(im,t);
  // корпус, комнаты и станция: после передачи видеочипу второй экземпляр в памяти не нужен (десятки мегабайт)
  if(im._once){im._gone=true;im.width=im.height=1}return t}
 _k(w,h,r){const m=Math.max(w,h);if(r){let k=1;while(k<8&&r*k*2.6<1&&m/k>200)k*=2;return k}return m>1000?4:m>560?2:1}
 _up(t,src,fresh){const gl=this.gl;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.t);
  if(fresh)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src);
  // уменьшенные копии — всем, кроме того, что меняется каждый кадр: мелкие детали не рябят
  t.n++;const mip=t.n<3;if(mip)gl.generateMipmap(gl.TEXTURE_2D);
  if(fresh||t.mip!==mip){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const r=t.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r)}
  t.mip=mip;this.stats.up=(this.stats.up||0)+1}
 _load(im,old,k){im._wait=true;if(old)old.wait=true;const w=im.naturalWidth,h=im.naturalHeight,v=im.currentSrc,W=Math.max(1,Math.round(w/k)),H=Math.max(1,Math.round(h/k)),end=()=>{im._wait=false;if(old)old.wait=false};
  const O=k>1?{resizeWidth:W,resizeHeight:H,resizeQuality:'high',premultiplyAlpha:'premultiply'}:{premultiplyAlpha:'premultiply'};
  // из файла браузер распаковывает в стороне, а из <img> — в главном потоке; файл уже в кэше, по сети второй раз не идёт
  const get=GL2D.noFetch||!/^http/.test(v)?createImageBitmap(im,O):fetch(v,{cache:'force-cache'}).then(q=>{if(!q.ok)throw 0;return q.blob()}).then(q=>createImageBitmap(q,O)).catch(()=>{GL2D.noFetch=true;return createImageBitmap(im,O)});
  return get.then(b=>{end();if(this.lost||GLX!==this){b.close();return}
   const t={t:this.gl.createTexture(),w,h,k,rep:false,n:0,img:true,v,f:this.frame};this._up(t,b,true);b.close();const o=this.tex.get(im);if(o)this.gl.deleteTexture(o.t);this.tex.set(im,t)}).catch(e=>{end();if(e.name==='SecurityError')glFallback();else im._bad=(im._bad||0)+1})}
 // передать картинку видеочипу заранее (экран загрузки), чтобы первый кадр сцены не ждал
 warm(im){if(this.lost||GLX!==this||this.tex.has(im)||im._wait)return null;const w=im.naturalWidth,h=im.naturalHeight;if(!w)return null;
  if(w*h>4e4&&typeof createImageBitmap==='function')return this._load(im,null,this._k(w,h,0));try{this._tex(im)}catch(e){if(e.name==='SecurityError')glFallback()}return null}
 mem(){let m=0;for(const t of this.tex.values())m+=t.w*t.h/t.k/t.k*(t.mip?5.3e-6:4e-6);for(const t of this.tg_.values())m+=t.w*t.h*36e-6;return m}
 // ---------- рисование в отдельную картинку на видеочипе (свет, контур предмета) ----------
 // темнота ('light') между кадрами не стирается: новый кадр ложится поверх прошлого, и вдали от огней становится совсем темно. Так было и на холсте
 // между push и pop все команды идут в неё; выполняются они раньше основного кадра
 push(name,w,h){const gl=this.gl;let T=this.tg_.get(name);if(!T||T.w<w||T.h<h||(name==='light'||name==='back')&&(T.w!==w||T.h!==h)){if(T){gl.deleteTexture(T.t);gl.deleteFramebuffer(T.fb);gl.deleteFramebuffer(T.fr);gl.deleteRenderbuffer(T.c);gl.deleteRenderbuffer(T.s)}
   const q=name==='light'||name==='back'?1:64;T={w:Math.ceil(w/q)*q,h:Math.ceil(h/q)*q,k:1,t:gl.createTexture(),fb:gl.createFramebuffer(),fr:gl.createFramebuffer(),c:gl.createRenderbuffer(),s:gl.createRenderbuffer()};
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,T.w,T.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
   const n=name==='back'?0:Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindRenderbuffer(gl.RENDERBUFFER,T.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,T.w,T.h);gl.bindRenderbuffer(gl.RENDERBUFFER,T.s);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH24_STENCIL8,T.w,T.h);
   gl.bindFramebuffer(gl.FRAMEBUFFER,T.fb);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,T.c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,T.s);
   gl.bindFramebuffer(gl.FRAMEBUFFER,T.fr);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T.t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);this.tg_.set(name,T)}
  this.save();const back={st:this.st,W:this.W,H:this.H,L:this.L,sub:this.sub,pt:this.pt};this.st=[];this.reset();this.beginPath();this.W=w;this.H=h;this.cur=null;this.L={cmd:[],cs:null,T,clear:true,keep:name==='light',back};this.lists.push(this.L);return this}
 pop(){const L=this.L,b=L.back;L.done=true;this.st=b.st;this.W=b.W;this.H=b.H;this.L=b.L;this.sub=b.sub;this.pt=b.pt;this.cur=null;this.restore();return L.T}
 // показать картинку из push: w,h — размер занятой части, рисуется в прямоугольник x,y,dw,dh
 drawTarget(T,w,h,x,y,dw,dh){const m=this.m,al=this.globalAlpha*255,det=m[0]*m[3]-m[1]*m[2],i0=m[3]/det,i1=-m[1]/det,i2=-m[2]/det,i3=m[0]/det,i4=(m[2]*m[5]-m[3]*m[4])/det,i5=(m[1]*m[4]-m[0]*m[5])/det,kx=w/dw/T.w,ky=-h/dh/T.h;
  this._emit(this._quad(x,y,dw,dh),{k:1,x:0,c:GL2D.pk(al,al,al,al),a:.5,t:T,A:[i0*kx,i1*ky,i2*kx,i3*ky,(i4-x)*kx,(i5-y)*ky+1]})}
 // зелёный контур вокруг нарисованного в T (точки экрана 1:1)
 outline(T,w,h,x,y,k,col,al,glow){const c=glColor(col),a=c[3]*al;this.cur=null;this._emit([x,y,x+w,y,x+w,y+h,x,y+h],{k:6,x:Math.min(255,k*16|0)<<16|(glow?1:0)<<24,c:GL2D.pk(c[0]*a,c[1]*a,c[2]*a,a*255),a:.5,t:T,A:[1/T.w,0,0,-1/T.h,-x/T.w,y/T.h+1]});this.cur=null}
 drawImage(im,a,b,c,d,e,f,g,h){const n=arguments.length,M=this.m,zx=Math.hypot(M[0],M[1]),zy=Math.hypot(M[2],M[3]),iw=im.naturalWidth||im.width,t=this._tex(im,false,n>5?Math.max(Math.abs(g/c)*zx,Math.abs(h/d)*zy):n>3?Math.max(Math.abs(c/iw)*zx,Math.abs(d/(im.naturalHeight||im.height))*zy):Math.max(zx,zy));if(!t)return;
  let sx=0,sy=0,sw=t.w,sH=t.h,x,y,w,H;if(n>5){sx=a;sy=b;sw=c;sH=d;x=e;y=f;w=g;H=h}else{x=a;y=b;w=n>3?c:t.w;H=n>3?d:t.h}if(!w||!H||!sw||!sH)return;
  if(sx<0||sy<0||sx+sw>t.w||sy+sH>t.h){// часть за краем картинки не рисуется
   const X0=Math.max(0,sx),Y0=Math.max(0,sy),X1=Math.min(t.w,sx+sw),Y1=Math.min(t.h,sy+sH);if(X1<=X0||Y1<=Y0)return;const kx=w/sw,ky=H/sH;x+=(X0-sx)*kx;y+=(Y0-sy)*ky;w=(X1-X0)*kx;H=(Y1-Y0)*ky;sx=X0;sy=Y0;sw=X1-X0;sH=Y1-Y0}
  const m=this.m,det=m[0]*m[3]-m[1]*m[2];if(Math.abs(det)<1e-9)return;
  const i0=m[3]/det,i1=-m[1]/det,i2=-m[2]/det,i3=m[0]/det,i4=(m[2]*m[5]-m[3]*m[4])/det,i5=(m[1]*m[4]-m[0]*m[5])/det,kx=sw/w/t.w,ky=sH/H/t.h,al=Math.max(0,Math.min(1,this.globalAlpha))*255;
  this._emit(this._quad(x,y,w,H),{k:1,x:0,c:GL2D.pk(al,al,al,al),a:.5,t,A:[i0*kx,i1*ky,i2*kx,i3*ky,(i4-x)*kx+sx/t.w,(i5-y)*ky+sy/t.h]})}
 _quad(x,y,w,h){const m=this.m,a=m[0]*w,b=m[1]*w,c=m[2]*h,d=m[3]*h,X=m[0]*x+m[2]*y+m[4],Y=m[1]*x+m[3]*y+m[5];return[X,Y,X+a,Y+b,X+a+c,Y+b+d,X+c,Y+d]}
 // ---------- накопление ----------
 _cmd(){const s=this.cur,cs=this.cs,b=this.globalCompositeOperation,f=this.filter;if(s&&s.k===0&&s.cs===cs&&s.b===b&&s.f===f)return s;if(cs&&cs!==this.L.cs)this._mask(cs);this.L.cmd.push(this.cur={k:0,cs,b,f,i0:this.ni,n:0,t:[]});return this.cur}
 // трафарет сложной обрезки: 9 — очистить, 4 — контур, 6 — стереть всё вне контура (для второй обрезки и дальше), 5 — внутри контура поставить бит 128.
 // Пока обрезка та же, второй раз не строится. v198: проходы идут только по рамке контура, а не по всему экрану
 _mask(cs){this.L.cs=cs;const C=this.L.cmd;C.push({k:9,n:1});let B=null;cs.forEach((c,i)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of c.s)for(let j=0;j<p.length;j+=2){x0=Math.min(x0,p[j]);x1=Math.max(x1,p[j]);y0=Math.min(y0,p[j+1]);y1=Math.max(y1,p[j+1])}
   x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(this.W,x1+1);y1=Math.min(this.H,y1+1);if(!B)B=[x0,y0,x1,y1];const q=[[B[0],B[1],B[2],B[1],B[2],B[3],B[0],B[3]]];
   this._tri(c.s,4,c.eo).cs=i?cs:null;if(i)this._tri(q,6);this._tri(q,5)});this.cur=null}
 _tri(S,k,eo){const s={k,eo,cs:null,i0:this.ni,n:0};for(const p of S){const n=p.length>>1,v0=this.nv,F=this.F,U=this.U;let o=v0*6;for(let i=0;i<p.length;i+=2,o+=6){F[o]=p[i];F[o+1]=p[i+1];U[o+4]=0;U[o+5]=0}const I=this.I;for(let i=2;i<n;i++){I[this.ni++]=v0;I[this.ni++]=v0+i-1;I[this.ni++]=v0+i}this.nv+=n}s.n=this.ni-s.i0;this.L.cmd.push(s);return s}
 _room(v,i){if(this.nv+v>this.cap||this.ni+i>this.I.length)this._flush()}
 _emit(p,pa){if(this.capt){this.capt.push(p);return}if(!pa||pa.k===0&&pa.a<=0&&this.globalCompositeOperation!=='copy')return;const n=p.length>>1;if(n<3)return;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<p.length;i+=2){const x=p[i],y=p[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(!(x1>0&&y1>0&&x0<this.W&&y0<this.H))return;
  const c=this.cl;if(c){if(x1<=c.x0||x0>=c.x1||y1<=c.y0||y0>=c.y1)return;
   if(!(c.r&&x0>=c.x0&&x1<=c.x1&&y0>=c.y0&&y1<=c.y1)){p=GL2D.cut(p,c);if(!p)return}}
  this._raw(p,pa)}
 _raw(p,pa){const n=p.length>>1;let mk=0;if(this.cs&&this.cs!==this.L.cs)for(const c of this.cs)for(const q of c.s)mk+=q.length/2+8;this._room(n+mk,(n+mk)*3);let s=this._cmd(),x=pa.k|pa.x;
  if(pa.t){let i=s.t.indexOf(pa.t);if(i<0){if(s.t.length>=GLUNITS){this.cur=null;s=this._cmd()}i=s.t.push(pa.t)-1}x|=i<<8}
  const F=this.F,U=this.U,A=pa.A,v0=this.nv;let o=v0*6;
  for(let i=0;i<p.length;i+=2,o+=6){const X=p[i],Y=p[i+1];F[o]=X;F[o+1]=Y;if(A){F[o+2]=A[0]*X+A[2]*Y+A[4];F[o+3]=A[1]*X+A[3]*Y+A[5]}U[o+4]=pa.c;U[o+5]=x}
  const I=this.I;let q=this.ni;for(let i=2;i<n;i++){I[q++]=v0;I[q++]=v0+i-1;I[q++]=v0+i}this.nv+=n;s.n+=q-this.ni;this.ni=q}
 _fan(S,k,eo){// треугольники для трафарета
  let tot=0;for(const p of S)tot+=p.length>>1;const cs=this.cs;if(cs&&cs!==this.L.cs){let mk=0;for(const c of cs)for(const q of c.s)mk+=q.length/2+8;this._room(tot+mk,(tot+mk)*3);this._mask(cs)}else this._room(tot,tot*3);
  this._tri(S,k,eo).cs=cs;this.cur=null}
 // ---------- заливка и обводка ----------
 fillRect(x,y,w,h){const pa=this._paint(this.fillStyle);if(this.shadowBlur)this._glow([this._quad(x,y,w,h)]);this._emit(this._quad(x,y,w,h),pa)}
 clearRect(x,y,w,h){const b=this.globalCompositeOperation;this.globalCompositeOperation='destination-out';this._emit(this._quad(x,y,w,h),{k:0,x:0,c:-1,a:1,A:null});this.globalCompositeOperation=b}
 fill(a,b){if(a&&a.ops){this._with(a,()=>this._fill(b));return}this._fill(a)}
 // v202: контур целиком за краем экрана или обрезки (с запасом e) — дальше не считаем
 _off(p,e){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<p.length;i+=2){const x=p[i],y=p[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(!(x1+e>0&&y1+e>0&&x0-e<this.W&&y0-e<this.H))return true;const c=this.cl;return!!c&&(x1+e<=c.x0||x0-e>=c.x1||y1+e<=c.y0||y0-e>=c.y1)}
 _fill(rule){if(!this.capt&&!this.shadowBlur){let v=false;for(const p of this.sub)if(!this._off(p,0)){v=true;break}if(!v)return}const S=[];for(const p of this.sub){const q=GL2D.clean(p);if(q)S.push(q)}if(!S.length)return;const pa=this._paint(this.fillStyle);if(!pa)return;if(this.shadowBlur)this._glow(S);
  let ok=true;for(const p of S)if(!GL2D.convex(p)){ok=false;break}
  if(ok&&S.length>1&&(rule==='evenodd'||pa.a<.995)&&S.length<60){// полупрозрачные фигуры одного контура не должны накладываться дважды
   const B=S.map(p=>GL2D.mkClip(p));for(let i=0;i<B.length&&ok;i++)for(let j=0;j<i;j++)if(B[i].x0<B[j].x1&&B[j].x0<B[i].x1&&B[i].y0<B[j].y1&&B[j].y0<B[i].y1){ok=false;break}}
  if(ok){for(const p of S)this._emit(p,pa);return}
  this._sten(S,pa,rule==='evenodd')}
 _sten(S,pa,eo){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of S)for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
  x0=Math.max(x0,0);y0=Math.max(y0,0);x1=Math.min(x1,this.W);y1=Math.min(y1,this.H);if(x1<=x0||y1<=y0)return;const c=this.cl;if(c&&(x1<=c.x0||x0>=c.x1||y1<=c.y0||y0>=c.y1))return;
  this._room(S.reduce((n,p)=>n+p.length/2,64),S.reduce((n,p)=>n+p.length*1.5,200));this._fan(S,1,eo);
  // покрытие рисуем целиком (без отсечения), чтобы трафарет очистился; отсечение — вторым шагом
  const box=[x0-1,y0-1,x1+1,y0-1,x1+1,y1+1,x0-1,y1+1];let q=box;if(c)q=GL2D.cut(box,c);
  if(q){this._raw(q,pa);this.cur.k=2;this.cur=null}
  if(c){this._raw(box,{k:0,x:0,c:0,a:0,A:null});this.cur.k=3;this.cur=null}}
 strokeRect(x,y,w,h){const s=this.sub,p=this.pt;this.beginPath();this.rect(x,y,w,h);this._stroke();this.sub=s;this.pt=p}
 stroke(a){if(!a||!a.ops){this._stroke();return}
  // провода и трубы не меняют форму: линию строим один раз и дальше только сдвигаем
  const m=this.m,z=Math.hypot(m[0],m[1]);if(this.dash.length&&this.lineDashOffset||this.shadowBlur||this.capt||z<1e-6||Math.abs(m[0]*m[2]+m[1]*m[3])>1e-4*z*z||Math.abs(Math.hypot(m[2],m[3])-z)>1e-3*z){this._with(a,()=>this._stroke());return}
  const zq=Math.pow(2,Math.ceil(Math.log2(z)*4)/4),key=a.ops.length+'|'+this.lineWidth+this.lineCap+this.lineJoin+this.dash+'|'+zq.toFixed(3),C=a.mesh||(a.mesh=new Map());let G=C.get(key);
  if(!G){if(C.size>8)C.clear();this.capt=[];this.m=[zq,0,0,zq,0,0];try{this._with(a,()=>this._lines({k:9},this.lineWidth))}finally{this.m=m;G=this.capt.map(p=>p.map(v=>v/zq));this.capt=null}C.set(key,G)}
  let pa=this._paint(this.strokeStyle);if(!pa)return;const f=this.lineWidth*z;if(f<1&&pa.k===0){const c=pa.c,q=Math.max(.02,f);pa={...pa,c:GL2D.pk((c&255)*q,(c>>8&255)*q,(c>>16&255)*q,(c>>>24)*q)}}
  for(const p of G){const o=new Array(p.length);for(let i=0;i<p.length;i+=2){const x=p[i],y=p[i+1];o[i]=m[0]*x+m[2]*y+m[4];o[i+1]=m[1]*x+m[3]*y+m[5]}this._emit(o,pa)}}
 _stroke(){if(!this.sub.length)return;const pa=this._paint(this.strokeStyle);if(!pa)return;const m=this.m;if(Math.abs(m[0]*m[3]-m[1]*m[2])<1e-9)return;
  if(this.shadowBlur){const c=glColor(this.shadowColor),al=c[3]*this.globalAlpha,z=Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2])),lw=this.lineWidth;for(const k of [1.5,1,.55,.25]){const a=al*.2;this._lines({k:0,x:0,c:GL2D.pk(c[0]*a,c[1]*a,c[2]*a,a*255),a,A:null},lw+this.shadowBlur*k/z)}}
  this._lines(pa,this.lineWidth)}
 _lines(pa,lw){const m=this.m,det=m[0]*m[3]-m[1]*m[2],hw=lw/2,z=Math.sqrt(Math.abs(det));
  // тоньше точки экрана: ведём линию в одну точку и настолько же прозрачнее
  let H=hw;if(hw*z<.5&&pa.k===0){const f=Math.max(.02,hw*z/.5),c=pa.c;pa={...pa,c:GL2D.pk((c&255)*f,(c>>8&255)*f,(c>>16&255)*f,(c>>>24)*f)};H=.5/z}
  const i0=m[3]/det,i1=-m[1]/det,i2=-m[2]/det,i3=m[0]/det;
  const far=this.capt?0:H*Math.max(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]))*5+2;
  for(let p of this.sub){if(far&&this._off(p,far))continue;if(p.length<4){if(this.lineCap==='round'&&p.length===2)this._cap(p[0],p[1],0,H,pa,true);continue}
   // убрать повторы
   const q=[p[0],p[1]];for(let i=2;i<p.length;i+=2){const l=q.length;if(Math.abs(q[l-2]-p[i])>.02||Math.abs(q[l-1]-p[i+1])>.02)q.push(p[i],p[i+1])}let cl=p.c;const l=q.length;if(l>6&&Math.abs(q[0]-q[l-2])<.02&&Math.abs(q[1]-q[l-1])<.02){q.length-=2;cl=true}
   if(q.length<4){if(this.lineCap==='round')this._cap(q[0],q[1],0,H,pa,true);continue}
   if(this.dash.length)for(const d of this._dash(q,cl,i0,i1,i2,i3))this._strip(d,false,H,pa,i0,i1,i2,i3);else this._strip(q,cl&&q.length>4,H,pa,i0,i1,i2,i3)}}
 _dash(q,cl,i0,i1,i2,i3){const D=this.dash,tot=D.reduce((a,b)=>a+b,0),o=[];if(!(tot>0))return[q];if(cl)q=q.concat([q[0],q[1]]);let ph=((this.lineDashOffset%tot)+tot)%tot,k=0;while(ph>=D[k]){ph-=D[k];k=(k+1)%D.length}let left=D[k]-ph,on=k%2===0,c=on?[q[0],q[1]]:null,g=0;
  for(let i=2;i<q.length;i+=2){let x=q[i-2],y=q[i-1];const dx=q[i]-x,dy=q[i+1]-y,L=Math.hypot(i0*dx+i2*dy,i1*dx+i3*dy);let s=0;while(L-s>left){s+=left;const X=x+dx*s/L,Y=y+dy*s/L;if(on){c.push(X,Y);o.push(c);c=null}else c=[X,Y];on=!on;k=(k+1)%D.length;left=D[k];if(++g>4000)return o}left-=L-s;if(on)c.push(q[i],q[i+1])}
  if(c&&c.length>2)o.push(c);return o}
 _cap(x,y,a,h,pa,full){const m=this.m,n=Math.max(4,this._n(h*Math.hypot(m[0],m[1]))>>1),p=[],N=full?n*2:n,A=full?Math.PI*2:Math.PI;for(let i=0;i<(full?N:N+1);i++){const q=a+A*i/N,X=Math.cos(q)*h,Y=Math.sin(q)*h;p.push(x+m[0]*X+m[2]*Y,y+m[1]*X+m[3]*Y)}this._emit(p,pa)}
 // линия = четырёхугольники со стыками «в угол»: соседние куски делят общую кромку и не накладываются
 _strip(q,cl,h,pa,i0,i1,i2,i3){const m=this.m,n=q.length>>1,sg=cl?n:n-1,N=sg<=512?GLN:new Float64Array(sg*2);
  for(let i=0;i<sg;i++){const j=(i+1)%n,dx=q[j*2]-q[i*2],dy=q[j*2+1]-q[i*2+1],ux=i0*dx+i2*dy,uy=i1*dx+i3*dy,l=Math.hypot(ux,uy)||1e-9;N[i*2]=-uy/l;N[i*2+1]=ux/l}
  const cap=this.lineCap,rj=this.lineJoin!=='miter'||this.lineCap==='round';
  // смещение кромки в точке i между отрезками a и b; null — угол слишком острый
  const off=(a,b)=>{const nx=N[a*2]+N[b*2],ny=N[a*2+1]+N[b*2+1],d=(nx*nx+ny*ny)/2;if(d<(rj?1.2:.12))return null;return[nx/d*h,ny/d*h]};
  const J=[];for(let i=0;i<n;i++){if(!cl&&(i===0||i===n-1)){J.push(null);continue}J.push(off((i-1+sg)%sg,i%sg))}
  for(let i=0;i<sg;i++){const j=(i+1)%n,nx=N[i*2]*h,ny=N[i*2+1]*h;let ax=q[i*2],ay=q[i*2+1],bx=q[j*2],by=q[j*2+1];
   if(!cl&&cap==='square'){const tx=N[i*2+1]*h,ty=-N[i*2]*h;if(i===0){ax-=m[0]*tx+m[2]*ty;ay-=m[1]*tx+m[3]*ty}if(i===sg-1){bx+=m[0]*tx+m[2]*ty;by+=m[1]*tx+m[3]*ty}}
   const s=J[i]||[nx,ny],e=J[j]||[nx,ny],sx=m[0]*s[0]+m[2]*s[1],sy=m[1]*s[0]+m[3]*s[1],ex=m[0]*e[0]+m[2]*e[1],ey=m[1]*e[0]+m[3]*e[1];
   this._emit([ax+sx,ay+sy,bx+ex,by+ey,bx-ex,by-ey,ax-sx,ay-sy],pa);
   if(!J[j]&&(cl||j<n-1)&&(cl||i<sg-1)){// острый угол: закрываем стык
    if(rj)this._cap(bx,by,0,h,pa,true);else{const k=(i+1)%sg,mx=N[k*2]*h,my=N[k*2+1]*h,z=nx*my-ny*mx>0?-1:1,px=m[0]*nx+m[2]*ny,py=m[1]*nx+m[3]*ny,rx=m[0]*mx+m[2]*my,ry=m[1]*mx+m[3]*my;this._emit([bx,by,bx+px*z,by+py*z,bx+rx*z,by+ry*z],pa)}}}
  if(!cl&&cap==='round'){const a=Math.atan2(N[1],N[0]);this._cap(q[0],q[1],a,h,pa);const b=Math.atan2(N[sg*2-1],N[sg*2-2]);this._cap(q[n*2-2],q[n*2-1],b+Math.PI,h,pa)}}
 // свечение вокруг мелких огоньков (shadowBlur): размытое пятно той же площади
 _glow(S){const c=glColor(this.shadowColor),al=c[3]*this.globalAlpha,g=this.shadowBlur/2;if(!al)return;for(const p of S){const b=GL2D.mkClip(p),w=b.x1-b.x0,h=b.y1-b.y0,sx=Math.sqrt(g*g+w*w/12),sy=Math.sqrt(g*g+h*h/12),a=al*Math.min(1,Math.abs(GL2D.area(p))/2/(2*Math.PI*sx*sy)),x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2,X=sx*3,Y=sy*3;
   this._emit([x-X,y-Y,x+X,y-Y,x+X,y+Y,x-X,y+Y],{k:5,x:0,c:GL2D.pk(c[0]*a,c[1]*a,c[2]*a,a*255),a:.5,A:[1/X,0,0,1/Y,-x/X,-y/Y]})}}
 // ---------- надписи: каждая строка один раз рисуется обычным холстом в общую картинку ----------
 fillText(s,x,y,mw){this._text(String(s),x,y,false,mw)}
 strokeText(s,x,y){this._text(String(s),x,y,true)}
 _text(s,x,y,str,mw){if(!s)return;const m=this.m,z=Math.max(.25,Math.min(12,Math.ceil(Math.hypot(m[0],m[1])*8)/8)),st=str?this.strokeStyle:this.fillStyle,emo=/[^\u0000-\u2BFF\u3000-\uD7FF]/.test(s)||/[\u2300-\u23FF\u2600-\u27BF]/.test(s),col=typeof st==='string'?st:'#fff',key=this.font+'|'+z+'|'+this.textBaseline+'|'+(str?'s'+this.lineWidth:'')+(emo?col:'')+'|'+s;
  let e=this.txt.get(key);if(!e){e=this._glyph(s,z,str,emo?col:'#fff');if(!e)return;this.txt.set(key,e)}e.f=this.frame;
  let w=e.adv,k=1;if(mw&&w>mw)k=mw/w;const al=this.textAlign;if(al==='center')x-=w*k/2;else if(al==='right'||al==='end')x-=w*k;
  const c=emo?[255,255,255,1]:glColor(col),a=c[3]*this.globalAlpha,X=x-e.px*k,Y=y-e.py,W=e.w/z*k,H=e.h/z;
  const det=m[0]*m[3]-m[1]*m[2];if(Math.abs(det)<1e-9)return;const i0=m[3]/det,i1=-m[1]/det,i2=-m[2]/det,i3=m[0]/det,i4=(m[2]*m[5]-m[3]*m[4])/det,i5=(m[1]*m[4]-m[0]*m[5])/det,kx=e.w/W/this.AT,ky=e.h/H/this.AT;
  this._emit(this._quad(X,Y,W,H),{k:4,x:0,c:GL2D.pk(c[0]*a,c[1]*a,c[2]*a,a*255),a:.5,A:[i0*kx,i1*ky,i2*kx,i3*ky,(i4-X)*kx+e.x/this.AT,(i5-Y)*ky+e.y/this.AT]})}
 _glyph(s,z,str,col){const g=this.meas;g.font=this.font;g.textBaseline=this.textBaseline;const q=g.measureText(s),fs=parseFloat((/([\d.]+)px/.exec(this.font)||[0,10])[1]),L=Math.max(0,q.actualBoundingBoxLeft)+fs*.15+2/z,R=Math.max(q.width,q.actualBoundingBoxRight)+fs*.15+2/z,U=Math.max(fs*.3,q.actualBoundingBoxAscent)+2/z,D=Math.max(0,q.actualBoundingBoxDescent)+2/z+fs*.1,w=Math.min(this.AT,Math.ceil((L+R)*z)),h=Math.min(this.AT,Math.ceil((U+D)*z));
  if(this.ax+w>this.AT){this.ax=0;this.ay+=this.ah;this.ah=0}if(this.ay+h>this.AT){this._flush();this.txt.clear();this.ax=this.ay=this.ah=0}
  const c=this.tc||(this.tc=document.createElement('canvas')),t=this.tg||(this.tg=c.getContext('2d',{willReadFrequently:true}));c.width=w;c.height=h;t.setTransform(z,0,0,z,L*z,U*z);t.font=this.font;t.textBaseline=this.textBaseline;t.lineJoin='round';if(str){t.strokeStyle=col;t.lineWidth=this.lineWidth;t.strokeText(s,0,0)}else{t.fillStyle=col;t.fillText(s,0,0)}
  const gl=this.gl;gl.activeTexture(gl.TEXTURE0+GLUNITS+1);gl.texSubImage2D(gl.TEXTURE_2D,0,this.ax,this.ay,gl.RGBA,gl.UNSIGNED_BYTE,c);const e={x:this.ax,y:this.ay,w,h,px:L,py:U,adv:q.width};this.ax+=w+1;this.ah=Math.max(this.ah,h+1);return e}
 // ---------- кадр ----------
 begin(){const c=this.canvas;this.frame++;this.W=c.width;this.H=c.height;this.st.length=0;this.reset();this.nv=this.ni=0;this.L=this.main;this.main.cmd.length=0;this.main.cs=null;this.main.clear=true;this.lists.length=0;this.cur=null;this.capt=null;this.stats={};
  // давно не нужное освобождаем: свои холсты удаляем, большие картинки меняем на уменьшенные (совсем не убираем, чтобы не мигали)
  if(this.frame%300===0){const big=this.mem()>110;for(const[k,t]of this.tex)if(this.frame-t.f>(k._gone?120:900)){if(t.img){if(big&&t.k<4&&t.w*t.h>2e5&&!t.wait&&!t.rep)this._load(k,t,4)}else if(!k._gone||k!==INT&&k!==EXT&&k!==STBUF){this.gl.deleteTexture(t.t);this.tex.delete(k)}}}}
 end(){this._flush()}
 _flush(){const gl=this.gl;if(!this.lost){
   if(this.ni){gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(this.ab,0,this.nv*24),gl.STREAM_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,this.I.subarray(0,this.ni),gl.STREAM_DRAW)}
   for(const L of this.lists)this._run(L);this._run(this.main);this.stats.v=(this.stats.v||0)+this.nv}
  for(const L of this.lists)L.cmd=[];this.lists=this.lists.filter(L=>!L.done);this.main.cmd.length=0;this.nv=this.ni=0;this.cur=null}
 _run(L){const gl=this.gl,S=gl,T=L.T;if(!L.cmd.length&&!L.clear&&!(T&&L.done))return;
  const W=T?T.w:this.canvas.width,H=T?T.h:this.canvas.height;gl.bindFramebuffer(gl.FRAMEBUFFER,T?T.fb:null);gl.viewport(0,0,W,H);gl.uniform2f(this.uS,2/W,2/H);
  if(L.clear){gl.clearColor(0,0,0,0);gl.stencilMask(255);gl.clearStencil(0);gl.colorMask(true,true,true,true);gl.clear(L.keep&&T.old?gl.STENCIL_BUFFER_BIT:gl.COLOR_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);if(T)T.old=true;L.clear=false}
  let bl=null,fl=null,st=-1;
  for(const c of L.cmd){if(!c.n)continue;
   if(c.k===9){gl.stencilMask(255);gl.clearStencil(0);gl.clear(gl.STENCIL_BUFFER_BIT);st=-1;continue}
   const on=c.cs?128:0,k=c.k*2+(on?1:0)+(c.eo?32:0);
   if(k!==st){st=k;
    if(c.k===0){gl.colorMask(true,true,true,true);gl.stencilMask(0);if(on){gl.enable(S.STENCIL_TEST);gl.stencilFunc(S.EQUAL,128,128);gl.stencilOp(S.KEEP,S.KEEP,S.KEEP)}else gl.disable(S.STENCIL_TEST)}
    else{gl.enable(S.STENCIL_TEST);gl.stencilMask(c.k>4?255:127);
     if(c.k===1||c.k===4){gl.colorMask(false,false,false,false);gl.stencilFunc(on?S.EQUAL:S.ALWAYS,128,128);if(c.eo)gl.stencilOp(S.KEEP,S.KEEP,S.INVERT);else{gl.stencilOpSeparate(S.FRONT,S.KEEP,S.KEEP,S.INCR_WRAP);gl.stencilOpSeparate(S.BACK,S.KEEP,S.KEEP,S.DECR_WRAP)}}
     else if(c.k>4){gl.colorMask(false,false,false,false);gl.stencilFunc(c.k===5?S.NOTEQUAL:S.EQUAL,c.k===5?128:0,127);gl.stencilOp(S.KEEP,S.KEEP,c.k===5?S.REPLACE:S.ZERO)}
     else{gl.colorMask(c.k===2,c.k===2,c.k===2,c.k===2);gl.stencilFunc(S.NOTEQUAL,0,127);gl.stencilOp(S.KEEP,S.ZERO,S.ZERO)}}}
   if(c.k===0||c.k===2){if(c.b!==bl){bl=c.b;const B=GLBL[bl]||GLBL['source-over'];gl.blendFunc(B[0],B[1])}
    if(c.f!==fl){fl=c.f;const M=glFilter(fl);gl.uniform1i(this.uf,M?1:0);if(M)gl.uniformMatrix3fv(this.uM,true,M)}
    for(let i=0;i<c.t.length;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,c.t[i].t)}}
   gl.drawElements(gl.TRIANGLES,c.n,gl.UNSIGNED_INT,c.i0*4);this.stats.dc=(this.stats.dc||0)+1}
  if(T&&L.done){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.fr);gl.colorMask(true,true,true,true);gl.blitFramebuffer(0,0,T.w,T.h,0,0,T.w,T.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,L.keep?[gl.DEPTH_STENCIL_ATTACHMENT]:[gl.COLOR_ATTACHMENT0,gl.DEPTH_STENCIL_ATTACHMENT]);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}}
}
GL2D.force=/[?&]gl=1/.test(location.search);GL2D.off=/[?&]gl=0/.test(location.search);
let GLX=null;
// холст, который передаётся видеочипу каждый кадр, держим в обычной памяти — иначе его пришлось бы читать обратно
function dynCtx(c){return c.getContext('2d',GLX?{willReadFrequently:true}:undefined)}
function sceneContext(cv){if(!GL2D.off)try{const g=new GL2D(cv);if(g.ok){GLX=g;return g}}catch(e){console.warn('GL2D: '+e.message);
  // холст уже отдан WebGL — ставим на его место чистый
  const n=cv.cloneNode();cv.replaceWith(n);GLX=null;return n.getContext('2d')}return cv.getContext('2d')}
