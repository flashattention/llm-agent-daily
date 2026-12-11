const FS=`precision highp float;uniform float t,s,aur;uniform vec2 R;uniform vec3 dT,dM,dH,nT,nM,nH,b0,b1,n0,n1,rD,rN,a1,a2,hzG,hzN;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
float crest(float x,float base,float amp,float fr,float ph){return base+amp*sin(x*fr+ph)+amp*.8*fb(vec2(x*fr*.6+ph,ph*.3))-.12*x*x;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/R.y;
 float night=1.;
 /* dusk: pale lilac top, mauve middle, pink horizon */
 vec3 dTop=dT,dMid=dM,dHor=dH;vec3 nTop=nT,nMid=nM,nHor=nH;
 float hz=.36-.1*smoothstep(.05,.6,s);
 vec3 top=mix(dTop,nTop,night),mid=mix(dMid,nMid,night),hor=mix(dHor,nHor,night*.85);
 vec3 col=mix(hor,mid,smoothstep(hz,hz+.35,uv.y));col=mix(col,top,smoothstep(hz+.3,1.05,uv.y));
 col+=mix(hzG,hzN,night)*exp(-abs(uv.y-hz-.02)*9.)*.35;
 /* aurora curtains at night */
 for(int i=0;i<3;i++){float fi=float(i);float ay=hz+.42+.07*fi-.1*fb(vec2(uv.x*1.4+fi*3.1+t*.04,t*.05+s*2.));float band=exp(-abs(uv.y-ay)*(7.-fi*1.5))*smoothstep(ay-.32,ay,uv.y);float rays=.5+.5*fb(vec2(uv.x*22.+fi*7.+s*8.,t*.22));col+=mix(a1,a2,fi*.5+.25*sin(uv.x*3.+t*.2))*band*rays*aur*night*.55;}
 /* soft haze bands */
 col=mix(col,mix(mix(dT,vec3(1.),.4),nM*2.,night),fb(vec2(p.x*1.2+t*.01,uv.y*4.))*.18*smoothstep(1.,.2,uv.y));
 /* round dot field of the original (dusk only) */
 vec2 q=gl_FragCoord.xy/7.;vec2 g=floor(q),f=fract(q)-.5;float r=h(g);float on=step(.6,r)*smoothstep(.45,1.,uv.y+.12*fb(p*2.+t*.05))*(1.-night);
 col=mix(col,vec3(1.,.96,.99),smoothstep(.3,.16,length(f))*on*(.5+.5*sin(t*(.8+r*2.)+r*40.))*.55);
 /* three dune layers, back to front, with parallax */
 float sc=s;
 for(int i=0;i<3;i++){float fi=float(i);
  float drift=sc*(1.2+fi*2.4)+t*.008*(fi+1.);
  float base=hz-.02-fi*.1-sc*(.015+fi*.05);
  float c=crest(p.x+drift,base*1.+.0,.035+fi*.02,1.2+fi*.5,fi*2.1);
  float m=smoothstep(c+.004,c-.004,uv.y);
  float shade=smoothstep(c-.3,c,uv.y);
  vec3 body=mix(mix(b0,n0,night),mix(b1,n1,night),pow(shade,2.4-fi*.4));
  body*=1.-fi*.18;
  float rim=exp(-abs(uv.y-c)*(70.-fi*12.))*mix(.6,.35,night);
  body+=mix(rD,rN,night)*rim*(1.-fi*.25);
  float ripple=.5+.5*sin(uv.y*90.+fb(vec2(p.x+drift,uv.y)*4.)*7.);body*=.9+.1*ripple*shade;
  col=mix(col,body,m);}
 col=mix(col,vec3(0.),smoothstep(.16,-.02,uv.y)*.85);
 col+=(h(gl_FragCoord.xy+t)-.5)*.025;gl_FragColor=vec4(col,1.);}`;