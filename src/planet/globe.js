// 1 in 100: the planet. Purely visual: it never talks to the server and the game runs the same without it.
{
  const COUNTRIES = [
    "Argentina",
    "Australia",
    "Austria",
    "Bangladesh",
    "Belgium",
    "Brazil",
    "Bulgaria",
    "Canada",
    "Chile",
    "China",
    "Colombia",
    "Côte d’Ivoire",
    "Croatia",
    "Czechia",
    "Denmark",
    "Egypt",
    "Estonia",
    "Finland",
    "France",
    "Gabon",
    "Germany",
    "Ghana",
    "Greece",
    "Hungary",
    "Iceland",
    "India",
    "Indonesia",
    "Ireland",
    "Israel",
    "Italy",
    "Japan",
    "Kenya",
    "Lithuania",
    "Luxembourg",
    "Malaysia",
    "Mali",
    "Mexico",
    "Morocco",
    "Netherlands",
    "New Zealand",
    "Nigeria",
    "Norway",
    "Pakistan",
    "Peru",
    "Philippines",
    "Poland",
    "Portugal",
    "Romania",
    "Saudi Arabia",
    "Sierra Leone",
    "Singapore",
    "South Africa",
    "South Korea",
    "Spain",
    "Sweden",
    "Switzerland",
    "Thailand",
    "Turkey",
    "Ukraine",
    "United Arab Emirates",
    "United Kingdom",
    "United States",
    "Vietnam",
  ];
  const MAP = __MAP__;
  const ANCH_ISO = {
      AF: [66, 34],
      AX: [20, 60.2],
      AL: [20, 41],
      DZ: [3, 28],
      AS: [-170.7, -14.3],
      AD: [1.6, 42.5],
      AO: [17.5, -12.3],
      AI: [-63.1, 18.2],
      AG: [-61.8, 17.1],
      AM: [45, 40.2],
      AW: [-70, 12.5],
      AZ: [47.7, 40.3],
      BS: [-77.4, 25],
      BH: [50.5, 26],
      BB: [-59.5, 13.2],
      BY: [28, 53.5],
      BZ: [-88.6, 17.2],
      BJ: [2.3, 9.5],
      BM: [-64.8, 32.3],
      BT: [90.4, 27.4],
      BO: [-64.7, -16.7],
      BA: [17.8, 44.2],
      BW: [24, -22.2],
      VG: [-64.6, 18.4],
      BN: [114.7, 4.5],
      BF: [-1.7, 12.3],
      BI: [29.9, -3.4],
      KH: [105, 12.7],
      CM: [12.7, 5.7],
      CV: [-23.6, 15.1],
      BQ: [-68.3, 12.2],
      KY: [-81.2, 19.3],
      CF: [20.5, 6.6],
      TD: [18.7, 15.4],
      CX: [105.6, -10.5],
      CC: [96.9, -12.2],
      KM: [43.4, -11.7],
      CG: [15.2, -0.8],
      CK: [-159.8, -21.2],
      CR: [-84.2, 9.9],
      CU: [-79, 21.6],
      CW: [-69, 12.2],
      CY: [33.2, 35],
      DJ: [42.6, 11.7],
      DM: [-61.4, 15.4],
      DO: [-70.5, 18.9],
      CD: [23.6, -2.9],
      EC: [-78.4, -1.4],
      SV: [-88.9, 13.7],
      GQ: [10.4, 1.7],
      ER: [38.7, 15.4],
      SZ: [31.5, -26.5],
      ET: [39.6, 8.6],
      FK: [-59.4, -51.7],
      FO: [-6.9, 62],
      FJ: [178, -17.8],
      GF: [-53.2, 3.9],
      PF: [-149.4, -17.7],
      GM: [-15.4, 13.4],
      GE: [43.5, 42.2],
      GI: [-5.4, 36.1],
      GL: [-42, 72],
      GD: [-61.7, 12.1],
      GP: [-61.5, 16.2],
      GU: [144.8, 13.4],
      GT: [-90.4, 15.7],
      GG: [-2.6, 49.5],
      GW: [-15, 12],
      GY: [-59, 4.8],
      HT: [-72.7, 19],
      HN: [-86.6, 14.8],
      HK: [114.2, 22.3],
      IR: [54.3, 32.6],
      IQ: [43.7, 33],
      IM: [-4.5, 54.2],
      JM: [-77.3, 18.1],
      JE: [-2.1, 49.2],
      JO: [36.8, 31.2],
      KZ: [67, 48],
      KI: [173, 1.4],
      XK: [20.9, 42.6],
      KW: [47.6, 29.3],
      KG: [74.6, 41.5],
      LA: [103.8, 18.5],
      LV: [24.9, 56.9],
      LB: [35.9, 33.9],
      LS: [28.2, -29.6],
      LR: [-9.3, 6.5],
      LY: [18, 27],
      LI: [9.5, 47.2],
      MO: [113.5, 22.2],
      MG: [46.7, -19.4],
      MW: [34.3, -13.2],
      MV: [73.5, 3.2],
      MT: [14.4, 35.9],
      MH: [171.2, 7.1],
      MQ: [-61, 14.7],
      MR: [-10.3, 20.3],
      MU: [57.6, -20.3],
      YT: [45.2, -12.8],
      FM: [158.2, 6.9],
      MD: [28.5, 47.2],
      MC: [7.4, 43.7],
      MN: [103.1, 46.8],
      ME: [19.2, 42.8],
      MS: [-62.2, 16.7],
      MZ: [35.5, -17.3],
      MM: [96.5, 21.2],
      NA: [17.2, -22.1],
      NR: [166.9, -0.5],
      NP: [83.9, 28.2],
      NC: [165.7, -21.3],
      NI: [-85, 12.8],
      NE: [9.4, 17.4],
      NU: [-169.9, -19.1],
      NF: [168, -29],
      KP: [127.2, 40.2],
      MK: [21.7, 41.6],
      MP: [145.7, 15.2],
      OM: [56.1, 20.6],
      PW: [134.6, 7.5],
      PS: [35.3, 32],
      PA: [-80.1, 8.5],
      PG: [145, -6.5],
      PY: [-58.4, -23.2],
      PN: [-128.3, -24.4],
      PR: [-66.4, 18.2],
      QA: [51.2, 25.3],
      RE: [55.5, -21.1],
      RU: [95, 61],
      RW: [29.9, -2],
      BL: [-62.8, 17.9],
      SH: [-5.7, -16],
      KN: [-62.7, 17.3],
      LC: [-61, 13.9],
      MF: [-63.1, 18.1],
      PM: [-56.3, 46.9],
      VC: [-61.2, 13.2],
      WS: [-172.2, -13.7],
      SM: [12.5, 43.9],
      ST: [6.7, 0.5],
      SN: [-14.5, 14.4],
      RS: [20.8, 44.2],
      SC: [55.5, -4.7],
      SX: [-63.1, 18],
      SK: [19.5, 48.7],
      SI: [14.8, 46.1],
      SB: [160, -9.4],
      SO: [45.9, 5.2],
      SS: [30.2, 7.3],
      LK: [80.7, 7.6],
      SD: [29.9, 16],
      SR: [-55.9, 4.1],
      SJ: [18, 78.5],
      SY: [38.5, 35],
      TW: [121, 23.7],
      TJ: [71, 38.5],
      TZ: [34.8, -6.3],
      TL: [125.8, -8.8],
      TG: [0.9, 8.5],
      TK: [-171.8, -9.2],
      TO: [-175.2, -21.2],
      TT: [-61.3, 10.4],
      TN: [9.6, 34.1],
      TM: [59.4, 39.1],
      TC: [-71.8, 21.8],
      TV: [179.2, -8.5],
      UG: [32.4, 1.3],
      UY: [-56, -32.8],
      VI: [-64.8, 18],
      UZ: [63.1, 41.8],
      VU: [167.7, -16.2],
      VA: [12.45, 41.9],
      VE: [-66.2, 7.1],
      WF: [-177.2, -13.3],
      EH: [-12.2, 24.2],
      YE: [47.6, 15.9],
      ZM: [27.8, -13.5],
      ZW: [29.9, -19],
      GN: [-10.9, 10.4],
    },
    ANCH = {};
  const $ = (i) => document.getElementById(i),
    calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  /*SCULPTURES*/
  const SHAPES = SCULPTURES;
  const LIB = `uniform vec3 halo;uniform float t,m,night,px;uniform mat3 R;uniform float yo;uniform sampler2D mp,lt,tx;varying vec2 v;
float hs(vec3 p){p+=vec3(37.,17.,59.);p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .53*ns(p)+.29*ns(p*2.03+1.7)+.18*ns(p*4.1+4.1);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float el(vec3 p,vec3 r){float a=length(p/r);return a*(a-1.)/max(length(p/(r*r)),1e-4);}
float cy(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float co(vec3 p,float r,float h){float s=sign(h),y=p.y*s;h=abs(h);return max((length(p.xz)-r*(1.-y/h))*h/sqrt(h*h+r*r),-y);}
float LO(vec3 p){return atan(p.x,p.z);}
float crat(vec3 p){vec3 q=p*3.2,i=floor(q);float d=1.;for(int j=0;j<8;j++){float f=float(j);vec3 o=vec3(mod(f,2.),mod(floor(f/2.),2.),floor(f/4.))+floor(q-.5)-i;vec3 c=i+o;d=min(d,length(q-c-.3-.4*hs(c))/(.35+.4*hs(c+5.)));}return smoothstep(.55,.8,d)-1.+.6*smoothstep(.2,.0,abs(d-.85));}
vec2 ball5(vec3 p){vec3 a=abs(p);float P=1.618034;float f=max(dot(a,vec3(0.,1.,P)),max(dot(a,vec3(1.,P,0.)),dot(a,vec3(P,0.,1.))))/1.902113/2.32744;float b=0.,s=0.;
 for(int i=0;i<7;i++){vec3 u=i==0?vec3(1.):i==1?vec3(0.,P,.618):i==2?vec3(.618,0.,P):i==3?vec3(P,.618,0.):i==4?vec3(0.,P,-.618):i==5?vec3(-.618,0.,P):vec3(P,-.618,0.);float k=dot(a,u)/1.7320508/2.26728;if(k>b){s=b;b=k;}else s=max(s,k);}
 return f>b?vec2(1.,(f-b)*2.3):vec2(0.,(b-max(f,s))*2.3);}
vec2 tt(vec3 p){float y=p.y/.42;return abs(y)>1.?vec2(0.):texture2D(tx,vec2(fract(LO(p)/6.2831853+.5),.5-.5*y)).rg;}
void earth(vec3 p,vec3 n,out vec3 c,out float g,out vec3 e){vec2 uv=vec2(fract(LO(p)/6.2831853+.5),.5-asin(clamp(p.y,-1.,1.))/3.1415927);
 vec4 q=texture2D(mp,uv);vec2 sz=vec2(2048.,1024.),b=uv*sz-.5,fl=floor(b),w=b-fl;vec4 k=vec4(0.);float ws=0.;for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.),floor(float(i)/2.));float id=floor(texture2D(mp,fract((fl+o+.5)/sz)).r*85.+.5);vec2 u=mix(1.-w,w,o);float s=u.x*u.y*step(.5,id);k+=s*texture2D(lt,vec2((id+.5)/128.,.5));ws+=s;}k=ws>.001?k/ws:vec4(.62,.75,1.,.2);float L=smoothstep(.4,.6,q.g);
 float f=fb(p*7.),la=abs(p.y);vec3 land=mix(vec3(.13,.36,.12),vec3(.75,.58,.32),smoothstep(.62,.12,la+.5*(f-.5))*smoothstep(.35,.6,fb(p*3.+9.)+.12));land=mix(land,vec3(.3,.36,.25),smoothstep(.75,.88,la));land=mix(land,vec3(.95,.97,1.),smoothstep(.9,.95,la+.07*f))*(.7+.6*f);
 vec3 sea=mix(vec3(.01,.13,.5),vec3(.06,.55,.82),smoothstep(.02,.5,q.b));float lum=dot(land,vec3(.33));float a=k.a;
 land=mix(vec3(lum)*.3,mix(land*1.35,k.rgb,.42*smoothstep(.3,.9,a)),smoothstep(.12,.24,a));
 c=mix(sea,land,L);g=(1.-L)*.95;float city=pow(ns(p*46.),3.)*1.9+.42;e=k.rgb*mix(vec3(1.,.78,.42),vec3(1.),step(k.g,.6))*city*L*smoothstep(.3,.75,a);
 float cl=smoothstep(.52,.78,fb(p*2.6+vec3(t*.02,0.,t*.015)+.6*fb(p*5.)));c=mix(c,vec3(1.),cl*.5);e*=1.-cl*.35;g*=1.-cl;}
vec3 lite(vec3 c,float g,vec3 e,vec3 n,float N,float w){vec3 L=normalize(vec3(-.5,.62,.6));float d=dot(n,L);float s=smoothstep(-.12-.1*w,.75,d-N*1.55);float sp=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),mix(12.,70.,min(1.,g)))*g*(1.-N*.8);
 vec3 o=c*(s*1.35*vec3(1.,.97,.9)+vec3(.06,.09,.18)+.24*w+.16*max(0.,n.y)*vec3(.3,.5,1.));o+=sp*.7*vec3(1.,.96,.88);float fr=pow(1.-max(0.,n.z),3.);o+=fr*vec3(.12,.34,.95)*(.75-.3*w);o+=e*(w>.5?1.:mix(1.,.16,s));return o;}
vec4 fin(vec3 o,float a,float ha,vec3 hc){o=o/(1.+.22*o);return vec4(o*a+hc*ha*(1.-a),a+ha*.55*(1.-a));}
`;
  const EARTH =
    LIB +
    `void main(){float d=length(v);vec3 o=vec3(0.);float a=smoothstep(1.+px,1.-px,d);if(d<1.+px){vec2 u=v/max(1.,d);vec3 n=vec3(u,sqrt(max(0.,1.-dot(u,u)))),p=n*R,c,e;float g;earth(p,n,c,g,e);o=lite(c,g,e,n,night,0.);}
 float hh=exp(-(max(d,1.)-1.)*8.)*(1.-smoothstep(1.35,1.8,d))*(.55+.35*dot(v/max(d,.01),vec2(-.6,.75)))*(1.-.45*night);gl_FragColor=fin(o,a,hh,vec3(.22,.5,1.));}`;
  const shapeSrc = ([sh, mt]) =>
    LIB +
    `vec3 nn;float shp(vec3 p){${/\bT\b|\bH\b/.test(sh) ? "vec2 W_=tt(p);float T=W_.x;" : ""}${sh}}
uniform float bm;uniform sampler2D ep;float mapd(vec3 p){float a=length(p)-1.;return m>.985?shp(p):mix(a,shp(p),smoothstep(0.,1.,m));}
void main(){if(dot(v,v)>3.9)discard;vec3 rd=vec3(0.,0.,-1.)*R,o0=vec3(v,1.75)*R;mat2 y=ro(yo);float z=0.,d,md=9.,zm=0.,al=1.;bool hit=false;
 vec3 r2=rd,o2=o0;r2.xz=y*r2.xz;o2.xz=y*o2.xz;
 // One loop does everything: walk to the surface (step 0), feel which way it faces (1 to 4), then how tucked away it is (5).
 // That keeps a single copy of the sculpture in the program, which makes it several times quicker for the graphics card to prepare.
 float st=0.,near=1.;vec3 pp=vec3(0.),K=vec3(0.);nn=vec3(0.);
 for(int i=0;i<96;i++){d=mapd(st<.5?o2+r2*z:pp+K);
  if(st<.5){if(d<md){md=d;zm=z;}bool end=z>3.5||i>=84;if(d<.0022)hit=true;else if(end&&md<px*1.5){hit=true;z=zm;al=1.-md/(px*1.5);}
   if(hit){pp=o2+r2*z;st=1.;K=vec3(1.,-1.,-1.)*.0035;}else{if(end)break;z+=max(d*.85,.0025);}}
  else if(st<4.5){nn+=K*d;st+=1.;K=st<2.5?vec3(-1.,-1.,1.)*.0035:st<3.5?vec3(-1.,1.,-1.)*.0035:st<4.5?vec3(.0035):vec3(0.);if(st>4.5){nn=normalize(nn);K=nn*.09;}}
  else{near=d;break;}}
 vec3 o=vec3(0.);float a=0.;
 if(hit){vec3 p=pp;vec3 n=nn;n.xz=n.xz*y;n=R*n;
  vec3 c=vec3(.5),e=vec3(0.),ec;float g=0.;{vec2 W_=tt(p);float T=W_.x,H=W_.y;vec3 nv=n;{vec3 n=nv;${mt}}}
  float ao=clamp(.45+near/.09*.55,.35,1.);
  vec3 q=normalize(o0+rd*z);ec=texture2D(ep,.5+.246*(R*q).xy).rgb;ec/=1.-.22*ec;float k=smoothstep(-.12,.12,m*1.5-.25-(.5-.5*q.y)-.25*(fb(q*5.)-.5));
  o=mix(ec,lite(c*ao,g,e,n,night*.25,1.),k);o+=vec3(1.,.75,.35)*4.*k*(1.-k)*.9;a=al;}
 float D=length(v),hh=exp(-max(md,0.)*7.5)*(1.-smoothstep(1.4,1.9,D))*.6,eh=exp(-(max(D,1.)-1.)*8.)*(1.-smoothstep(1.35,1.8,D))*(.55+.35*dot(v/max(D,.01),vec2(-.6,.75)))*(1.-.45*night),mm=smoothstep(0.,1.,m);
 vec4 F=fin(o,a,mix(eh,hh,mm)+.3*mm*(1.-mm)*4.*exp(-max(md,0.)*5.)*(1.-smoothstep(1.3,1.85,D)),mix(vec3(.22,.5,1.),halo,mm));
 float rg=(D-.85-1.*bm)*13.,rk=exp(-rg*rg)*(1.-bm)*(1.-bm)*(1.-smoothstep(1.6,1.9,D))*(1.-.75*a);gl_FragColor=F+vec4(vec3(1.,.85,.5)*rk,rk*.4);}`;

  // ---------- the globe ----------
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const VOTE = ["#ffd23f", "#ff86c3", "#5fe0ff", "#a98cff"].map(rgb),
    HOT = rgb("#ff6a5c"),
    WHITE = [1, 1, 1],
    GOLD = VOTE[0],
    RAD = Math.PI / 180;
  const dirOf = (lo, la) => [
    Math.cos(la * RAD) * Math.sin(lo * RAD),
    Math.sin(la * RAD),
    Math.cos(la * RAD) * Math.cos(lo * RAD),
  ];
  const G = (() => {
    const cv = $("gl"),
      gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
    const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/-",
      dots = [],
      of = COUNTRIES.map(() => []);
    {
      let s = 0;
      const seq = [];
      for (; s < MAP.out.length; s += 2)
        for (let n = CH.indexOf(MAP.out[s + 1]) + 1, v = CH.indexOf(MAP.out[s]); n--;) seq.push(v);
      let i = 0;
      for (let la = -58; la <= 84; la += MAP.S) {
        const n = Math.round((360 * Math.cos(la * RAD)) / MAP.S);
        for (let k = 0; k < n; k++) {
          const v = seq[i++];
          if (v) {
            if (v > 1) of[v - 2].push(dots.length);
            dots.push({ p: dirOf(-180 + (360 * (k + 0.5)) / n, la), c: v - 2 });
          }
        }
      }
    }
    const lit = new Float32Array(COUNTRIES.length),
      tint = COUNTRIES.map(() => WHITE.slice()),
      want = COUNTRIES.map(() => ({ l: 0.35, c: WHITE }));
    let bits = [],
      stars = [],
      shake = 0,
      kick = 1,
      wave = 1,
      hop = 0,
      hopK = 0,
      q0 = matchMedia("(pointer:coarse)").matches ? 0.72 : 0.9,
      qE = 1,
      slow = 0,
      T0 = 0;
    let P = [],
      rings = [],
      yaw = 0,
      pitch = 0.35,
      vy = 0,
      goal = null,
      spin = 0.06,
      drag = null,
      cx = 0,
      cy = 0,
      r = 0,
      dpr = 1,
      W = 0,
      H = 0,
      onTap = null,
      sweep = null,
      last = 0;
    const par = gl && gl.getExtension("KHR_parallel_shader_compile"),
      anch = (c) => MAP.anchors[COUNTRIES.indexOf(c)] || ANCH[c];
    const api = {
      hero: false,
      night: 0,
      get yaw() {
        return yaw;
      },
      set spin(v) {
        spin = v;
      },
      set onTap(f) {
        onTap = f;
      },
      ok: !!gl,
    };
    const burst = (p, c, n, v) => {
      if (calm) return;
      for (let i = 0; i < n; i++) {
        const d = [0, 1, 2].map((j) => p[j] * v * (0.5 + Math.random()) + (Math.random() - 0.5) * v * 1.3);
        bits.push({ p: p.map((x) => x * 1.1), d, c, t: 0, l: 0.5 + Math.random() * 0.8 });
      }
    };
    // the planet's shape: prep() builds a sculpture ahead of time, morph() turns the Earth into it
    let shape = null,
      next = null,
      m = 0,
      mTo = 0,
      yo = 0;
    const cache = {};
    api.prep = (key, o = {}) => {
      next = { key, ...o };
      mTo = 0;
    };
    api.morph = (on) => {
      if (on && next && !(gl && cache[next.key]?.u)) return;
      if (on && next) {
        shape = next;
        next = null;
        m = calm ? 1 : 0;
        yo = -yaw + (shape.key === "pie" ? 0.95 : 0);
        hopK = SHAPES[shape.key].hop || 0;
        if (gl) letter(shape);
      }
      mTo = on ? 1 : 0;
    };
    api.boom = () => {
      if (!calm) {
        shake = 1;
        kick = 1.12;
        wave = 0;
      }
      if (!calm)
        for (let i = 0; i < 70; i++) {
          const z = Math.random() * 2 - 1,
            a = Math.random() * 6.28,
            k = Math.sqrt(1 - z * z);
          burst([k * Math.cos(a), z, k * Math.sin(a)], GOLD, 1, 1.5);
        }
    };
    api.kick = () => {
      if (!calm) kick = 0.55;
    };
    let build = () => {},
      letter = () => {};
    const ci = (c) => COUNTRIES.indexOf(c);
    api.look = (c) => {
      const a = anch(c);
      if (a) {
        goal = [-a[0] * RAD, Math.max(-0.7, Math.min(0.8, a[1] * RAD * 0.75))];
      }
    };
    api.countries = (f) =>
      COUNTRIES.forEach((c, i) => {
        const x = f(c);
        want[i] = { l: x[0], c: x[1] || WHITE };
      });
    // a player stands on a dot of their own country
    api.people = (list, rand) => {
      P = list.map((x, i) => {
        const k = ci(x.country),
          o = of[k] || [];
        let p;
        if (o.length) p = dots[o[Math.floor(x.r() * o.length)]].p;
        else {
          const a = anch(x.country) || [0, 0];
          p = dirOf(a[0] + (x.r() - 0.5) * 2.5, a[1] + (x.r() - 0.5) * 2.5);
        }
        return { p, k, me: x.me, h: 0, to: 0, c: WHITE.slice(), cto: WHITE, b: 1, bto: 1, i };
      });
      rings = [];
    };
    const tall = (q) => (q.me ? 0.42 : 0.24 + (q.i % 7) * 0.012);
    api.land = (i, quiet) => {
      const q = P[i];
      if (!q) return;
      q.to = tall(q);
      q.cto = q.me ? HOT : WHITE;
      q.bto = 1;
      if (!quiet) rings.push({ p: q.p, t: 0, c: q.cto });
    };
    api.fall = (i, quiet) => {
      const q = P[i];
      if (!q || !q.to) return;
      q.to = 0;
      if (!quiet) {
        rings.push({ p: q.p, t: 0, c: HOT, big: 1 });
        burst(q.p, HOT, 12, 0.7);
        shake = Math.min(1, shake + 0.1);
      }
    };
    api.paint = (i, c, b = 1) => {
      const q = P[i];
      if (q) {
        q.cto = c;
        q.bto = b;
      }
    };
    api.crown = (i) => {
      const q = P[i];
      if (q) {
        q.to = 0.8;
        q.cto = GOLD;
      }
    };
    api.clear = () => {
      P = [];
      rings = [];
    };
    api.lon = (i) => Math.atan2(P[i].p[0], P[i].p[2]);
    // turn once; call back for each player as they cross the front
    api.turn = (ms, idx, cb, end) => {
      api.stop();
      if (calm || !gl) {
        idx.forEach(cb);
        end();
        return;
      }
      const y0 = yaw,
        ev = idx
          .map((i) => {
            let d = (-api.lon(i) - y0) % (2 * Math.PI);
            if (d > 0) d -= 2 * Math.PI;
            return [-d / (2 * Math.PI), i];
          })
          .sort((a, b) => a[0] - b[0]);
      goal = null;
      sweep = { t: 0, ms, y0, ev, cb, end };
    };
    api.stop = () => {
      if (sweep) {
        const s = sweep;
        sweep = null;
        s.ev.forEach(([, i]) => s.cb(i, true));
        s.end();
      }
    };
    api.drop = () => {
      sweep = null;
    };
    if (!gl) {
      cv.hidden = true;
      return api;
    }

    const prog = (v, f) => {
      const p = gl.createProgram();
      [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ].forEach(([t, s]) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, "precision highp float;" + s);
        gl.compileShader(o);
        if (window.TB && !gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
        gl.attachShader(p, o);
      });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
      const u = {},
        a = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const n = gl.getActiveUniform(p, i).name;
        u[n] = gl.getUniformLocation(p, n);
      }
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) {
        const n = gl.getActiveAttrib(p, i).name;
        a[n] = gl.getAttribLocation(p, n);
      }
      return { p, u, a };
    };
    const CLIP =
      "uniform vec2 C,S;uniform float r;vec4 at(vec2 q){return vec4((C+q*vec2(1.,-1.)*r)/S*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}";
    const ORB =
      "uniform float r2;" + CLIP + "attribute vec2 q;varying vec2 v;void main(){v=q*2.;gl_Position=vec4(q,0.,1.);}";
    const earth = prog(ORB, EARTH),
      paste = prog(
        CLIP + "attribute vec2 q;varying vec2 v;void main(){v=q*.5+.5;gl_Position=at(q*2.);}",
        "uniform sampler2D s;varying vec2 v;void main(){gl_FragColor=texture2D(s,v);}"
      );
    // compiling a sculpture can take a while, so it is only ever done in the background; ready() says whether it can be drawn yet
    const fin = (p) => {
      const u = {},
        a = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const n = gl.getActiveUniform(p, i).name;
        u[n] = gl.getUniformLocation(p, n);
      }
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) {
        const n = gl.getActiveAttrib(p, i).name;
        a[n] = gl.getAttribLocation(p, n);
      }
      return { p, u, a };
    };
    build = (key, src) => {
      if (cache[key] || !(src || SHAPES[key])) return;
      const p = gl.createProgram();
      [
        [gl.VERTEX_SHADER, ORB],
        [gl.FRAGMENT_SHADER, shapeSrc(src || SHAPES[key])],
      ].forEach(([t, x]) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, "precision highp float;" + x);
        gl.compileShader(o);
        gl.attachShader(p, o);
      });
      gl.linkProgram(p);
      cache[key] = { wait: p };
    };
    api.build = (key, src) => build(key, src);
    api.ready = (key) => {
      const c = cache[key];
      if (!c || c.bad) return false;
      if (c.u) return true;
      if (par ? !gl.getProgramParameter(c.wait, par.COMPLETION_STATUS_KHR) : !SHAPES[key]) return false;
      if (!gl.getProgramParameter(c.wait, gl.LINK_STATUS)) {
        c.bad = 1;
        console.warn("shape", key, gl.getProgramInfoLog(c.wait));
        return false;
      }
      cache[key] = fin(c.wait);
      return true;
    };
    const tex = (unit, w, h, data, filt) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      [
        [gl.TEXTURE_MIN_FILTER, filt],
        [gl.TEXTURE_MAG_FILTER, filt],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
      return t;
    };
    tex(0, 1, 1, new Uint8Array(4), gl.LINEAR);
    const litPx = new Uint8Array(128 * 4);
    tex(1, 128, 1, litPx, gl.NEAREST);
    tex(2, 1, 1, new Uint8Array(4), gl.LINEAR);
    // land: red is the country number, green a soft coastline, blue shallow water
    const im = new Image();
    im.onload = () => {
      const w = 2048,
        h = 1024,
        c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, w, h),
        a = d.data;
      let f = new Float32Array(w * h),
        g = new Float32Array(w * h);
      for (let i = 0; i < f.length; i++) f[i] = a[i * 4] ? 255 : 0;
      const blur = (R) => {
        for (const [n, k, st, ln] of [
          [h, w, 1, w],
          [w, 1, w, h],
        ]) {
          for (let j = 0; j < n; j++) {
            const o = j * k;
            let s = 0;
            for (let i = -R; i <= R; i++) s += f[o + Math.min(ln - 1, Math.max(0, i)) * st];
            for (let i = 0; i < ln; i++) {
              g[o + i * st] = s / (2 * R + 1);
              s += f[o + Math.min(ln - 1, i + R + 1) * st] - f[o + Math.max(0, i - R) * st];
            }
          }
          [f, g] = [g, f];
        }
      };
      blur(1);
      for (let i = 0; i < f.length; i++) a[i * 4 + 1] = f[i];
      blur(9);
      blur(9);
      for (let i = 0; i < f.length; i++) {
        a[i * 4 + 2] = f[i];
        a[i * 4 + 3] = 255;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(a.buffer));
    };
    im.src = LAND;
    letter = (n) => {
      const up = (c) => {
          gl.activeTexture(gl.TEXTURE2);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        },
        c = document.createElement("canvas"),
        x = c.getContext("2d");
      if (n.svg) {
        c.width = 512;
        c.height = 320;
        const i = new Image();
        i.onload = () => {
          if (shape !== n) return;
          x.drawImage(i, 0, 0, 512, 320);
          up(c);
        };
        i.src =
          "data:image/svg+xml," +
          encodeURIComponent(
            n.svg.replace(
              "<svg ",
              `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="${n.svg.includes("0 0 20 20") ? 600 : 400}" `
            )
          );
        return;
      }
      c.width = 2048;
      c.height = 256;
      x.fillStyle = "#000";
      x.fillRect(0, 0, 2048, 256);
      if (n.text) {
        x.font = "900 250px Archivo,Arial,sans-serif";
        x.textBaseline = "middle";
        const w = x.measureText(n.text).width + 130,
          k = Math.max(1, Math.round(2048 / w)),
          sc = 2048 / k / w;
        x.scale(sc, 1);
        for (let j = -1; j <= k; j++) {
          let X = 1024 / sc - (w - 130) / 2 + (j - Math.floor(k / 2)) * w;
          for (const l of n.text) {
            x.fillStyle = l === n.hi ? "#ff0" : "#f00";
            x.fillText(l, X, 142);
            X += x.measureText(l).width;
          }
        }
      }
      up(c);
    };
    // a picture the graphics card can draw on and then read back, kept in one of its texture slots
    const canvasOf = (slot, n) => {
      const t = tex(slot, n, n, null, gl.LINEAR),
        f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { f, t };
    };
    let fbo = null,
      snap = null,
      fN = 0;
    const target = (n) => {
      if (n === fN) return;
      fN = n;
      if (fbo) {
        gl.deleteFramebuffer(fbo.f);
        gl.deleteTexture(fbo.t);
      }
      fbo = canvasOf(3, n);
    };
    for (let i = 0; i < 150; i++) stars.push([Math.random(), Math.random(), 0.4 + Math.random(), Math.random() * 6]);
    const glow = prog(
      CLIP +
        "attribute vec3 p;attribute vec2 o;attribute vec4 c;attribute vec2 t;varying vec4 k;varying vec3 v;varying vec2 w;void main(){v=vec3(p.xy+o,p.z);k=c;w=t;gl_Position=at(v.xy);}",
      // t.y picks the shape: <=1 beam, 2..3 round glow, 4..5 ring
      `varying vec4 k;varying vec3 v;varying vec2 w;void main(){if(v.z<0.&&dot(v.xy,v.xy)<1.)discard;float a;
     if(w.y<1.5)a=(1.-abs(w.x))*(.3+.7*w.y*w.y);else if(w.y<3.5){float d=length(vec2(w.x,(w.y-2.5)*2.));a=max(0.,1.-d);a=a*a*a*1.3+smoothstep(.24,.16,d);}
     else{float d=length(vec2(w.x,(w.y-5.)*1.));a=smoothstep(.78,.92,d)*smoothstep(1.,.94,d);}
     a*=k.a;gl_FragColor=vec4(k.rgb*a,a*.85);}`
    );
    const mk = (d, u) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, d, u || gl.STATIC_DRAW);
      return b;
    };
    const bq = mk(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])),
      bg = gl.createBuffer();
    const bind = (P2, b, n, size, stride = 0, off = 0) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(P2.a[n]);
      gl.vertexAttribPointer(P2.a[n], size, gl.FLOAT, false, stride, off);
    };
    const R = new Float32Array(9);
    const rot = (p) => [
      R[0] * p[0] + R[3] * p[1] + R[6] * p[2],
      R[1] * p[0] + R[4] * p[1] + R[7] * p[2],
      R[2] * p[0] + R[5] * p[1] + R[8] * p[2],
    ];
    const setR = () => {
      const a = Math.cos(yaw),
        b = Math.sin(yaw),
        c = Math.cos(pitch),
        d = Math.sin(pitch);
      R.set([a, d * b, -c * b, 0, c, d, b, -d * a, c * a]);
    };
    const wrap = (x) => x - 2 * Math.PI * Math.round(x / (2 * Math.PI));
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
      last = now;
      const hole = document.querySelector(".hole");
      if (!hole) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }
      const b = hole.getBoundingClientRect(),
        nd = Math.min(3, devicePixelRatio || 1),
        w = cv.clientWidth,
        h = cv.clientHeight;
      if (w !== W || h !== H || nd !== dpr) {
        W = w;
        H = h;
        dpr = nd;
        cv.width = w * dpr;
        cv.height = h * dpr;
        gl.viewport(0, 0, cv.width, cv.height);
      }
      const H1 = api.hero,
        tr = H1 ? Math.min(w * 0.3, h * 0.25) : Math.min(b.width, b.height) * 0.39,
        tx = H1 ? w / 2 : b.left + b.width / 2,
        ty = H1 ? h * 0.4 : b.top + b.height * 0.53;
      if (!r) {
        r = tr;
        cx = tx;
        cy = ty;
      }
      const e = calm ? 1 : 1 - Math.exp(-dt * 7);
      r += (tr - r) * e;
      cx += (tx - cx) * e;
      cy += (ty - cy) * (scrolled > now - 200 && !H1 ? 1 : e);
      const real = [cx, cy, r];
      T0 += dt;
      shake *= Math.exp(-dt * 5);
      kick += (1 - kick) * Math.min(1, dt * 3.5);
      if (!calm) {
        cx += Math.sin(T0 * 71) * shake * 7;
        cy += Math.cos(T0 * 83) * shake * 7;
        hop = hopK * m * Math.abs(Math.sin(T0 * 3.6));
        cy -= hop * r * 0.34;
      }
      r *= kick;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (cy + r * 1.5 < 0) {
        [cx, cy, r] = real;
        return;
      }
      // motion
      if (sweep) {
        const s = sweep;
        s.t += dt * 1000;
        const t = Math.min(1, s.t / s.ms),
          f = t === 1 ? 1 : t - (Math.sin(2 * Math.PI * t) * 0.8) / (2 * Math.PI); // slow while it faces you, quick round the back
        yaw = s.y0 - f * 2 * Math.PI;
        pitch += (0.16 - pitch) * dt * 3;
        while (s.ev.length && s.ev[0][0] <= f) s.cb(s.ev.shift()[1]);
        if (f >= 1) {
          sweep = null;
          yaw = wrap(yaw);
          s.end();
        }
      } else if (drag) {
      } else if (goal) {
        const d = wrap(goal[0] - yaw);
        yaw += d * Math.min(1, dt * 3.2);
        pitch += (goal[1] - pitch) * Math.min(1, dt * 3.2);
        if (Math.abs(d) < 0.01) goal = null;
      } else {
        yaw += vy * dt - (calm ? 0 : spin * dt);
        vy *= Math.exp(-dt * 2.5);
      }
      setR();
      // land
      COUNTRIES.forEach((_, i) => {
        const z = Math.min(1, dt * 5);
        lit[i] += (want[i].l - lit[i]) * z;
        for (let j = 0; j < 3; j++) tint[i][j] += (want[i].c[j] - tint[i][j]) * z;
      });
      litPx.fill(0);
      for (let i = 1; i < 128; i++) {
        const o = i * 4,
          k = i - 2,
          a = k >= 0 && k < lit.length;
        litPx[o] = 255 * (a ? tint[k][0] : 0.62);
        litPx[o + 1] = 255 * (a ? tint[k][1] : 0.75);
        litPx[o + 2] = 255 * (a ? tint[k][2] : 1);
        litPx[o + 3] = 255 * (a ? lit[k] : 0.2);
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 128, 1, gl.RGBA, gl.UNSIGNED_BYTE, litPx);
      if (mTo > m) m = Math.min(1, m + dt / 1.05);
      else m = Math.max(0, m - dt / 0.7);
      wave = Math.min(1, wave + dt / 0.9);
      if (!calm && shape && m > 0 && m < 1) {
        const y = 1 - (2 * (m * 1.7 - 0.5)) / 0.7;
        if (Math.abs(y) < 0.98)
          for (let i = Math.round(dt * 150 + Math.random()); i-- > 0;) {
            const a = Math.random() * 6.283,
              k = Math.sqrt(1 - y * y);
            burst([k * Math.cos(a), y, k * Math.sin(a)], Math.random() < 0.3 ? WHITE : GOLD, 1, 0.55);
          }
      }
      const uni = (q) => {
        gl.useProgram(q.p);
        gl.uniform2f(q.u.C, cx, cy);
        gl.uniform2f(q.u.S, W, H);
        gl.uniform1f(q.u.r, r);
      };
      // the planet is drawn at a size this device can keep up with, then placed
      // 30 frames a second is normal in Low Power Mode, so only a real struggle (under about 20) lowers the detail, and never far
      const sculpt = m > 0.001 && shape && cache[shape.key]?.u && cache[shape.key];
      if (dt > 0.05) slow++;
      else slow = Math.max(0, slow - 0.5);
      if (slow > 24) {
        if (sculpt) q0 = Math.max(0.42, q0 * 0.85);
        else qE = Math.max(0.7, qE * 0.9);
        slow = 0;
      }
      target(
        Math.max(64, Math.min(sculpt ? 1300 : 2048, Math.round((real[2] * 4 * dpr * (sculpt ? q0 : qE)) / 64) * 64))
      );
      gl.disable(gl.BLEND);
      api.nightNow = (api.nightNow || 0) + (api.night - (api.nightNow || 0)) * Math.min(1, dt * 1.5);
      const paint = (pr, to, size) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, to.f);
        gl.viewport(0, 0, size, size);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(pr.p);
        const U = pr.u;
        gl.uniform1f(U.t, T0 % 600);
        gl.uniform1f(U.night, api.nightNow);
        gl.uniform1f(U.px, 4 / size);
        gl.uniformMatrix3fv(U.R, false, R);
        gl.uniform1i(U.mp, 0);
        gl.uniform1i(U.lt, 1);
        if (pr !== earth) {
          gl.uniform1i(U.tx, 2);
          gl.uniform1i(U.ep, 4);
          gl.uniform1f(U.m, m);
          gl.uniform1f(U.yo, yo);
          gl.uniform1f(U.bm, wave);
          gl.uniform3f(U.halo, ...(shape.key === "sun" ? [1, 0.55, 0.15] : [0.3, 0.5, 1]));
        }
        bind(pr, bq, "q", 2);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      // while one melts into the other, the Earth is drawn to a picture of its own for the sculpture to fade from
      if (sculpt && m < 1) {
        snap ??= canvasOf(4, 640);
        paint(earth, snap, 640);
      }
      paint(sculpt || earth, fbo, fN);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // beams, heads, ripples
      const V = [],
        quad = (pts) => {
          for (const j of [0, 1, 2, 2, 1, 3]) V.push(...pts[j]);
        };
      const spr = (q, s, c, a) =>
        quad(
          [
            [-1, 2],
            [1, 2],
            [-1, 3],
            [1, 3],
          ].map(([x, y]) => [...q, x * s, (y - 2.5) * 2 * s, ...c, a, x, y])
        );
      {
        const a = 0.15 + 0.85 * (api.nightNow || 0);
        for (const [x, y, z, p] of stars)
          spr(
            [(x * W - cx) / r, -(y * H - cy) / r, 1.0001],
            (z * 2.2) / r,
            WHITE,
            a * (0.45 + 0.3 * Math.sin(T0 * z * 2 + p))
          );
      }
      const nStar = V.length;
      rings = rings.filter((g) => (g.t += dt * 1.5) < 1);
      for (const g of rings) {
        const q = g.p,
          n = Math.hypot(q[0], q[2]) || 1,
          u = [q[2] / n, 0, -q[0] / n],
          v = [q[1] * u[2], q[2] * u[0] - q[0] * u[2], -q[1] * u[0]],
          s = (g.big ? 0.3 : 0.13) * (1 - (1 - g.t) ** 3),
          c = [...g.c, (1 - g.t) * 0.95];
        if (rot(q)[2] < 0) continue;
        quad(
          [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ].map(([x, y]) => [
            ...rot([0, 1, 2].map((j) => q[j] * 1.004 + (u[j] * x + v[j] * y) * s)),
            0,
            0,
            ...c,
            x,
            5 + y,
          ])
        );
      }
      bits = bits.filter((b) => (b.t += dt / b.l) < 1);
      for (const b of bits) {
        b.d[1] -= dt * 0.5;
        for (let j = 0; j < 3; j++) b.p[j] += b.d[j] * dt;
        spr(rot(b.p), 0.045 * (1 - b.t), b.c, 1 - b.t);
      }
      let me = null;
      const wpx = Math.max(1.6 / r, 0.0085);
      for (const q of P) {
        const z = Math.min(1, dt * (q.to ? 6 : 4));
        q.h += (q.to - q.h) * z;
        q.b += (q.bto - q.b) * z;
        for (let j = 0; j < 3; j++) q.c[j] += (q.cto[j] - q.c[j]) * Math.min(1, dt * 9);
        if (q.h < 0.006) continue;
        const a = rot(q.p),
          t = a.map((x) => x * (1 + q.h)),
          n = Math.hypot(a[0], a[1]) || 1,
          s = wpx * (q.me ? 1.7 : 1),
          nx = (-a[1] / n) * s,
          ny = (a[0] / n) * s;
        quad([
          [...a, nx, ny, ...q.c, q.b, 1, 0],
          [...a, -nx, -ny, ...q.c, q.b, -1, 0],
          [...t, nx, ny, ...q.c, q.b, 1, 1],
          [...t, -nx, -ny, ...q.c, q.b, -1, 1],
        ]);
        spr(t, q.me ? 0.085 : 0.05, q.c, q.b);
        if (q.me) me = t;
      }
      const draw = (V) => {
        if (!V.length) return;
        uni(glow);
        gl.bindBuffer(gl.ARRAY_BUFFER, bg);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW);
        [
          ["p", 3, 0],
          ["o", 2, 12],
          ["c", 4, 20],
          ["t", 2, 36],
        ].forEach(([n, s, o]) => bind(glow, bg, n, s, 44, o));
        gl.drawArrays(gl.TRIANGLES, 0, V.length / 11);
      };
      draw(V.slice(0, nStar));
      uni(paste);
      gl.uniform1i(paste.u.s, 3);
      bind(paste, bq, "q", 2);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      draw(V.slice(nStar));
      const tag = $("you");
      if (tag) {
        const show = me && (me[2] > 0 || Math.hypot(me[0], me[1]) > 1);
        tag.style.opacity = show ? 1 : 0;
        if (show) tag.style.transform = `translate(${cx - b.left + me[0] * r + 9}px,${cy - b.top - me[1] * r - 20}px)`;
      }
      [cx, cy, r] = real;
    }
    let scrolled = 0;
    addEventListener("scroll", () => (scrolled = performance.now()), { passive: true });
    addEventListener("pointerdown", (e) => {
      if (sweep || api.hero || !e.target.closest?.(".hole")) return;
      drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType === "touch" };
      vy = 0;
      goal = null;
    });
    addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      yaw += dx / r;
      vy = (dx / r) * 30;
      if (!drag.touch) pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - drag.y) / r));
      drag.x = e.clientX;
      drag.y = e.clientY;
    });
    const up = (e) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      vy = Math.max(-3, Math.min(3, vy));
      if (e.type === "pointerup" && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8 && onTap) {
        const x = (e.clientX - cx) / r,
          y = -(e.clientY - cy) / r,
          m = x * x + y * y;
        if (m > 1) return;
        const q = [x, y, Math.sqrt(1 - m)],
          w = [0, 3, 6].map((i) => R[i] * q[0] + R[i + 1] * q[1] + R[i + 2] * q[2]);
        let best = 0.9965,
          k = -1;
        dots.forEach((o) => {
          const s = o.p[0] * w[0] + o.p[1] * w[1] + o.p[2] * w[2];
          if (o.c >= 0 && s > best) {
            best = s;
            k = o.c;
          }
        });
        if (k >= 0) onTap(COUNTRIES[k]);
      }
    };
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    requestAnimationFrame(frame);
    return api;
  })();

  // ---------- what the game may ask the planet to show ----------
  const byCat = { logic: "neon", history: "outback", sports: "silver" },
    nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const night = (v) => {
    G.night = v;
    document.documentElement.style.setProperty("--night", v);
  };
  /** Which sculpture an answer becomes. The server says so once the question has closed: "tower", "silver|2ND" or "flag|[…]". */
  const pick = (o, plain) => {
    const [key, text, light] = (o.look || "").split("|");
    if (o.svg) return { key: "flag", svg: o.svg };
    if (key === "flag" && World.drawFlag) return { key, svg: World.drawFlag(JSON.parse(text)) };
    return SCULPTURES[key] && key !== "flag" ? { key, text: text || plain.text, hi: light } : plain;
  };
  let men = [],
    ME = "",
    gen = 0,
    timers = [],
    endHero = null;
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const reset = () => {
    gen++;
    timers.forEach(clearTimeout);
    timers = [];
    endHero?.();
    G.drop();
    G.onTap = null;
  };
  const alive = () => men.filter((x) => x.in),
    tally = (l) => l.reduce((b, x) => ((b[x.country] = (b[x.country] || 0) + 1), b), {});
  const light = () => {
    const by = tally(alive()),
      full = tally(men);
    G.countries((c) =>
      full[c]
        ? by[c]
          ? [0.72 + (0.28 * by[c]) / full[c], c === ME ? HOT : WHITE]
          : [0.13, WHITE]
        : [0.24, [0.62, 0.75, 1]]
    );
  };
  // each seat keeps its spot in its country, so beams don't jump about as people join
  const seat = (list) => {
    const nth = {};
    men = list.map((x, i) => {
      const n = (nth[x.country] = (nth[x.country] || 0) + 1);
      let h = 7;
      for (const ch of x.country + n) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
      return {
        ...x,
        i,
        in: true,
        r: () => {
          h = (Math.imul(h ^ (h >>> 15), 1597334677) + 12345) >>> 0;
          return h / 4294967296;
        },
      };
    });
    G.people(men);
  };
  const drop = (x, quiet) => {
    x.in = false;
    G.fall(x.i, quiet);
  };
  const pickOut = (outs, meOut) => {
    const dead = [];
    for (const [c, n] of Object.entries(outs)) {
      const l = alive().filter((x) => x.country === c && (!x.me || meOut));
      l.sort((a, b) => !!b.me - !!a.me);
      dead.push(...l.slice(0, n));
    }
    const me = men.find((x) => x.me);
    if (meOut && me?.in && !dead.includes(me)) dead.push(me);
    return dead;
  };
  const cap = (big, small, hit) => {
    const c = $("cap");
    if (!c) return;
    if (big !== null) c.firstChild.textContent = big;
    c.lastChild.textContent = small;
    if (hit !== undefined) c.classList.toggle("hit", hit);
  };
  async function ready(key, ms) {
    if (!G.ok) return false;
    G.build(key);
    const t = performance.now();
    while (!G.ready(key)) {
      if (performance.now() - t > ms) return false;
      await nap(40);
    }
    return true;
  }

  // the big moment: the page clears, the planet becomes the answer, and the wrong players fall off it.
  // "until" is a hard stop set by the game, so the room's clock is never held up.
  async function hero(shape, spare, big, first, dead, left, until, after, note) {
    const my = gen,
      land = () => {
        dead.forEach((x) => x.in && drop(x, true));
        light();
        after?.();
      },
      room = () => until - Date.now();
    const turnInto = (s) => {
      const { src, ...k } = s;
      G.prep(k.key, k);
      G.morph(true);
    };
    if (!G.ok) {
      land();
      return;
    }
    if (shape.src) G.build(shape.key, shape.src);
    if (room() < 2300 || !G.ok) {
      land();
      return;
    }
    let done = false;
    const at = (f, ms) =>
        later(() => {
          if (!done) f();
        }, ms),
      t0 = performance.now();
    cap(big, first, false);
    G.hero = true;
    document.body.classList.add("heroic");
    endHero = () => {
      if (done) return;
      done = true;
      endHero = null;
      G.stop();
      G.hero = false;
      document.body.classList.remove("heroic");
      land();
    };
    at(() => endHero?.(), room());
    // the camera moves in while this device finishes the sculpture; if it can't in time, the answer is written round the planet instead
    const use = (await ready(shape.key, Math.min(1900, room() - 2300)))
      ? shape
      : (await ready(spare.key, 60))
        ? spare
        : null;
    World.last = [use?.key || "none", Math.round(performance.now() - t0)];
    if (done || my !== gen) return;
    if (use) turnInto(use);
    at(
      () => {
        G.boom();
        cap(null, first, true);
      },
      calm ? 60 : 1000
    );
    at(
      () => {
        let n = alive().length;
        G.turn(
          Math.max(700, room() - 650),
          dead.map((x) => x.i),
          (i, q) => {
            if (men[i].in) {
              drop(men[i], q);
              n--;
            }
            light();
            if (!q) cap(null, `${n} still in`);
          },
          () =>
            cap(
              null,
              dead.length
                ? left
                  ? `${dead.length} fell. ${left} still in.`
                  : "Everyone fell. The world is dark."
                : note || "Nobody fell"
            )
        );
      },
      calm ? 200 : 1300
    );
  }
  document.addEventListener(
    "click",
    (e) => {
      if (endHero && !e.target.closest(".dock,.an")) endHero();
    },
    true
  );

  window.World = {
    setup(iso) {
      for (const c in iso) if (ANCH_ISO[iso[c]]) ANCH[c] = ANCH_ISO[iso[c]];
    },
    ok: G.ok,
    lobby(c, onTap) {
      reset();
      G.morph(false);
      night(0.12);
      G.spin = 0.05;
      this.country(c);
      G.onTap = onTap;
    },
    // the front page of the family game: the planet keeps turning into something new
    async parade(keys) {
      reset();
      const my = gen;
      men = [];
      G.clear();
      G.morph(false);
      night(0.55);
      G.spin = 0.12;
      for (let i = 0; my === gen; i = (i + 1) % keys.length) {
        await nap(i ? 900 : 500);
        if (!(await ready(keys[i], 6000))) return;
        if (my !== gen) return;
        G.prep(keys[i], {});
        G.morph(true);
        await nap(calm ? 9000 : 4200);
        if (my === gen) G.morph(false);
      }
    },
    country(c) {
      ME = c;
      G.countries((x) => (x === c ? [1, HOT] : [0.62, WHITE]));
      if (!c) {
        men = [];
        G.clear();
        return;
      }
      seat([{ country: c, me: true }]);
      G.land(0);
      G.look(c);
    },
    // the waiting room: a beam for each real person as they arrive
    wait(list, me) {
      const by = tally(men),
        want = {};
      list.forEach((x) => (want[x.c] = x.n));
      const same = this.waiting && Object.keys({ ...by, ...want }).every((c) => (by[c] || 0) === (want[c] || 0));
      if (same) return;
      const old = this.waiting ? by : {};
      if (!this.waiting) {
        reset();
        G.morph(false);
        night(0.15);
        G.spin = 0.3;
      }
      this.waiting = true;
      ME = me;
      const l = [];
      let mine = false;
      for (const c in want)
        for (let j = 0; j < want[c]; j++) {
          const isMe = c === me && !mine;
          if (isMe) mine = true;
          l.push({ country: c, me: isMe, was: j < (old[c] || 0) });
        }
      if (!mine) l.push({ country: me, me: true });
      seat(l);
      men.forEach((x) => G.land(x.i, x.was));
      light();
    },
    // the full room takes its places. "gone" is who fell earlier, for a player coming back after a reload
    start(cin, me, quick, gone) {
      this.waiting = false;
      reset();
      G.morph(false);
      night(0.15);
      ME = me;
      G.spin = 0.7;
      let mine = false;
      const l = [];
      for (const c in cin)
        for (let j = 0; j < cin[c]; j++) {
          const isMe = c === me && !mine;
          if (isMe) mine = true;
          l.push({ country: c, me: isMe });
        }
      seat(l);
      light();
      men.forEach((x, i) =>
        quick || calm || x.me
          ? G.land(i, quick)
          : later(
              () => {
                if (x.in) G.land(i);
              },
              200 + i * 32
            )
      );
      ["letters", "neon", "silver", "outback"].forEach((k, i) => later(() => G.build(k), 300 + i * 500));
      (gone || []).forEach(([outs, meOut]) => pickOut(outs, meOut).forEach((x) => drop(x, true)));
      light();
    },
    ask(k, n, isFlag) {
      reset();
      G.morph(false);
      G.kick();
      night(0.15 + (0.85 * k) / (n - 1));
      G.spin = 0.035;
      G.look(ME);
      men.forEach((x) => (x.in ? G.land(x.i, true) : G.fall(x.i, true)));
      light();
      if (isFlag) G.build("flag");
      if (k === n - 1) G.build("sun");
    },
    reveal(o) {
      const my = gen,
        dead = pickOut(o.outs, o.meOut),
        txt = o.answer === "6" ? "SIX" : o.answer.toUpperCase(),
        spare = { key: byCat[o.cat] || "letters", text: txt };
      hero(pick(o, spare), spare, o.answer, o.first, dead, o.left, Date.now() + o.ms, () => {
        if (o.won)
          ready("sun", 1500).then((r) => {
            if (r && my === gen) {
              G.prep("sun");
              G.morph(true);
              G.boom();
            }
          });
      });
    },
    // the finish: watch the room go out question by question, then crown whoever lasted longest
    result(all, me, n, won) {
      this.waiting = false;
      reset();
      if (!won) G.morph(false);
      night(1);
      G.spin = 0.25;
      ME = me;
      seat(all.map((p) => ({ country: p.c, me: !!p.me, out: p.out })));
      men.forEach((x) => G.land(x.i, true));
      light();
      const last = Math.max(...men.map((x) => x.out)),
        fallAt = (k) => {
          men.forEach((x) => {
            if (x.in && x.out < k) drop(x, calm);
          });
          light();
        };
      for (let k = 1; k <= last; k++) calm ? fallAt(k) : later(() => fallAt(k), 1000 + k * 480);
      later(
        () => {
          G.crown(0);
          G.look(men[0].country);
        },
        calm ? 0 : 1600 + last * 480
      );
    },
    // party mode: a beam for each player, spread round the planet. Nobody falls: everyone plays every question.
    party(n) {
      if (this.pn === n && !G.hero) return;
      const fresh = !this.pn;
      this.pn = n;
      if (fresh) {
        reset();
        G.morph(false);
        night(0.55);
        G.spin = 0.12;
      }
      const c = [
          "United Kingdom",
          "Brazil",
          "Japan",
          "South Africa",
          "United States",
          "India",
          "Australia",
          "Egypt",
          "Canada",
          "Norway",
          "Kenya",
          "Argentina",
          "Italy",
          "Thailand",
          "Mexico",
          "Nigeria",
          "Iceland",
          "China",
          "Spain",
          "Peru",
        ],
        was = men.length;
      seat(Array.from({ length: n }, (_, i) => ({ country: c[i % c.length] })));
      men.forEach((x, i) => G.land(i, i < was));
      light();
    },
    partyAsk(k, n, isFlag, inNow) {
      reset();
      if (inNow !== undefined && alive().length !== inNow) {
        this.pn = -1;
        G.hero = false;
        this.party(inNow);
      }
      G.morph(false);
      G.kick();
      night(0.4 + (0.6 * k) / n);
      G.spin = 0.12;
      ["xred", "xgreen", "xsnow", "xpud"].forEach((s, i) => later(() => G.build(s), 200 + i * 600));
      if (isFlag) G.build("flag");
      if (k === n - 1) G.build("sun");
    },
    partyReveal(o) {
      const my = gen,
        txt = o.answer === "6" ? "SIX" : o.answer.toUpperCase(),
        spare = { key: o.plain || byCat[o.cat] || "letters", text: txt };
      if (my === gen)
        hero(
          pick(o, spare),
          spare,
          o.answer,
          o.note,
          (o.dead || []).map((i) => men[i]).filter((x) => x && x.in),
          o.left || 0,
          Date.now() + o.ms,
          null,
          o.note
        );
    },
    partyEnd() {
      reset();
      night(1);
      G.spin = 0.3;
      ready("sun", 2500).then((r) => {
        if (r) {
          G.prep("sun");
          G.morph(true);
          G.boom();
        }
      });
    },
    off() {
      this.waiting = false;
      reset();
      G.morph(false);
    },
  };
}
