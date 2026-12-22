// What the planet can turn into. Each sculpture is a list of parts, and each part is:
//   [ distance to its surface, colour, shininess 0 to 1, glow ]
// The graphics card draws a sculpture by walking along each ray until the nearest part is close enough to touch.
// The planet has radius 1. +x is right, +y is up, +z comes towards the player. t is the time in seconds.
// These little functions write GLSL (the graphics card's language), so numbers must always end up with a decimal point.
const f = (n) => (typeof n === "string" ? n : Number.isInteger(n) ? n + "." : String(n));
const v3 = (x, y, z) => `vec3(${f(x)},${f(y)},${f(z)})`;
const hex = (h) => v3(...[1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)));
const at = (x, y, z, q = "p") => `(${q}-${v3(x, y, z)})`;
const ball = (x, y, z, r, q) => `(length(${at(x, y, z, q)})-${f(r)})`;
const egg = (x, y, z, a, b, c, q) => `el(${at(x, y, z, q)},${v3(a, b, c)})`;
const stick = (a, b, r, q = "p") => `cap(${q},${v3(...a)},${v3(...b)},${f(r)})`;
const box = (x, y, z, a, b, c, round = 0.02, q) =>
  `(bx(${at(x, y, z, q)},${v3(a - round, b - round, c - round)})-${f(round)})`;
const tube = (x, y, z, r, h, q) => `cy(${at(x, y, z, q)},${f(r)},${f(h)})`; // standing upright, h is half its height
const hoop = (x, y, z, R, r, q) => `(length(vec2(length(${at(x, y, z, q)}.xz)-${f(R)},${at(x, y, z, q)}.y))-${f(r)})`; // lying flat
const ring = (x, y, z, R, r, q) => `(length(vec2(length(${at(x, y, z, q)}.xy)-${f(R)},${at(x, y, z, q)}.z))-${f(r)})`; // facing you
const cone = (x, y, z, r, h, q) => `co(${at(x, y, z, q)},${f(r)},${f(h)})`; // stands on y, pointing up
const melt = (k, ...d) => d.reduce((a, b) => `sm(${a},${b},${f(k)})`);
const both = (...d) => d.reduce((a, b) => `min(${a},${b})`);
const cut = (a, b) => `max(${a},-(${b}))`;
const mixed = (a, b, amount) => `mix(${hex(a)},${hex(b)},${amount})`;
const GLOSS = 0.9,
  SPLIT = "vec3 q=vec3(abs(p.x),p.yz);"; // q is p with the left side folded onto the right, so one ear makes two

/** Turn a list of parts into the two pieces of shader code: how far away the surface is, and what it's made of there. */
const sculpt = (before, parts, step = 0.8) => [
  `${before}float d_=9.;${parts.map((p) => `d_=min(d_,${p[0]});`).join("")}return d_*${f(step)};`,
  `${before}float b_=9.,d_;${parts.map(([d, colour, shine = 0.3, glow]) => `d_=${d};if(d_<b_){b_=d_;c=${colour[0] === "#" ? hex(colour) : colour};g=${f(shine)};e=${glow ? (typeof glow === "number" ? `c*${f(glow)}` : glow) : "vec3(0.)"};}`).join("")}`,
];
const skin = (distance, material) => ["return " + distance + ";", material]; // one surface with a painted-on pattern

const CITY = "mix(vec3(.05,.07,.16),vec3(.1,.13,.26),ns(p*5.))",
  LIGHTS = "vec3(1.,.75,.4)*step(.8,hs(floor(p*24.)))*.9";
const WINDOWS = "vec3(1.,.8,.45)*step(.62,hs(floor(p*15.)))*.8";
const nightCity = [ball(0, 0, 0, 1), CITY, 0.3, LIGHTS];
const sand = [`(length(p)-1.-.02*sin(p.y*22.+4.*ns(p*3.)))`, mixed("#c98a3c", "#f5cf86", "ns(p*6.)")];
const sea = (r = 0.92) => [
  `(length(p)-${f(r)}-.05*sin(p.x*7.+t*2.)*sin(p.z*6.-t*1.6))`,
  mixed("#04307f", "#2fb5e0", "smoothstep(.3,.8,ns(p*5.+t*.4))"),
  1,
];
const snow = (r = 0.95) => [`(length(p)-${f(r)}-.03*fb(p*3.))`, mixed("#c4dcff", "#ffffff", "ns(p*4.)"), 0.4];
const eye = (x, y, z, r = 0.1) => [
  ball(x, y, z, r, "q"),
  `length(${at(x - 0.02, y + 0.03, z + r * 0.8, "q")})<${f(r * 0.45)}?vec3(1.):vec3(.03)`,
  1,
];
const wood = mixed("#7a4420", "#c98d52", "ns(p*vec3(3.,22.,3.))"),
  gold = mixed("#a8660a", "#ffdc6b", ".5+.5*sin(reflect(vec3(0.,0.,-1.),n).y*6.)");
const steel = mixed("#3c4660", "#ffffff", ".5+.5*sin(reflect(vec3(0.,0.,-1.),n).y*7.+1.)");

const bigCat = (fur, extra = []) =>
  sculpt(SPLIT, [
    [melt(0.12, egg(0, 0, 0, 0.88, 0.9, 0.9), ball(0.62, 0.7, 0.1, 0.24, "q")), fur],
    [ball(0.62, 0.7, 0.22, 0.15, "q"), "#5b2c1c"],
    [melt(0.08, egg(0.17, -0.3, 0.84, 0.25, 0.2, 0.2, "q"), egg(0, -0.5, 0.74, 0.18, 0.14, 0.16)), "#fff3df"],
    [egg(0, -0.13, 1, 0.14, 0.09, 0.1), "#3a1a1a", 1],
    [ball(0.33, 0.2, 0.8, 0.12, "q"), `length(${at(0.31, 0.2, 0.93, "q")})<.075?vec3(.02):vec3(1.,.78,.15)`, 1],
    ...extra,
  ]);
const gem = (dark, light) =>
  sculpt("vec3 q=p;q.xz*=ro(floor(LO(p)/.7854+.5)*-.7854);", [
    [
      "max(p.y-.5,max(q.z*.72+p.y*.69-.86,q.z*.7-p.y*.71-.7))",
      `mix(${hex(dark)},${hex(light)},.5+.5*sin(dot(nn,vec3(9.,13.,7.))+t*1.5))`,
      1,
      `mix(${hex(dark)},vec3(1.),step(.93,hs(floor(nn*7.+floor(t*3.)))))*.5`,
    ],
  ]);
const bauble = (dark, light, trim) => [
  "float d=length(p)-.97-.05*T;vec3 q=p-vec3(0.,1.02,0.);d=min(d,max(length(q.xz)-.2-.012*sin(LO(p)*16.),abs(q.y)-.09));return min(d,length(vec2(length(q.xy-vec2(0.,.18))-.1,q.z))-.022);",
  `if(p.y>.93&&length(p.xz)<.32)c=vec3(1.,.78,.25);else{c=${mixed(dark, light, ".5+.5*sin(reflect(vec3(0.,0.,-1.),n).y*6.+1.5*fb(p*2.))")};c=mix(c,${hex(trim)},max(smoothstep(.02,0.,abs(abs(p.y)-.54)-.02),T));}g=1.;`,
];
const pud = "float a=LO(p),w=.52+.1*sin(a*5.)+.06*sin(a*11.+1.);";

const SCULPTURES = {
  // ---- planets that carry the written answer ----
  city: [
    "vec3 q=p;float a=atan(p.x,p.y),k=clamp(floor(a/.21+.5),-6.,6.);q.xy*=ro(-k*.21);float w=clamp(floor(p.z/.3+.5),-1.,1.);q.z-=w*.3;float h=.12+.5*pow(hs(vec3(k,w,2.)),1.6)*(1.-abs(k)*.07);return min(length(p)-.95-.07*T,max(max(abs(q.x)-.07,abs(q.z)-.08),abs(q.y-.8)-.2-h))*.75;",
    `if(length(p)<1.04){c=mix(${CITY},vec3(1.),T);e=T>.5?vec3(1.,.8,.45)*.5:${LIGHTS};}else{c=vec3(.12,.16,.32);e=${WINDOWS};}g=.5;`,
  ],
  silver: [
    "return length(p)-.97-.07*T-.02*smoothstep(.02,0.,abs(abs(p.y)-.52));",
    `c=mix(${steel},vec3(1.,.78,.25),T);g=1.;`,
  ],
  notes: [
    "float d=length(p)-.8-.05*T;for(int i=0;i<4;i++){float k=float(i);vec3 q=p;q.xz*=ro(t*.5+k*1.57);q-=vec3(0.,.12+.22*sin(k*2.+t*1.3),1.22);d=min(d,min(el(q,vec3(.13,.09,.07)),cap(q,vec3(.11,0.,0.),vec3(.11,.42,0.),.02)));d=min(d,cap(q,vec3(.11,.42,0.),vec3(.26,.27,0.),.028));}for(int i=0;i<5;i++)d=min(d,length(vec2(length(p.xz)-1.22,p.y-.24+.12*float(i)))-.007);return d*.8;",
    `if(length(p)<1.){c=mix(vec3(.12,.05,.3)+.2*fb(p*4.),vec3(1.,.9,.6),T);g=.8;}else{c=${gold};g=1.;e=c*.35;}`,
  ],
  xred: bauble("#730008", "#ff1a1a", "#ffd659"),
  xgreen: bauble("#00381a", "#0d9e40", "#fff7e6"),
  xsnow: [
    "return length(p)-.97-.05*T;",
    "c=mix(vec3(.72,.85,1.),vec3(1.),fb(p*4.));e=vec3(.5,.6,.7)*step(.985,hs(floor(p*60.)))*(1.-T)*(.5+.5*sin(t*3.+hs(floor(p*60.)+3.)*40.));c=mix(c*.92,vec3(.85,.05,.1),T);g=.25;",
  ],
  xpud: [
    pud + "return length(p)-.95-.045*smoothstep(w-.03,w+.03,p.y)-.06*T;",
    pud +
      "c=mix(vec3(.2,.08,.03),vec3(.42,.19,.07),fb(p*9.));c=mix(c,vec3(.08,.03,.02),step(.8,ns(p*13.)));c=mix(c,vec3(1.,.98,.92),smoothstep(w-.03,w+.03,p.y));c=mix(c,vec3(1.,.86,.45),T);g=.5;",
  ],

  // ---- space ----
  jupiter: skin(
    "length(p)-1.",
    "float w=fb(vec3(p.x*2.+t*.1,p.y*9.,p.z*2.)),s=length(vec2(p.x-.2,(p.y+.32)*1.8));c=mix(vec3(.62,.36,.2),vec3(.98,.88,.7),.5+.5*sin(p.y*17.+w*5.));if(p.z>0.)c=mix(c,vec3(.8,.2,.08)*(.8+.4*sin(s*50.-t*2.)),smoothstep(.3,.24,s));g=.2;"
  ),
  saturn: sculpt("vec3 q=p;q.yz*=ro(-.35);q.xy*=ro(.25);float r=length(q.xz);", [
    [ball(0, 0, 0, 0.74), "mix(vec3(.7,.5,.28),vec3(1.,.88,.62),.5+.5*sin(q.y*20.+fb(p*3.)))"],
    [
      "max(abs(q.y)-.012,abs(r-1.28)-.34)",
      "vec3(.95,.8,.58)*(.45+.55*ns(vec3(r*32.,1.,1.)))*(abs(r-1.36)<.025?.2:1.)",
      0.3,
      0.15,
    ],
  ]),
  uranus: sculpt("vec3 q=p;q.xy*=ro(1.35);q.yz*=ro(.3);float r=length(q.xz);", [
    [ball(0, 0, 0, 0.85), mixed("#5fc9d6", "#d5fbff", ".5+.5*q.y"), 0.7],
    ["max(abs(q.y)-.008,abs(r-1.3)-.05)", "#e8ffff", 0.3, 0.5],
  ]),
  venus: skin(
    "length(p)-1.",
    "float w=fb(p*vec3(2.,5.,2.)+2.*fb(p*2.+t*.15));c=mix(vec3(.72,.33,.06),vec3(1.,.9,.55),smoothstep(.25,.75,w));e=vec3(1.,.4,.05)*pow(w,4.)*1.5;g=.3;"
  ),
  mercury: skin(
    "(length(p)-1.-crat(p)*.05)*.8",
    "c=mix(vec3(.3,.28,.27),vec3(.72,.66,.6),fb(p*5.));g=.2;e=vec3(1.,.5,.15)*pow(max(0.,-nn.x*.7+nn.y*.5),4.)*.7;"
  ),
  moon: sculpt("", [
    ["(length(p)-.98-crat(p*1.2)*.05)", "vec3(.66,.66,.7)*(.6+.6*fb(p*5.))", 0.1],
    [stick([0.1, 0.9, 0.2], [0.1, 1.65, 0.2], 0.016), "#ffffff", 1],
    [
      "(bx(p-vec3(.36,1.47,.2+.03*sin(p.x*14.+t*4.)),vec3(.25,.16,.008))-.005)",
      "p.x<.32&&p.y>1.46?vec3(.1,.15,.5):mix(vec3(.85,.05,.1),vec3(1.),step(.5,fract(p.y*11.)))",
    ],
  ]),
  rocket: sculpt("p.xy*=ro(.35);p.y+=.06*sin(t*2.);float a=floor(LO(p)/1.5708+.5)*1.5708;vec3 q=p;q.xz*=ro(-a);", [
    ["(length(vec3(p.x,p.y*.33,p.z))-.4)*.8", "p.y>.62?vec3(.9,.1,.1):vec3(.95)", 0.8],
    [ring(0, 0.3, 0.38, 0.17, 0.045), "#ffc83d", 1],
    [ball(0, 0.3, 0.26, 0.17), "#4fc3ff", 1, 0.4],
    ["max(bx(q-vec3(0.,-.85,.42),vec3(.035,.32,.24)),q.z*.8+q.y*.6+.02)", "#e01b24", 0.8],
    [
      "(length(vec3(p.x,(p.y+1.35)*.45,p.z))-.2-.04*ns(p*9.+vec3(0.,t*14.,0.)))*.6",
      "#ffb020",
      0,
      "mix(vec3(1.,.95,.6),vec3(1.,.25,.02),smoothstep(-1.1,-1.7,p.y))*1.6",
    ],
  ]),
  hole: sculpt("vec3 q=p;q.yz*=ro(-.42);q.xy*=ro(.2);float r=length(q.xz);", [
    [ball(0, 0, 0, 0.52), "#000000", 0],
    [ring(0, 0, 0, 0.6, 0.025), "#ffffff", 0, "vec3(1.,.8,.5)*1.6"],
    [
      "max(abs(q.y)-.02,abs(r-1.12)-.42)",
      "#ff9a30",
      0,
      "mix(vec3(1.,.95,.8),vec3(.9,.16,.02),smoothstep(.75,1.5,r))*(.35+1.5*pow(ns(vec3(r*9.,LO(q)*2.5+t*3.-r*5.,1.)),2.))*1.2",
    ],
  ]),
  atom: sculpt("vec3 q=abs(p)-.17,u=p,w=p,x=p;u.yz*=ro(.3);w.xy*=ro(1.05);w.yz*=ro(.3);x.xy*=ro(-1.05);x.yz*=ro(.3);", [
    [ball(0, 0, 0, 0.23, "q"), "p.x*p.y*p.z>0.?vec3(.95,.15,.15):vec3(.15,.4,1.)", 1, 0.25],
    ...["u", "w", "x"].flatMap((q, i) => [
      [hoop(0, 0, 0, 1.2, 0.014, q), "#8fd4ff", 0.5, 0.8],
      [ball(`1.2*cos(t*2.4+${f(i * 2)})`, 0, `1.2*sin(t*2.4+${f(i * 2)})`, 0.09, q), "#fff2a0", 1, 1],
    ]),
  ]),
  water: sculpt("p.xz*=ro(.3*sin(t));p.y-=.1;", [
    [ball(0, 0.15, 0, 0.82), "#e8202c", 1],
    [ball(0.75, -0.55, 0.1, 0.48, "vec3(abs(p.x),p.yz)"), "#f6f8ff", 1],
  ]),
  twin: sculpt("p.xy*=ro(.3);p.xz*=ro(.4*sin(t));", [
    [ball(0.5, 0, 0, 0.66, "vec3(abs(p.x),p.yz)"), "#2f6bff", 1],
    [stick([-0.5, 0.25, 0.3], [0.5, 0.25, 0.3], 0.2), "#a9c5ff", 1],
  ]),

  // ---- animals ----
  lion: bigCat(mixed("#d98a2b", "#f7c06a", "ns(p*8.)"), [
    [
      "(max(abs(p.z+.12)-.3,length(p.xy)-1.2-.09*sin(atan(p.y,p.x)*15.+sin(t*2.)*.4))-.04)*.7",
      mixed("#6b2c0c", "#b4571a", "ns(vec3(atan(p.y,p.x)*14.,length(p.xy)*3.,1.))"),
    ],
  ]),
  tiger: bigCat(
    "p.y<-.35&&p.z>.5?vec3(1.,.95,.88):mix(vec3(.98,.5,.08),vec3(.05,.03,.03),smoothstep(.45,.62,sin(p.y*15.+abs(p.x)*5.+2.*ns(p*4.)))*step(.22,abs(p.x)+max(0.,p.y-.35)))"
  ),
  cheetah: bigCat(
    "mix(vec3(.95,.72,.34),vec3(.09,.05,.03),max(smoothstep(.68,.74,ns(p*9.)),step(abs(abs(p.x)-.24-.1*p.y),.035)*step(p.y,.16)*step(-.4,p.y)*step(.5,p.z)))"
  ),
  cat: bigCat("mix(vec3(.35,.36,.42),vec3(.2,.2,.26),step(.5,sin(p.y*20.+3.*ns(p*3.))))", [
    [
      both(...[-0.08, 0.02, 0.12].map((y) => stick([0.25, -0.3 + y / 2, 0.95], [0.95, -0.3 + y * 2, 0.9], 0.012, "q"))),
      "#ffffff",
    ],
  ]),
  panda: sculpt(SPLIT, [
    [egg(0, 0, 0, 1, 0.9, 0.88), "#fbfbf7"],
    [ball(0.7, 0.72, 0, 0.29, "q"), "#141416"],
    [egg(0.36, 0.13, 0.7, 0.23, 0.29, 0.2, "q"), "#141416"],
    eye(0.32, 0.17, 0.89, 0.09),
    [egg(0, -0.28, 0.82, 0.3, 0.2, 0.2), "#ffffff"],
    [egg(0, -0.19, 1, 0.13, 0.08, 0.07), "#141416", 1],
    [
      stick([-0.9, -0.75, 0.8], [0.9, -0.45, 0.95], 0.07),
      "mix(vec3(.2,.6,.12),vec3(.5,.85,.3),step(.1,fract(p.x*3.)))",
    ],
  ]),
  elephant: sculpt(SPLIT + "float s=sin(t*1.6);", [
    [
      melt(
        0.12,
        egg(0, 0.1, 0, 0.78, 0.85, 0.8),
        stick([0, -0.1, 0.7], [0, -0.65, 1.02], 0.24),
        stick([0, -0.65, 1.02], ["s*.12", -1.15, 1], 0.17),
        stick(["s*.12", -1.15, 1], ["s*.35", -1.42, 1.2], 0.13)
      ),
      mixed("#76808f", "#a5afbd", "ns(p*vec3(5.,16.,5.))"),
    ],
    [
      `el(${at("1.02+.05*s", 0.15, -0.05, "q")},vec3(.55,.68,.12))`,
      mixed("#8a94a3", "#d9a7a7", "smoothstep(.35,.1,length(q.xy-vec2(1.,.12)))"),
    ],
    eye(0.36, 0.25, 0.68, 0.085),
    [
      melt(
        0.05,
        stick([0.32, -0.4, 0.72], [0.45, -0.75, 1], 0.075, "q"),
        stick([0.45, -0.75, 1], [0.42, -0.8, 1.3], 0.045, "q")
      ),
      "#fffbea",
      0.8,
    ],
  ]),
  giraffe: sculpt(SPLIT + "float w=.05*sin(t*1.5);", [
    [
      melt(0.15, egg(0, -0.55, -0.1, 0.72, 0.6, 0.85), stick([0, -0.3, 0.3], ["w", 1, 0.45], 0.2)),
      mixed("#ffe2a4", "#a5561a", "smoothstep(.07,.1,abs(ns(p*5.)-.5))"),
    ],
    [melt(0.1, egg("w", 1.12, 0.55, 0.23, 0.24, 0.26), egg("w", 1, 0.82, 0.16, 0.13, 0.2)), "#f2c777"],
    [stick([0.1, 1.3, 0.45], [0.13, 1.55, 0.42], 0.04, "q"), "#7a4420"],
    [egg(0.33, 1.2, 0.42, 0.15, 0.07, 0.05, "q"), "#e2a95a"],
    eye(0.19, 1.17, 0.68, 0.055),
    [stick([0.4, -0.9, 0.35], [0.42, -1.6, 0.4], 0.11, "q"), "#f2c777"],
  ]),
  penguin: Object.assign(
    sculpt(SPLIT + "float w=.12*sin(t*6.);", [
      [egg(0, 0, 0, 0.85, 1.12, 0.78), "#14161f", 0.6],
      [egg(0, -0.18, 0.2, 0.66, 0.86, 0.66), "#ffffff"],
      [egg(0.26, 0.45, 0.42, 0.3, 0.3, 0.3, "q"), "#ffffff"],
      eye(0.26, 0.52, 0.7, 0.075),
      ["(length(vec3(p.x,p.y-.32,(p.z-.75)*.5))-.13)*.7", "#ffa31a", 0.7],
      [`el(${at("1.+w*.6", "-.1+w", 0, "q")},vec3(.16,.6,.28))`, "#14161f"],
      [egg(0.35, -1.1, 0.4, 0.27, 0.09, 0.36, "q"), "#ff9612"],
    ]),
    { hop: 0.5 }
  ),
  whale: sculpt("p.y+=.06*sin(t*1.8);vec3 u=vec3(p.xy,abs(p.z));", [
    [
      melt(
        0.25,
        egg(-0.2, -0.05, 0, 1.05, 0.72, 0.75),
        stick([0.6, 0, 0], [1.25, ".45+.1*sin(t*2.)", 0], 0.16),
        `el(${at(1.4, ".6+.1*sin(t*2.)", 0.25, "u")},vec3(.2,.07,.34))`
      ),
      "p.y<-.28+.1*p.x?mix(vec3(.85,.93,1.),vec3(.5,.65,.8),step(.6,fract(p.z*9.))):vec3(.1,.32,.68)",
      0.8,
    ],
    [ball(-0.72, 0, 0.56, 0.075, "u"), "#05070d", 1],
    [egg(-0.1, -0.5, 0.75, 0.3, 0.07, 0.3, "u"), "#1b4f9c"],
    [
      both(...[-0.3, 0, 0.3].map((x) => stick([-0.35, 0.6, 0], [-0.35 + x, "1.2+.12*sin(t*7.)", 0], 0.045))),
      "#c9f1ff",
      1,
      0.5,
    ],
  ]),
  octopus: sculpt(
    "vec3 q=p;float k=floor(LO(p)/.7854);q.xz*=ro(-(k+.5)*.7854);float s=sin(t*2.+k*1.7)*.12;" +
      "vec3 w=vec3(abs(p.x),p.yz);",
    [
      [
        melt(
          0.18,
          egg(0, 0.35, 0, 0.75, 0.88, 0.72),
          stick([0, -0.2, 0.42], [0, "-.75+s", 0.85], 0.19, "q"),
          stick([0, "-.75+s", 0.85], ["s", "-.8-s", 1.3], 0.12, "q"),
          stick(["s", "-.8-s", 1.3], ["s*2.", "-.45+s", 1.5], 0.07, "q")
        ),
        mixed("#d6246e", "#ff8fb0", "ns(p*7.)"),
        0.7,
      ],
      [ball(0.3, 0.3, 0.62, 0.17, "w"), "length(w-vec3(.28,.3,.79))<.09?vec3(.02):vec3(1.)", 1],
    ],
    0.7
  ),
  butterfly: sculpt(
    SPLIT + "float w=.75*sin(t*4.)*.8;q.xz*=ro(w);",
    [
      [
        both(`el(${at(0.7, 0.42, 0, "q")},vec3(.68,.6,.06))`, `el(${at(0.55, -0.5, 0, "q")},vec3(.48,.5,.06))`),
        "length((q.xy-vec2(.7,.42))/vec2(.68,.6))>.78&&length((q.xy-vec2(.55,-.5))/vec2(.48,.5))>.75?mix(vec3(.05,.03,.05),vec3(1.),step(.8,ns(q*13.))):mix(vec3(1.,.45,.05),vec3(.05,.03,.05),smoothstep(.04,.0,abs(sin(atan(q.y,q.x)*6.))*.3))",
        0.5,
        "vec3(.25,.08,0.)*step(length(q.xy-vec2(.7,.42)),.4)",
      ],
      [stick([0, -0.6, 0], [0, 0.55, 0], 0.11), "#1a1014", 0.7],
      [stick([0.03, 0.6, 0], [0.3, 1.15, 0.1], 0.02, "vec3(abs(p.x),p.yz)"), "#1a1014"],
    ],
    0.65
  ),
  bat: sculpt(
    SPLIT + "float w=.45*sin(t*7.);q.y-=q.x*q.x*.25*sin(t*7.)*1.4;",
    [
      [melt(0.06, ball(0, 0, 0, 0.5), "(length(vec3((q.x-.27)*1.6,(q.y-.52)*.7,q.z*1.6))-.18)*.6"), "#3b3246"],
      [
        "max(max(abs(q.z)-.03,length(q.xy-vec2(.75,-.25))-.85),max(q.y-.42,.13*abs(sin(q.x*7.))-q.y-.42+q.x*.1))",
        mixed("#241c30", "#6b4a80", "smoothstep(.0,.3,abs(sin(q.x*7.)))"),
      ],
      [ball(0.17, 0.08, 0.44, 0.085, "q"), "#ffdd33", 1, 0.9],
      [cone(0.09, -0.32, 0.45, 0.04, -0.13, "q"), "#ffffff", 1],
    ],
    0.6
  ),
  snail: sculpt(
    "p.x+=.05*sin(t);vec3 u=vec3(p.xy,abs(p.z));float a=atan(p.y-.15,p.x+.15),r=length(p.xy-vec2(-.15,.15));",
    [
      [
        "(length(vec3(p.xy-vec2(-.15,.15),p.z*1.25))-.86-.05*sin(a-log(r+.05)*7.))*.75",
        mixed("#8a4a1c", "#ffcf87", ".5+.5*sin(a-log(r+.05)*7.)"),
        0.8,
      ],
      [
        melt(0.2, stick([-1.2, -0.85, 0], [0.8, -0.85, 0], 0.16), stick([0.8, -0.8, 0], [1.15, -0.1, 0], 0.18)),
        mixed("#b9a55a", "#e8dc9a", "ns(p*12.)"),
        0.8,
      ],
      [stick([1.12, 0, 0.08], [1.3, 0.42, 0.18], 0.035, "u"), "#d8ca84"],
      [ball(1.3, 0.45, 0.18, 0.075, "u"), "#101010", 1],
    ]
  ),
  unicorn: sculpt(SPLIT, [
    [melt(0.15, egg(0, 0.2, 0, 0.62, 0.72, 0.66), egg(0, -0.45, 0.5, 0.4, 0.42, 0.42)), "#fdfaff", 0.6],
    [egg(0.42, 0.95, 0, 0.13, 0.27, 0.1, "q"), "#fbe3f0"],
    [
      cone(0, 0.75, 0.38, 0.15, 0.95),
      "mix(vec3(1.,.72,.15),vec3(1.,.95,.6),step(.5,fract(p.y*7.+LO(p-vec3(0.,0.,.38))*.16)))",
      1,
      0.4,
    ],
    eye(0.36, 0.22, 0.52, 0.12),
    [ball(0.14, -0.5, 0.9, 0.05, "q"), "#e9a5c4"],
    [
      "(length(vec3(p.x,p.y-.15,p.z+.45)*vec3(1.,.8,1.))-.78-.12*sin(p.y*9.+p.x*5.+t*2.))*.6",
      ".6+.4*cos(p.y*4.+p.x*3.+vec3(0.,2.1,4.2))",
      0.5,
    ],
  ]),
  shark: sculpt(
    "vec3 q=p;float k=floor((LO(p)-t*.7)/2.0944+.5)*2.0944+t*.7;q.xz*=ro(-k);",
    [sea(0.95), ["max(max(abs(q.z-.42)-.04,.7-q.y),max(q.x*.781+q.y*.625-.86,-.99*q.x+.144*q.y-.32))", "#5c6878", 0.8]],
    0.7
  ),
  duck: Object.assign(
    sculpt("vec3 u=vec3(p.xy,abs(p.z));", [
      [
        melt(
          0.12,
          egg(0.15, -0.4, 0, 1, 0.62, 0.75),
          stick([0.9, -0.2, 0], [1.2, 0.2, 0], 0.12),
          ball(-0.45, 0.52, 0, 0.53)
        ),
        "#ffd21f",
        0.8,
      ],
      [egg(-1.02, 0.45, 0, 0.26, 0.09, 0.22), "#ff7a12", 0.8],
      [ball(-0.7, 0.68, 0.36, 0.085, "u"), "#0a0a0a", 1],
      [egg(0.3, -0.25, 0.65, 0.5, 0.3, 0.16, "u"), "#ffc20a", 0.8],
    ]),
    { hop: 0.4 }
  ),
  owl: sculpt(SPLIT, [
    [
      melt(0.1, egg(0, 0, 0, 0.88, 1.02, 0.8), stick([0.45, 0.75, 0.1], [0.66, 1.15, 0.1], 0.1, "q")),
      mixed("#5b3a1e", "#a97a48", "step(.5,fract(p.y*7.+.3*abs(sin(p.x*12.))))"),
    ],
    [
      egg(0, -0.35, 0.3, 0.58, 0.6, 0.6),
      mixed("#e8cfa0", "#9b6c3c", "smoothstep(.1,.2,abs(sin(p.x*12.))*.5*fract(p.y*8.))"),
    ],
    [egg(0.33, 0.38, 0.6, 0.34, 0.34, 0.16, "q"), "#f3e2bd"],
    [
      ball(0.32, 0.38, 0.68, 0.2, "q"),
      "length(q-vec3(.31,.38,.88))<.11?vec3(.02):vec3(1.,.72,.05)",
      1,
      "vec3(.2,.12,0.)",
    ],
    [cone(0, 0.24, 0.84, 0.1, -0.28), "#ffb020", 0.8],
  ]),
  dino: sculpt("vec3 u=vec3(p.xy,abs(p.z));float s=.08*sin(t*1.6);", [
    [
      melt(
        0.22,
        egg(0.1, -0.35, 0, 0.8, 0.55, 0.55),
        stick([-0.5, -0.2, 0], [-0.85, "1.+s", 0], 0.17),
        egg(-1.05, "1.12+s", 0, 0.32, 0.18, 0.18),
        stick([0.7, -0.4, 0], [1.6, "-.75-s", 0], 0.13),
        stick([-0.3, -0.7, 0.32], [-0.3, -1.25, 0.34], 0.17, "u"),
        stick([0.5, -0.7, 0.32], [0.5, -1.25, 0.34], 0.17, "u")
      ),
      mixed("#2e8b3a", "#8fd65a", "smoothstep(.45,.6,ns(p*6.))"),
      0.5,
    ],
    [`(length(${at(-1.1, "1.2+s", 0.15, "u")})-.05)`, "#050505", 1],
    [
      both(...[-0.45, -0.15, 0.15, 0.45, 0.75].map((x, i) => cone(x, 0.12 - Math.abs(i - 2) * 0.09, 0, 0.13, 0.3))),
      "#ff8a2b",
    ],
  ]),

  // ---- things ----
  honey: sculpt(
    "vec2 h=vec2(LO(p)*3.8197,asin(clamp(p.y/length(p),-1.,1.))*3.8),r=vec2(1.,1.732),a=mod(h,r)-r*.5,b=mod(h-r*.5,r)-r*.5,k=abs(dot(a,a)<dot(b,b)?a:b);float x=max(dot(k,vec2(.5,.866)),k.x);vec3 q=p;q.xz*=ro(-t*.9);q-=vec3(0.,.3+.1*sin(t*5.),1.32);vec3 u=vec3(q.xy,abs(q.z));",
    [
      [
        "(length(p)-1.03+.1*smoothstep(.45,.36,x))",
        `x>.4?${hex("#e79a1a")}:${hex("#ffb52e")}`,
        1,
        "x>.4?vec3(0.):vec3(.45,.2,0.)",
      ],
      [egg(0, 0, 0, 0.2, 0.14, 0.14, "q"), "step(.5,fract(q.x*8.))>.5?vec3(.06):vec3(1.,.8,.1)", 0.6],
      [egg(0.02, 0.17, 0.1, 0.08, 0.13, 0.05, "u"), "#eaf6ff", 1, 0.2],
    ],
    0.75
  ),
  diamond: gem("#6fc6ff", "#ffffff"),
  emerald: gem("#00602e", "#5dffa0"),
  coin: sculpt(
    "p.xz*=ro(.5*sin(t*1.2));vec2 s=p.xy;float a=mod(atan(s.x,s.y)+.6283,1.2566)-.6283;s=length(s)*vec2(abs(sin(a)),cos(a));float w=dot(s-vec2(0.,.62),vec2(.951,.309)*.0+vec2(.809,.588));",
    [
      [
        "(max(length(p.xy)-1.12-.012*sin(atan(p.y,p.x)*70.),abs(p.z)-.13+.04*smoothstep(1.,.96,length(p.xy))-.045*smoothstep(.02,-.02,w)))",
        gold,
        1,
        "vec3(.18,.1,0.)",
      ],
    ]
  ),
  crown: sculpt(
    "float r=length(p.xz),a=LO(p),h=.12+.75*abs(fract(a*.9549+.5)-.5)*1.4;vec3 q=p;q.xz*=ro(-floor(a*.9549+.5)/.9549);",
    [
      ["max(max(abs(r-.95-.1*p.y)-.045,p.y-h),-p.y-.62)", gold, 1],
      [hoop(0, -0.6, 0, 0.9, 0.09), gold, 1],
      [ball(0, -0.28, 0.95, 0.13, "q"), "mod(floor(a*.9549+.5),2.)<1.?vec3(.9,.03,.1):vec3(.05,.35,1.)", 1, 0.5],
      ["(length(p*vec3(1.,1.1,1.))-.84)", "#7a1030", 0.2],
    ]
  ),
  guitar: sculpt(
    "p.xy*=ro(-.35);p.y+=.2;",
    [
      [
        `max(${melt(0.25, "(length(p.xy-vec2(0.,-.5))-.66)", "(length(p.xy-vec2(0.,.22))-.48)")},abs(p.z)-.18)-.03`,
        "length(p.xy-vec2(0.,-.05))<.2?vec3(.05,.02,.01):length(p.xy-vec2(0.,-.05))<.25?vec3(1.,.9,.7):" +
          mixed("#b5601c", "#f0a850", "ns(p*vec3(18.,2.,2.))"),
        0.9,
      ],
      [box(0, 1.05, 0.14, 0.1, 0.72, 0.06), "step(.12,fract(p.y*9.))>.5?vec3(.2,.1,.05):vec3(.9)"],
      [box(0, 1.82, 0.12, 0.17, 0.17, 0.06), "#7a4420"],
      [box(0, -0.62, 0.23, 0.24, 0.05, 0.03), "#2a150a"],
      ["max(max(abs(p.z-.25),abs(abs(abs(p.x)-.045)-.022)-.005),abs(p.y-.52)-1.12)", "#ffffff", 1, 0.4],
    ],
    0.7
  ),
  piano: [
    "float a=LO(p)*8.2761,k=floor(a),x=abs(fract(a)-.5),pr=step(.86,hs(vec3(k,floor(t*4.),1.)))*.05,b=smoothstep(.36,.32,abs(p.y))*smoothstep(.49,.45,x);float j=floor(a+.5),y=abs(a-j),o=mod(j,7.);float bl=(o==0.||o==3.)?0.:smoothstep(.3,.26,y)*smoothstep(.02,.06,p.y)*step(p.y,.36);return (length(p)-.93-b*(.07-pr)-bl*.06)*.7;",
    "float a=LO(p)*8.2761,k=floor(a),j=floor(a+.5),y=abs(a-j),o=mod(j,7.);bool bl=o!=0.&&o!=3.&&y<.28&&p.y>.04&&p.y<.35;c=abs(p.y)<.34?(bl?vec3(.03):vec3(.98)):vec3(.05,.02,.03);g=1.;if(abs(p.y)<.34&&!bl)e=vec3(1.,.5,.1)*step(.86,hs(vec3(k,floor(t*4.),1.)))*.7;",
  ],
  heart: sculpt("p/=1.+.07*pow(abs(sin(t*2.6)),6.);", [
    ["(length(vec3(p.x*.95,p.y*1.02-abs(p.x)*.62+.14,p.z*1.35))-.9)*.6", mixed("#a3001c", "#ff2a4d", ".5+.5*nn.y"), 1],
  ]),
  shuttle: sculpt(
    "p.xy*=ro(.45);float r=length(p.xz),w=.36+(p.y+.55)*.42;",
    [
      [ball(0, -0.75, 0, 0.42), "#f3d9ae"],
      [hoop(0, -0.55, 0, 0.4, 0.05), "#e02030", 0.8],
      [
        "max(max((abs(r-w)-.03)*.85,abs(p.y-.3)-.85),(.1-abs(sin(LO(p)*8.)))*.3*step(-.1,p.y))",
        "abs(p.y-.05)<.03||abs(p.y-.35)<.03?vec3(.5,.6,.8):vec3(1.)",
        0.4,
      ],
    ],
    0.7
  ),
  wheel: sculpt("vec2 u=p.xy*ro(t*1.4);float a=mod(atan(u.y,u.x),.3927)-.19635,r=length(u);", [
    [ring(0, 0, 0, 1.12, 0.12), "#16171c", 0.4],
    [ring(0, 0, 0, 0.98, 0.05), steel, 1],
    ["max(max(length(vec2(r*sin(a),p.z))-.018,r-1.),.05-r)", steel, 1, 0.2],
    ["max(r-.16,abs(p.z)-.16)", "#ff3b30", 1],
  ]),
  tennis: skin(
    "(length(p)-1.-.015*ns(p*50.))",
    "float s=p.y*.9-.62*sin(LO(p)*2.)*(1.-.2*p.y*p.y);c=mix(vec3(.78,.95,.12)*(.75+.35*ns(p*40.)),vec3(1.),smoothstep(.07,.045,abs(s)));g=.1;"
  ),
  volley: skin(
    "(length(p)-1.+.02*smoothstep(.03,0.,abs(fract((abs(p.x)>abs(p.y)&&abs(p.x)>abs(p.z)?p.y:abs(p.y)>abs(p.z)?p.z:p.x)*1.75)-.5)))",
    "float k=abs(p.x)>abs(p.y)&&abs(p.x)>abs(p.z)?p.y:abs(p.y)>abs(p.z)?p.z:p.x;float s=floor(k*1.75+.5);c=s==0.?vec3(1.):s>0.?vec3(.1,.3,.85):vec3(1.,.8,.1);g=.5;"
  ),
  football2: sculpt(
    "p.xy*=ro(-.4);p.yz*=ro(t*.8);",
    [
      [
        "(length(vec3(p.x*.62,p.yz*(1.+.25*p.x*p.x)))-.8)*.75",
        "abs(abs(p.x)-.85)<.06?vec3(1.):vec3(.5,.22,.09)*(.8+.4*ns(p*30.))",
        0.5,
      ],
      [
        both(
          box(0, 0.8, 0, 0.42, 0.03, 0.03),
          ...[-0.3, -0.1, 0.1, 0.3].map((x) => box(x, 0.8, 0, 0.025, 0.035, 0.13))
        ),
        "#ffffff",
      ],
    ],
    0.8
  ),
  golf: sculpt(
    "vec2 h=vec2(LO(p)*5.7296,asin(clamp(p.y/length(p),-1.,1.))*5.7),r=vec2(1.,1.732),a=mod(h,r)-r*.5,b=mod(h-r*.5,r)-r*.5;float k=min(dot(a,a),dot(b,b));",
    [
      ["(length(p-vec3(0.,.1,0.))-.95+.05*smoothstep(.17,.0,k)*smoothstep(1.,.8,abs(p.y)))", "#ffffff", 0.8],
      [cone(0, -1.5, 0, 0.12, 0.7), "#ff4d3d", 0.6],
      [cone(0, -0.8, 0, 0.32, -0.5), "#ff4d3d", 0.6],
    ]
  ),
  bowling: sculpt("vec3 q=vec3(abs(p.x),p.yz);", [
    [ball(0, -0.4, 0.45, 0.7), mixed("#0a1460", "#3f7dff", "fb(p*4.)"), 1],
    [both(ball(0.1, 0.12, 0.92, 0.075, "q"), ball(0, -0.03, 1.05, 0.075)), "#000000", 0],
    [
      both(
        ...[
          [0, 0.35],
          [0.72, 0.2],
        ].map(([x, y]) => melt(0.2, egg(x, y - 0.35, -0.5, 0.26, 0.5, 0.26, "q"), ball(x, y + 0.5, -0.5, 0.155, "q")))
      ),
      "fract(p.y*1.0)<2.&&abs(p.y-.52)<.05?vec3(.9,.05,.1):vec3(1.)",
      0.9,
    ],
  ]),
  curling: sculpt("float r=length(p.xz);", [
    [
      "(length(max(vec2(r-.75,abs(p.y+.25)-.12),0.))-.3)",
      "abs(p.y+.25)<.09?vec3(.75):mix(vec3(.3,.32,.36),vec3(.62,.64,.7),ns(p*22.))",
      0.9,
    ],
    [both(stick([-0.35, 0.18, 0], [-0.35, 0.5, 0], 0.09), stick([-0.4, 0.52, 0], [0.5, 0.52, 0], 0.1)), "#e3172a", 0.9],
    [tube(0, -0.78, 0, 1.45, 0.05), "r<.4?vec3(.9,.1,.15):r<.8?vec3(1.):r<1.2?vec3(.1,.35,.85):vec3(.95,.98,1.)", 1],
  ]),
  darts: sculpt(
    "float r=length(p.xy),k=floor(atan(p.y,p.x)*3.1831+.5);",
    [
      [
        "max(r-1.15,abs(p.z)-.1)",
        "r<.06?vec3(.9,.05,.1):r<.13?vec3(.05,.5,.2):r>.98?vec3(.04):(abs(r-.93)<.05||abs(r-.55)<.045)?(mod(k,2.)<1.?vec3(.85,.05,.1):vec3(.05,.5,.2)):(mod(k,2.)<1.?vec3(.05):vec3(.95,.88,.7))",
        0.3,
      ],
      [stick([0.02, 0.35, 0.1], [0.12, 0.45, 0.7], 0.03), steel, 1],
      ["max(max(abs((p.x-.14)*(p.y-.47))-.003,length(p-vec3(.14,.47,.78))-.18),-.0)", "#ffcf1f", 0.3, 0.3],
    ],
    0.7
  ),
  dice: sculpt(
    "p.xz*=ro(.65+.25*sin(t));p.yz*=ro(.5);vec3 a=abs(p);vec2 u=a.x>a.y&&a.x>a.z?p.yz:a.y>a.z?p.xz:p.xy;vec2 w=abs(u)-.34;float o=a.y>a.x&&a.y>a.z?length(u)-.17:a.z>a.x?min(length(w),length(u))-.13:length(vec2(w.x,abs(abs(u.y)-.17)-.17))-.12;",
    [
      [
        "(bx(p,vec3(.6))-.16+.04*smoothstep(.02,-.05,o))",
        "o<0.?(a.y>a.x&&a.y>a.z?vec3(.85,.03,.08):vec3(.05)):vec3(.98)",
        0.9,
      ],
    ]
  ),
  cube: sculpt(
    "p.xz*=ro(t*.5);p.yz*=ro(.6);vec3 a=abs(p)-.78;",
    [
      [
        "min(length(max(vec2(abs(a.x),abs(a.y)),0.)),min(length(vec2(abs(a.y),abs(a.z))),length(vec2(abs(a.x),abs(a.z)))))-.06+max(0.,max(max(a.x,a.y),a.z))*1.5",
        "#33d6ff",
        0.8,
        "vec3(.1,.7,1.)*.7",
      ],
      [box(0, 0, 0, 0.3, 0.3, 0.3), "#ff4fa0", 0.9, 0.4],
    ],
    0.7
  ),
  cards: sculpt(
    "",
    [
      [-0.55, 0, 0.55]
        .map(
          (a, i) =>
            `(bx(vec3((p.xy-vec2(${f((i - 1) * 0.42)},${f(i === 1 ? 0.08 : -0.02)}))*ro(${f(a * 0.6)}),p.z-(${f(i * 0.09 - 0.1)})),vec3(.46,.7,.012))-.02)`
        )
        .map((d) => d),
    ]
      .flat()
      .map((d, i) => [
        d,
        `length(vec3((p.x-(${f((i - 1) * 0.42)}))*1.1,p.y*1.1-abs(p.x-(${f((i - 1) * 0.42)}))*.65,0.))<.24?${["vec3(.05)", "vec3(.05)", "vec3(.9,.03,.12)"][i]}:vec3(1.)`,
        0.6,
      ])
  ),
  book: sculpt("p.yz*=ro(-.35);vec3 q=vec3(abs(p.x),p.yz);q.xz*=ro(-.22);", [
    [
      box(0.62, 0, 0.02, 0.62, 0.82, 0.09, 0.03, "q"),
      "q.z>.09&&q.x>.14&&q.x<1.08&&abs(q.y)<.66&&fract(q.y*7.)<.3&&hs(floor(vec3(q.x*12.,q.y*7.,sign(p.x))))<.85?vec3(.25,.2,.2):vec3(1.,.96,.86)",
      0.2,
    ],
    [box(0.64, 0, -0.1, 0.68, 0.9, 0.03, 0.02, "q"), "#9c1c2c", 0.6],
  ]),
  phone: sculpt("p.xz*=ro(.45*sin(t));", [
    [
      box(0, 0, 0, 0.64, 1.25, 0.09, 0.08),
      "p.z>.07&&abs(p.x)<.56&&abs(p.y)<1.05?vec3(.05):vec3(.75,.77,.8)",
      1,
      "p.z>.07&&abs(p.x)<.56&&abs(p.y)<1.05?(max(abs(fract(p.x*3.5+.5)-.5),abs(fract(p.y*3.5)-.5))<.33?.55+.45*cos(hs(floor(vec3(p.x*3.5+.5,p.y*3.5,1.)))*6.3+vec3(0.,2.,4.)):vec3(.05,.12,.35)):vec3(0.)",
    ],
  ]),
  apple: sculpt("float r=length(p.xz);", [
    [
      cut("(length(vec2(r-.36,p.y*.92+.05*r))-.66)", ball(1.2, 0.15, 0.55, 0.45)),
      "length(p-vec3(1.2,.15,.55))<.47?vec3(1.,.95,.75):mix(vec3(.75,.04,.06),vec3(1.,.35,.12),smoothstep(.55,.8,ns(p*vec3(5.,1.,5.))))",
      0.9,
    ],
    [stick([0, 0.35, 0], [0.12, 1.05, 0], 0.045), "#5b3a1e"],
    ["el((p-vec3(.42,1.,0.)),vec3(.3,.1,.16))", "#4fb52e", 0.6],
  ]),
  avocado: sculpt("p.xy*=ro(.3);", [
    [
      `max(${melt(0.35, egg(0, -0.25, 0, 0.88, 0.9, 0.8), egg(0, 0.6, 0, 0.5, 0.62, 0.5))},p.z-.12)`,
      "nn.z>.7&&p.z>.09?mix(vec3(.55,.75,.2),vec3(.97,.95,.55),smoothstep(.02,.2,-" +
        melt(0.35, egg(0, -0.25, 0, 0.88, 0.9, 0.8), egg(0, 0.6, 0, 0.5, 0.62, 0.5)) +
        ")):vec3(.12,.26,.07)*(.6+.8*ns(p*20.))",
      0.4,
    ],
    [ball(0, -0.3, 0.12, 0.42), "#7d4018", 1],
  ]),
  bone: sculpt("p.xy*=ro(.75);p.xz*=ro(t*.5);vec3 q=vec3(abs(p.x),abs(p.y),p.z);", [
    [
      melt(0.15, stick([0, -0.95, 0], [0, 0.95, 0], 0.22), ball(0.24, 1.12, 0, 0.3, "q")),
      mixed("#e8dcc0", "#fffdf2", "ns(p*6.)"),
      0.6,
    ],
  ]),
  skull: sculpt(
    SPLIT,
    [
      [
        cut(
          cut(
            melt(0.15, egg(0, 0.2, -0.05, 0.86, 0.85, 0.92), box(0, -0.62, 0.32, 0.46, 0.35, 0.36, 0.14)),
            ball(0.34, 0.02, 0.86, 0.26, "q")
          ),
          "max(abs(p.x)*1.6+p.y+.22,-p.y-.42)-.0+step(p.z,.4)"
        ),
        "p.z>.4&&length(q-vec3(.34,.02,.86))<.28?vec3(.06,.03,.03):p.y<-.55&&p.y>-.8&&fract(p.x*6.)<.12?vec3(.15,.1,.08):vec3(.96,.92,.82)",
        0.4,
      ],
      [ball(0.34, 0.02, 0.72, 0.06, "q"), "#ff5a1f", 0, 1.4],
    ],
    0.65
  ),
  glass: sculpt("p.xy*=ro(.5+.06*sin(t));p.y-=.3;", [
    [ring(0, 0.1, 0, 0.88, 0.1), gold, 1],
    [stick([0, -0.9, 0], [0, -1.75, 0], 0.13), "#5b2c16", 0.9],
    [
      egg(0, 0.1, 0, 0.82, 0.82, 0.16),
      "length(p.xy-vec2(.12*sin(t*1.3),.1))<.16?vec3(.02):length(p.xy-vec2(.12*sin(t*1.3),.1))<.36?vec3(.15,.55,.85):vec3(.95,.98,1.)",
      1,
    ],
  ]),
  flask: sculpt("float r=length(p.xz),w=.95-(p.y+.9)*.62;", [
    [
      "(max(max(r-max(w,.2),abs(p.y-.1)-1.05),-9.)*.8-.03)",
      `p.y<-.05+.03*sin(p.x*8.+t*3.)?${mixed("#0b8f3a", "#8dff7a", "step(.66,ns(p*9.-vec3(0.,t*2.,0.)))")}:vec3(.75,.9,1.)`,
      1,
      "p.y<-.05+.03*sin(p.x*8.+t*3.)?vec3(.05,.5,.12):vec3(0.)",
    ],
    [hoop(0, 1.17, 0, 0.2, 0.06), "#e6f6ff", 1],
    [
      both(
        ...[0, 1, 2].map((i) =>
          ball(`.12*sin(t*2.+${f(i * 2)})`, `1.3+fract(t*.5+${f(i / 3)})*.5`, 0, 0.06 + i * 0.015)
        )
      ),
      "#a9ffb0",
      1,
      0.4,
    ],
  ]),
  drop: sculpt("", [
    [
      melt(0.25, ball(0, -0.35, 0, 0.82), ball(0, 0.3, 0, 0.5), ball(0, 0.75, 0, 0.26), ball(0, 1.05, 0, 0.1)),
      mixed("#8a0010", "#ff1f33", ".5+.5*nn.y"),
      1,
    ],
  ]),
  lights: sculpt("float w=mod(floor(t*1.2),3.);", [
    [box(0, 0, -0.1, 0.55, 1.4, 0.35, 0.12), "#22252c", 0.6],
    ...["#ff2618", "#ffb300", "#19e34a"].map((h, i) => [
      ball(0, 0.88 - i * 0.88, 0.2, 0.33),
      h,
      1,
      `${hex(h)}*(w==${f(i)}?1.5:.0)`,
    ]),
    ...[0, 1, 2].map((i) => [`max(${ring(0, 0.9 - i * 0.88, 0.45, 0.36, 0.05)},.95-${f(i * 0.88)}-p.y)`, "#111318"]),
  ]),
  puppet: sculpt(SPLIT + "float L=.35+.75*(.5-.5*cos(t*1.7));", [
    [egg(0, -0.05, 0, 0.8, 0.88, 0.8), wood, 0.6],
    ["cap(p,vec3(0.,-.05,.7),vec3(L*.95,.0,.8+L*.55),.09)", "#e0a05c", 0.7],
    eye(0.3, 0.22, 0.68, 0.12),
    ["max(ring_,-p.y-.32)".replace("ring_", ring(0, -0.2, 0.72, 0.27, 0.035)), "#a01818"],
    [cone(0, 0.6, 0, 0.72, 0.95), "#ffcf1f"],
    [hoop(0, 0.62, 0, 0.72, 0.08), "#e02030"],
    [ball(0.52, -0.2, 0.55, 0.12, "q"), "#ff8a70"],
  ]),
  coach: sculpt("float a=LO(p);vec3 q=vec3(abs(p.x),p.yz);", [
    [
      "(length(p*vec3(1.,1.15,1.))-.86-.09*abs(cos(a*5.)))*.7",
      "abs(p.x)<.24&&abs(p.y)<.36&&p.z>0.?vec3(.25,.12,.3):" + mixed("#d1520a", "#ffa02e", "abs(cos(a*5.))"),
      0.7,
      "abs(p.x)<.24&&abs(p.y)<.36&&p.z>0.?vec3(1.,.75,.3)*.8:vec3(0.)",
    ],
    [
      both(
        ...[0, 1, 2].map((i) => stick([0, 0.68 + i * 0.2, 0], [0.1 + i * i * 0.05, 0.9 + i * 0.16, 0], 0.09 - i * 0.02))
      ),
      "#3f8f2a",
    ],
    ["(length(vec2(length((p-vec3(sign(p.x)*.78,-.85,.55)).xy)-.36,p.z-.55))-.05)", gold, 1, 0.3],
    ["max(max(min(abs(q.x-.78),abs(p.y+.85))-.02,length(vec2(q.x-.78,p.y+.85))-.34),abs(p.z-.55)-.025)", gold, 1],
  ]),
  robot: sculpt(SPLIT, [
    [box(0, 0, 0, 0.85, 0.75, 0.7, 0.14), steel, 1],
    [ball(0.36, 0.16, 0.62, 0.2, "q"), "#30e8ff", 1, "vec3(.1,.9,1.)*(step(.06,fract(t*.35))*1.1)"],
    [
      box(0, -0.36, 0.68, 0.45, 0.13, 0.05),
      "#101522",
      1,
      "vec3(1.,.4,.1)*step(.5,fract(p.x*6.))*(.5+.5*sin(t*9.+floor(p.x*6.)*2.))",
    ],
    [stick([0, 0.7, 0], [0, 1.25, 0], 0.04), "#c8d0e0", 1],
    [ball(0, 1.32, 0, 0.13), "#ff2a2a", 1, "vec3(1.,.1,.05)*(.6+.6*sin(t*5.))"],
    ["max(length(p.yz)-.26,abs(q.x-.92)-.1)", "#ffb020", 0.8],
  ]),
  teapot: sculpt("p.xz*=ro(.4*sin(t*.7));", [
    [
      egg(-0.05, -0.15, 0, 0.88, 0.78, 0.88),
      "abs(p.y+.15)<.16?mix(vec3(1.),vec3(.1,.3,.8),step(.0,sin(LO(p)*10.)*sin(p.y*30.))):vec3(.15,.4,.9)",
      1,
    ],
    [melt(0.1, stick([0.65, -0.35, 0], [1.05, 0, 0], 0.17), stick([1.05, 0, 0], [1.35, 0.45, 0], 0.1)), "#2666e6", 1],
    [ring(-0.95, -0.05, 0, 0.42, 0.075), "#2666e6", 1],
    [egg(0, 0.58, 0, 0.45, 0.13, 0.45), "#ffffff", 1],
    [ball(0, 0.78, 0, 0.12), gold, 1],
    [
      both(
        ...[0, 1, 2].map((i) =>
          ball(`1.4+.06*sin(t*3.+${f(i * 2)})`, `.6+fract(t*.4+${f(i / 3)})*.8`, 0, 0.04 + i * 0.02)
        )
      ),
      "#ffffff",
      0,
      0.5,
    ],
  ]),
  cactus: sculpt("float s=.012*sin(LO(p)*14.);", [
    sand,
    [
      `(${melt(0.08, stick([0, 0.8, 0.2], [0, 1.65, 0.2], 0.17), stick([0, 1.15, 0.2], [0.42, 1.15, 0.2], 0.1), stick([0.42, 1.15, 0.2], [0.42, 1.5, 0.2], 0.1), stick([0, 1.05, 0.2], [-0.4, 1.05, 0.2], 0.1), stick([-0.4, 1.05, 0.2], [-0.4, 1.35, 0.2], 0.1))}-s)`,
      mixed("#1c6b2a", "#5cc24e", "step(.5,fract(p.x*16.))"),
    ],
    [ball(0, 1.86, 0.2, 0.09), "#ff4fa0", 0.5, 0.3],
  ]),
  car: sculpt("p.xz*=ro(.5);p.y+=.015*sin(t*22.);vec3 u=vec3(abs(p.x+.05),p.y,abs(p.z));", [
    [
      melt(0.12, box(0, -0.3, 0, 1.25, 0.3, 0.58, 0.14), box(-0.1, 0.18, 0, 0.68, 0.32, 0.5, 0.16)),
      "p.y>.08&&abs(p.x+.1)<.62&&p.y<.4&&abs(abs(p.x+.1)-.0)>.04?vec3(.12,.25,.4):vec3(.92,.08,.1)",
      1,
    ],
    ["max(length(u.xy-vec2(.72,-.6))-.3,abs(u.z-.52)-.1)", "length(u.xy-vec2(.72,-.6))<.15?vec3(.85):vec3(.06)", 0.6],
    [ball(1.18, -0.28, 0.38, 0.12, "vec3(p.xy,abs(p.z))"), "#fff6c8", 1, 1.2],
  ]),
  balloon: sculpt("p.y+=.07*sin(t*1.3);float r=length(p.xz);", [
    [
      melt(0.3, egg(0, 0.4, 0, 0.98, 0.95, 0.98), ball(0, -0.5, 0, 0.3)),
      ".55+.45*cos(floor(LO(p)*2.5465)*1.5708+vec3(0.,2.1,4.2))",
      0.6,
      "c*.12",
    ],
    [
      box(0, -1.32, 0, 0.23, 0.17, 0.23, 0.04),
      "mix(vec3(.4,.22,.08),vec3(.75,.5,.25),step(.5,fract(p.y*14.+floor(p.x*14.)*.5)))",
    ],
    [stick([0.18, -1.15, 0.18], [0.26, -0.62, 0.26], 0.014, "vec3(abs(p.x),p.y,abs(p.z))"), "#5b3a1e"],
    [ball(0, -0.95, 0, "0.07+.02*sin(t*20.)"), "#ffb020", 0, 1.5],
  ]),
  ship: sculpt(
    "p.xy*=ro(.07*sin(t*1.4));vec3 u=p-vec3(0.,.98,0.);",
    [
      sea(0.88),
      ["(max(length(vec3(u.x*.5,u.y-.12,u.z*1.7))-.36,u.y-.1-.12*u.x*u.x))*.6", wood, 0.4],
      [
        both(
          stick([-0.25, 1, 0], [-0.25, 1.72, 0], 0.025),
          stick([0.22, 1, 0], [0.22, 1.85, 0], 0.025),
          stick([0.6, 1.15, 0], [0.95, 1.35, 0], 0.02)
        ),
        "#4a2a12",
      ],
      [
        both(
          ...[
            [-0.25, 1.42, 0.2],
            [0.22, 1.5, 0.25],
          ].map(([x, y, h]) => `(bx(p-vec3(${f(x)}+.12-.5*p.z*p.z,${f(y)},0.),vec3(.012,${f(h)},.3))-.01)`),
          "(bx(vec3(p.x-.04,p.y-1.45,p.z-.03),vec3(.0))-.0+9.)"
        ),
        "#fff8e6",
        0.2,
      ],
      [
        "(bx(vec3(p.x-.1,p.y-1.44,p.z-.02),vec3(.27,.24-.5*max(0.,p.x-.1),.006))-.008)",
        "abs(p.x-.1)<.05||abs(p.y-1.44)<.05?vec3(.85,.08,.1):vec3(1.,.97,.9)",
      ],
    ],
    0.7
  ),
  cake: sculpt("float r=length(p.xz),a=LO(p);vec3 q=p;q.xz*=ro(-floor(a/1.0472+.5)*1.0472);", [
    [tube(0, -0.55, 0, 1.02, 0.36) + "-.03", `p.y>-.32+.09*sin(a*9.)?vec3(1.,.72,.82):${hex("#7a4420")}`, 0.5],
    [tube(0, 0.1, 0, 0.68, 0.3) + "-.03", "p.y>.2+.07*sin(a*7.)?vec3(1.):vec3(1.,.55,.7)", 0.5],
    [
      both(stick([0, 0.4, 0.45], [0, 0.78, 0.45], 0.045, "q"), stick([0, 0.4, 0], [0, 0.85, 0], 0.045)),
      "mix(vec3(.2,.5,1.),vec3(1.),step(.5,fract(p.y*9.+a)))",
    ],
    [
      both(
        "(length((q-vec3(0.,.9+.01*sin(t*17.),.45))*vec3(1.,.55,1.))-.055)",
        "(length((p-vec3(0.,.98+.01*sin(t*19.),0.))*vec3(1.,.55,1.))-.06)"
      ),
      "#ffd060",
      0,
      1.5,
    ],
    [tube(0, -0.98, 0, 1.25, 0.03), "#e8f0ff", 1],
  ]),
  lily: [
    "float d=length(p)-.98-.012*sin(p.x*12.+t*2.)*sin(p.z*11.);for(int i=0;i<16;i++){float k=float(i),y=1.-(k+.5)/8.,r=sqrt(1.-y*y);vec3 u=vec3(r*cos(k*2.4),y,r*sin(k*2.4));float w=length(p-u);d=min(d,max(w-.27-.05*hs(vec3(k)),abs(length(p)-1.01)-.02));if(mod(k,3.)<1.)d=min(d,length(p-u*1.08)-.13-.05*abs(sin(atan(p.x-u.x,p.y-u.y)*3.)));}return d*.7;",
    "float l=length(p);c=mix(vec3(.02,.2,.32),vec3(.1,.5,.6),ns(p*5.+t*.4));g=1.;if(l>1.035){c=mix(vec3(1.,.45,.7),vec3(1.,.95,.98),smoothstep(1.05,1.2,l));if(l>1.19)c=vec3(1.,.8,.2);g=.3;}else if(l>1.0){c=mix(vec3(.12,.45,.12),vec3(.45,.78,.25),ns(p*8.));g=.5;}",
  ],
  forest: [
    "return (length(p)-.88-.2*pow(1.-abs(ns(p*5.)-.5)*1.6,2.)-.05*ns(p*14.))*.6;",
    "float h=length(p);c=mix(vec3(.02,.18,.05),vec3(.35,.72,.18),smoothstep(.95,1.14,h+.08*ns(p*9.)));if(abs(p.x-.35*sin(p.y*4.))<.05&&p.z>0.){c=vec3(.2,.6,.9);g=1.;}",
  ],
  volcano: sculpt(
    "float r=length(p.xz),w=.28+max(0.,.85-p.y)*.62;",
    [
      [
        `(max(max((r-w)*.8,${f(-1)}-p.y),p.y-.85)-.1*fb(p*4.))`,
        "mix(vec3(.12,.08,.08),vec3(.36,.24,.2),ns(p*8.))",
        0.2,
        "vec3(1.,.28,.02)*smoothstep(.09,.0,abs(ns(vec3(LO(p)*2.2,p.y*1.6+t*.3,1.))-.5))*smoothstep(-.9,.7,p.y)*1.8+vec3(1.,.5,.05)*smoothstep(.75,.85,p.y)",
      ],
      [
        both(
          ...[0, 1, 2, 3, 4].map((i) =>
            ball(
              `fract(t*.6+${f(i / 5)})*${f(Math.cos(i * 2.4) * 0.9)}`,
              `.9+3.*fract(t*.6+${f(i / 5)})*(1.05-fract(t*.6+${f(i / 5)}))`,
              `fract(t*.6+${f(i / 5)})*${f(Math.sin(i * 2.4) * 0.9)}`,
              0.075
            )
          )
        ),
        "#ff7a1a",
        0,
        1.6,
      ],
    ],
    0.7
  ),
  nut: sculpt("p.xy*=ro(-.5);", [
    [
      "max(el(p,vec3(1.3,.72,.75)),p.z-.18)",
      "p.z>.13&&length(p.xy/vec2(1.3,.72))<.9?(abs(p.y+.32*sin(p.x*9.+.3*sin(t*2.)))<.13?vec3(1.,.85,.4):vec3(.85,.3,.12)):vec3(.95,.45,.15)",
      0.7,
      "p.z>.13&&abs(p.y+.32*sin(p.x*9.+.3*sin(t*2.)))<.13?vec3(.5,.3,.02):vec3(0.)",
    ],
  ]),

  // ---- places ----
  bigben: sculpt(
    "vec3 q=p-vec3(0.,.9,0.),a=abs(q);float h=max(a.x,a.z);vec2 u=a.x>a.z?q.zy:q.xy;u.y-=.52;",
    [
      nightCity,
      [
        "max(h-.17,abs(q.y-.15)-.25)",
        "#b88f55",
        0.3,
        `vec3(1.,.7,.3)*step(.5,fract(q.y*13.))*step(.4,fract((q.x+q.z)*18.))*.6`,
      ],
      [
        "max(h-.21,abs(q.y-.52)-.17)",
        "length(u)<.14?(min(max(abs(u.x),abs(u.y-.045)-.055),max(abs(u.y),abs(u.x-.03)-.04))<.012?vec3(.05):vec3(1.,.97,.8)):vec3(.75,.56,.3)",
        0.4,
        "length(u)<.14&&c.r>.9?vec3(.7,.62,.35):vec3(0.)",
      ],
      ["(max(h-.2+(q.y-.69)*.52,.69-q.y)*.8)", "#4b6152", 0.6],
    ],
    0.75
  ),
  colosseum: sculpt(
    "float r=length(p.xz),a=LO(p),h=.62-.5*smoothstep(.3,.5,a)*smoothstep(1.9,1.7,a),y=fract((p.y+.7)*2.5)-.45,x=(fract(a*4.4563)-.5)*1.4;",
    [
      ["(length(p)-.72)", "#b98a52"],
      [
        `max(max(max(abs(r-1.1)-.1,p.y-h),-p.y-.7),-max(max(length(vec2(x*.32,max(y,0.)*.4))-.075,-y*.4-.12),.85-r))`,
        mixed("#c9a878", "#f5e3bf", "ns(p*9.)"),
        0.2,
        "r<1.12&&length(vec2(x*.32,max(y,0.)*.4))<.085?vec3(1.,.55,.15)*.7:vec3(0.)",
      ],
      [tube(0, -0.78, 0, 1.35, 0.06), "#8a9a4a"],
    ],
    0.6
  ),
  torii: sculpt(
    SPLIT,
    [
      [
        ball(0, 0, -0.15, 0.95),
        "mix(vec3(.88,.93,1.),vec3(.85,.04,.1),smoothstep(.62,.6,length(p.xy-vec2(0.,.05))))",
        0.4,
      ],
      [
        melt(
          0.02,
          stick([0.62, -1.15, 1], [0.52, 0.6, 1], 0.09, "q"),
          box(0, 0.22, 1, 0.85, 0.07, 0.07),
          "(bx(p-vec3(0.,.62+.12*p.x*p.x,1.),vec3(1.,.09,.11))-.02)"
        ),
        "p.y>.68+.1*p.x*p.x?vec3(.08):vec3(.95,.2,.08)",
        0.7,
      ],
    ],
    0.75
  ),
  pyramid: sculpt(
    "vec3 q=p;q.xz*=ro(.6);vec3 a=abs(q);",
    [
      [
        "(max(max(a.x,a.z)*.8+(p.y+.75)*.6-1.0,-p.y-.75)-.02*step(.1,fract(p.y*8.)))",
        "p.y>.68?" +
          gold +
          ":mix(vec3(.72,.5,.24),vec3(.98,.82,.5),.6*step(.12,fract(p.y*8.))+.4*hs(floor(vec3(q.x*6.+floor(p.y*8.)*.5,p.y*8.,q.z*6.))))",
        0.2,
        "p.y>.68?vec3(.6,.4,.1):vec3(0.)",
      ],
      [tube(0, -0.83, 0, 1.6, 0.06), "#dba95a"],
      [ball("1.35*sin(t*.5)", 1.1, "-.6-.3*cos(t*.5)", 0.2), "#ffd060", 0, 1.3],
    ],
    0.7
  ),
  taj: sculpt("vec3 u=p-vec3(0.,.98,0.),a=vec3(abs(u.x),u.y,abs(u.z));float r=length(u.xz);", [
    [ball(0, 0, 0, 1), "mix(vec3(.12,.42,.2),vec3(.3,.7,.85),step(abs(p.x),.12)*step(0.,p.z))", 0.5],
    [box(0, 1.08, 0, 0.36, 0.2, 0.36, 0.03), "abs(p.x)<.12&&p.y<1.2&&p.z>.3?vec3(.3,.35,.5):vec3(1.,.97,.93)", 0.7],
    ["(length(vec3(u.x,(u.y-.44)*.9,u.z))-.235-.0)", "#ffffff", 0.9],
    [cone(0, 1.58, 0, 0.09, 0.24), gold, 1],
    [stick([0.6, -0.25, 0.3], [0.6, 0.5, 0.3], 0.04, "a"), "#fffaf2", 0.7],
    [ball(0.6, 0.56, 0.3, 0.065, "a"), "#ffffff", 0.9],
  ]),
  castle: sculpt("vec3 q=vec3(abs(p.x),p.yz);", [
    ["(length(p)-1.-.05*fb(p*5.))", "mix(vec3(.05,.12,.1),vec3(.14,.24,.2),ns(p*6.))", 0.2, "vec3(0.)"],
    ...[
      [0, 1.2, 0, 0.17, 0.45],
      [0.3, 1.08, 0.12, 0.12, 0.34],
      [0.58, 0.95, 0.1, 0.1, 0.32],
    ].flatMap(([x, y, z, r, h]) => [
      [
        tube(x, y, z, r, h, "q"),
        "#8d8fa3",
        0.2,
        "vec3(1.,.75,.3)*step(.62,hs(floor(vec3(p.x*20.,p.y*13.,p.z*3.))))*.9",
      ],
      [cone(x, y + h, z, r * 1.35, r * 2.6, "q"), "#2c3f8f", 0.6],
    ]),
    [
      box(0, 0.98, 0.15, 0.5, 0.16, 0.12),
      "#9a9cb0",
      0.2,
      "vec3(1.,.75,.3)*step(.62,hs(floor(vec3(p.x*20.,p.y*13.,3.))))*.9",
    ],
  ]),

  // ---- Christmas ----
  santa: sculpt(
    SPLIT,
    [
      [egg(0, 0.05, 0, 0.82, 0.85, 0.8), "#f6bd9c"],
      [
        "(length(vec3(p.x*.95,(p.y+.62)*.85,p.z-.12))-.82-.09*sin(p.x*9.)*sin(p.y*8.+p.z*4.))*.75+max(0.,p.y+.12-.35*abs(p.x))*1.2",
        "#ffffff",
      ],
      [egg(0.2, -0.16, 0.86, 0.25, 0.11, 0.13, "q"), "#ffffff"],
      [ball(0, 0.05, 0.86, 0.15), "#f08a78", 0.6],
      eye(0.28, 0.24, 0.72, 0.08),
      ["(length(vec2(length(p.xz)-.72,(p.y-.55)*.9))-.17-.02*ns(p*14.))", "#ffffff"],
      [melt(0.15, cone(0, 0.55, 0, 0.78, 0.95), stick([0.1, 1.25, 0], [0.75, 1.05, 0.2], 0.14)), "#d8101c", 0.3],
      [ball(0.86, 0.95, 0.22, 0.19), "#ffffff"],
    ],
    0.7
  ),
  snowman: sculpt("vec3 q=vec3(abs(p.x),p.yz);", [
    ["(min(length(p-vec3(0.,-.6,0.))-.9,length(p-vec3(0.,.55,0.))-.56)-.01*ns(p*16.))", "#f4f9ff", 0.4],
    ["cap(p,vec3(0.,.52,.5),vec3(.08,.46,1.05),.07-.05*clamp((p.z-.5)*2.,0.,1.))", "#ff7a12"],
    [ball(0.2, 0.72, 0.5, 0.065, "q"), "#101010", 1],
    [
      both(...[-0.2, -0.5, -0.8].map((y) => ball(0, y, 0.82 + (y === -0.2 ? -0.05 : y === -0.5 ? 0.07 : 0.05), 0.07))),
      "#101010",
      1,
    ],
    [tube(0, 1.02, 0, 0.62, 0.035), "#17181f", 0.6],
    [tube(0, 1.3, 0, 0.38, 0.28), "p.y<1.16?vec3(.85,.05,.1):vec3(.09,.09,.12)", 0.6],
    [hoop(0, 0.08, 0, 0.5, 0.12), "mix(vec3(.85,.05,.1),vec3(1.),step(.5,fract(LO(p)*3.)))"],
    [
      both(stick([0.7, -0.35, 0.1], [1.45, 0.2, 0.15], 0.04, "q"), stick([1.2, 0, 0.13], [1.3, 0.35, 0.13], 0.03, "q")),
      "#5b3a1e",
    ],
  ]),
  xtree: sculpt(
    "float r=length(p.xz),a=LO(p);",
    [
      [
        "(max(r-.12-.62*(.5-fract(p.y*1.55+.05)*.55)*(1.35-p.y)*.95-.04*sin(a*13.)*(1.35-p.y)*.6,abs(p.y-.2)-1.17))*.55",
        mixed("#063d1a", "#1f9c3f", "ns(p*13.)"),
        0.2,
        "vec3(1.,.9,.6)*step(.965,hs(floor(p*17.)))*(.5+.5*sin(t*4.+hs(floor(p*17.)+2.)*40.))*2.+(.5+.5*cos(hs(floor(p*7.))*6.3+vec3(0.,2.,4.)))*step(.86,hs(floor(p*7.)+4.))*smoothstep(.45,.2,length(fract(p*7.)-.5))*1.3",
      ],
      [tube(0, -1.2, 0, 0.16, 0.25), "#5b3a1e"],
      ["(length(p-vec3(0.,1.45,0.))-.1-.07*pow(abs(cos(atan(p.x,p.y-1.45)*2.5)),3.))", "#ffd84a", 1, 1.1],
    ],
    0.8
  ),
  xbell: sculpt(
    "p.y-=1.;p.xy*=ro(.28*sin(t*4.));p.y+=1.;float r=length(p.xz),w=.42+.62*smoothstep(.2,-1.,p.y)*smoothstep(.2,-1.,p.y)+.12*smoothstep(.8,.2,p.y);",
    [
      ["(max(r-w*smoothstep(1.02,.55,p.y)*1.05,-p.y-.78)-.03)*.6", gold, 1],
      [hoop(0, -0.76, 0, 1.03, 0.075), gold, 1],
      ["(length(p-vec3(-.25*sin(t*4.-.6),-.98,0.))-.2)", "#a8660a", 1],
      [both("(length(vec3((abs(p.x)-.36)*.75,p.y-1.08,p.z*1.8))-.24)", ball(0, 1.06, 0.05, 0.13)), "#d8101c", 0.7],
    ],
    0.7
  ),
  xstar: sculpt(
    "p.xz*=ro(.5*sin(t*.9));float r=length(p.xy),a=abs(mod(atan(p.x,p.y)+.6283,1.2566)-.6283);vec2 s=r*vec2(sin(a),cos(a));",
    [
      [
        "(dot(s-vec2(0.,1.35),vec2(.809,.588)*vec2(1.12,.62))+abs(p.z)*.75)*.75",
        gold,
        1,
        "vec3(1.,.62,.12)*(.35+.15*sin(t*3.))",
      ],
    ],
    0.7
  ),
  xgift: sculpt("p.xz*=ro(.55);vec3 a=abs(p);", [
    [
      box(0, -0.3, 0, 0.88, 0.68, 0.88, 0.04),
      "min(a.x,a.z)<.14?vec3(1.,.82,.25):mix(vec3(.8,.03,.1),vec3(1.,.25,.25),step(.72,sin(p.x*11.)*sin(p.y*11.)*sin(p.z*11.+1.57)+.6))",
      0.7,
    ],
    [box(0, 0.44, 0, 0.97, 0.13, 0.97, 0.04), "min(a.x,a.z)<.14?vec3(1.,.82,.25):vec3(.7,.02,.08)", 0.7],
    [
      both(
        "(length(vec2(length((vec3(a.x,p.yz)-vec3(.33,.82,0.)).xy*vec2(.8,1.15))-.24,p.z*.6))-.06)",
        ball(0, 0.7, 0, 0.14)
      ),
      "#ffd23f",
      0.9,
    ],
  ]),
  xcane: sculpt("p.xy*=ro(-.18);p.x+=.32;", [
    [
      both(
        stick([0, -1.4, 0], [0, 0.65, 0], 0.2),
        `max(${ring(0.46, 0.65, 0, 0.46, 0.2)},.65-p.y)`,
        stick([0.92, 0.65, 0], [0.92, 0.35, 0], 0.2)
      ),
      "mix(vec3(1.),vec3(.88,.04,.1),step(.5,fract((p.y>.65?atan(p.y-.65,.46-p.x)*.5+.65:(p.x>.5?1.3+.65-p.y+.92:p.y))*2.2+atan(p.z,p.x>.5?p.x-.92:p.x)*.159)))",
      1,
    ],
    [both("(length(vec3((abs(p.x)-.28)*.8,p.y+.35,p.z*1.2-.2))-.19)", ball(0, -0.35, 0.24, 0.11)), "#1f9c3f", 0.7],
  ]),
  xdeer: sculpt(SPLIT, [
    [
      melt(0.15, egg(0, 0.05, 0, 0.66, 0.72, 0.66), egg(0, -0.38, 0.52, 0.4, 0.36, 0.45)),
      mixed("#7a4420", "#b9793f", "ns(p*9.)"),
    ],
    [egg(0, -0.52, 0.66, 0.31, 0.24, 0.32), "#e2bd8c"],
    [ball(0, -0.25, 1, 0.19), "#ff1a1a", 1, "vec3(1.,.05,.03)*(.7+.4*sin(t*4.))"],
    eye(0.28, 0.18, 0.56, 0.1),
    [`el(${at(0.8, 0.42, 0, "q")},vec3(.3,.14,.1))`, "#9b6233"],
    [
      melt(
        0.05,
        stick([0.25, 0.65, 0], [0.55, 1.2, -0.05], 0.065, "q"),
        stick([0.55, 1.2, -0.05], [0.5, 1.65, 0], 0.05, "q"),
        stick([0.45, 1, 0], [0.9, 1.25, 0.05], 0.05, "q"),
        stick([0.9, 1.25, 0.05], [0.95, 1.55, 0.05], 0.045, "q")
      ),
      "#e8cf9f",
    ],
  ]),
  xsock: sculpt("p.xy*=ro(.12*sin(t*1.5));", [
    [
      melt(0.2, stick([-0.2, 0.7, 0], [-0.2, -0.55, 0], 0.42), stick([-0.2, -0.65, 0], [0.6, -0.85, 0], 0.4)),
      "p.x>.55||(p.y<-.7&&p.x<-.25)?vec3(.1,.55,.25):mix(vec3(.85,.04,.1),vec3(1.),step(.8,fract(p.y*2.2)))",
    ],
    ["(length(max(vec2(length((p-vec3(-.2,0.,0.)).xz)-.36,abs(p.y-.95)-.1),0.))-.17-.02*ns(p*14.))", "#ffffff"],
    [
      both(ball(-0.35, 1.3, 0, 0.2), stick([0, 1.1, 0], [0.12, 1.55, 0], 0.07)),
      "p.x<-.12?vec3(1.,.75,.2):mix(vec3(1.),vec3(.9,.05,.1),step(.5,fract(p.y*8.)))",
      0.8,
    ],
  ]),
  xholly: sculpt(
    SPLIT + "q.xy-=vec2(.68,.2);q.xy*=ro(.38);",
    [
      [
        "(length(vec3(q.x*.72,(q.y)*(1.55+.35*sin(q.x*13.)),(q.z+.15*q.x*q.x)*4.))-.5)*.35",
        "abs(q.y)<.02?vec3(.4,.75,.3):" + mixed("#0a4a1c", "#1f8f38", "ns(p*6.)"),
        0.9,
      ],
      [both(ball(0, -0.3, 0.15, 0.27), ball(0.27, 0.05, 0.15, 0.26, "vec3(abs(p.x),p.yz)")), "#e0101c", 1],
    ],
    0.9
  ),
  xginger: sculpt(
    "p.xy*=ro(.15*sin(t*3.));vec3 q=vec3(abs(p.x),p.yz),k=vec3(q.xy,0.);float d=min(min(length(p.xy-vec2(0.,.78))-.44,cap(k,vec3(0.,.25,0.),vec3(.88,.2,0.),.21)),min(cap(k,vec3(0.,.2,0.),vec3(0.,-.4,0.),.36),cap(k,vec3(.15,-.4,0.),vec3(.45,-1.15,0.),.24)));",
    [
      [
        "(length(max(vec2(d,abs(p.z)-.1),0.))-.06)",
        "p.z>.1&&(abs(d+.06)<.022||abs(length(p.xy-vec2(0.,.75))-.22)<.022&&p.y<.7)?vec3(1.):" +
          mixed("#9a5520", "#c77a35", "ns(p*9.)"),
        0.3,
      ],
      [ball(0.16, 0.86, 0.17, 0.06, "q"), "#ffffff", 0.8],
      [both(ball(0, 0.18, 0.17, 0.085), ball(0, -0.18, 0.17, 0.085)), "p.y>0.?vec3(.9,.05,.1):vec3(.1,.6,.25)", 1],
    ]
  ),
  xrobin: Object.assign(
    sculpt(SPLIT, [
      [egg(0, 0, 0, 0.9, 0.92, 0.88), mixed("#6b4426", "#94683f", "ns(p*10.)")],
      [egg(0, 0, 0.12, 0.72, 0.72, 0.82), "p.y<-.32?vec3(.96,.93,.88):vec3(.93,.28,.06)"],
      eye(0.3, 0.36, 0.76, 0.085),
      [cone(0, 0.2, 0.9, 0.08, -0.22), "#2a2018"],
      ["el(vec3(q.x-.86,p.y+.1+.06*sin(t*8.),p.z+.1),vec3(.14,.45,.42))", "#5b3820"],
      [stick([0.25, -0.8, 0.1], [0.27, -1.3, 0.15], 0.035, "q"), "#4a3018"],
    ]),
    { hop: 0.6 }
  ),
  xtrain: sculpt(
    "p.xz*=ro(.45);p.y+=.012*sin(t*18.);vec3 u=vec3(mod(p.x+1.05,.62)-.31,p.y,abs(p.z));float w=step(abs(p.x),1.05);",
    [
      [
        "(max(length(p.yz-vec2(.02,0.))-.42,abs(p.x+.4)-.72)-.02)",
        "abs(fract(p.x*2.2)-.5)<.08?vec3(1.,.8,.25):vec3(.08,.5,.25)",
        1,
      ],
      [
        box(0.7, 0.2, 0, 0.4, 0.72, 0.52, 0.05),
        "abs(p.y-.45)<.2&&abs(p.x-.7)<.24?vec3(.15):vec3(.85,.06,.1)",
        0.8,
        "abs(p.y-.45)<.2&&abs(p.x-.7)<.24?vec3(1.,.7,.3)*.8:vec3(0.)",
      ],
      [box(0.7, 0.96, 0, 0.5, 0.06, 0.6), "#17181f", 0.6],
      [both(tube(-0.8, 0.6, 0, 0.13, 0.25), tube(-0.8, 0.85, 0, 0.2, 0.05), tube(-0.25, 0.48, 0, 0.13, 0.12)), gold, 1],
      [
        "max(max(length(u.xy-vec2(0.,-.55))-.27,abs(u.z-.45)-.06),abs(p.x)-1.1)",
        "length(u.xy-vec2(0.,-.55))>.2?vec3(1.,.8,.25):vec3(.75,.05,.1)",
        0.8,
      ],
      [
        both(
          ...[0, 1, 2].map((i) =>
            ball(
              `-.8+.9*fract(t*.5+${f(i / 3)})`,
              `1.05+.75*fract(t*.5+${f(i / 3)})`,
              0,
              `.1+.17*fract(t*.5+${f(i / 3)})`
            )
          )
        ),
        "#ffffff",
        0.1,
        0.15,
      ],
    ],
    0.75
  ),
  xsoldier: sculpt(SPLIT, [
    [tube(0, -0.75, 0, 0.62, 0.55) + "-.04", "abs(p.x)<.07?vec3(1.,.8,.25):vec3(.82,.05,.1)", 0.7],
    [tube(0, 0.15, 0, 0.52, 0.38) + "-.04", "#f6c9a4", 0.5],
    [tube(0, 1.02, 0, 0.56, 0.5) + "-.05", "p.y<.62?vec3(1.,.8,.25):vec3(.06,.06,.1)", 0.8],
    eye(0.2, 0.28, 0.53, 0.075),
    [box(0, -0.12, 0.52, 0.22, 0.11, 0.06), "fract(p.x*9.)<.12?vec3(.1):vec3(1.)", 0.6],
    [egg(0.16, 0.04, 0.58, 0.2, 0.05, 0.06, "q"), "#ffffff"],
    [ball(0.32, 0.12, 0.45, 0.09, "q"), "#ff7a70"],
    [
      both(stick([0.75, -0.4, 0], [0.8, -1.1, 0.1], 0.15, "q"), ball(0.72, -0.3, 0, 0.2, "q")),
      "p.y>-.42?vec3(1.,.8,.25):vec3(.82,.05,.1)",
      0.8,
    ],
  ]),
  xcandle: sculpt("float s=.04*sin(t*3.);", [
    [tube(0, -0.25, 0, 0.42, 0.85) + "-.05", "#fff6e2", 0.6, "vec3(1.,.6,.25)*smoothstep(-.2,.7,p.y)*.45"],
    [stick([0, 0.6, 0], [0, 0.82, 0], 0.025), "#1a1010"],
    [
      "(length(vec3(p.x-s*(p.y-.7),(p.y-1.12)*.52,p.z))-.17+.1*max(0.,p.y-1.12))*.6",
      "#ffd060",
      0,
      "mix(vec3(1.,.95,.7),vec3(1.,.45,.05),smoothstep(.95,1.5,p.y))*1.6",
    ],
    [
      "(length(vec2(length(p.xz)-.72,p.y+1.05))-.24-.08*sin(LO(p)*17.)*sin(p.y*17.))*.7",
      mixed("#0a4a1c", "#2f9e45", "ns(p*12.)"),
    ],
    [
      `(length(vec3(p.x,p.y+.95,p.z)-.88*vec3(sin(floor(LO(p)/1.0472+.5)*1.0472),0.,cos(floor(LO(p)/1.0472+.5)*1.0472)))-.11)`,
      "#e0101c",
      1,
    ],
  ]),
  xflake: sculpt(
    "p.xy*=ro(t*.25);float a=abs(mod(atan(p.y,p.x)+.5236,1.0472)-.5236),r=length(p.xy);vec3 q=vec3(r*cos(a),r*sin(a),p.z);",
    [
      [
        both(
          stick([0, 0, 0], [1.35, 0, 0], 0.075, "q"),
          stick([0.5, 0, 0], [0.75, 0.3, 0], 0.055, "q"),
          stick([0.85, 0, 0], [1.12, 0.3, 0], 0.055, "q"),
          "(max(q.x-.34,abs(p.z)-.07))"
        ),
        mixed("#8fd0ff", "#ffffff", ".5+.5*nn.y"),
        1,
        "vec3(.15,.35,.6)*(.8+.4*sin(t*2.+r*5.))",
      ],
    ]
  ),
  xghost: sculpt(SPLIT + "float a=LO(p),r=length(p.xz);p.y+=.08*sin(t*1.6);", [
    [
      "(max(min(length(p-vec3(0.,.35,0.))-.78,max(r-.78-.12*max(0.,.3-p.y),p.y-.35)),-p.y-.95-.12*sin(a*6.+t*3.)))*.7",
      "#dff4ff",
      0.3,
      "vec3(.25,.45,.6)",
    ],
    [egg(0.27, 0.42, 0.7, 0.13, 0.2, 0.12, "q"), "#0a1020", 1],
    [egg(0, 0.02, 0.76, 0.14, "0.16+.05*sin(t*2.)", 0.1), "#0a1020", 1],
  ]),
  xsleigh: sculpt("p.xz*=ro(.4);vec3 u=vec3(p.xy,abs(p.z));", [
    [
      melt(
        0.12,
        box(0.1, -0.25, 0, 0.85, 0.32, 0.5, 0.12),
        box(0.75, 0.3, 0, 0.14, 0.52, 0.48, 0.1),
        stick([-0.75, -0.1, 0.35], [-0.98, 0.45, 0.3], 0.11, "u")
      ),
      "abs(p.y-.0)<.05?vec3(1.,.8,.25):vec3(.82,.04,.1)",
      1,
    ],
    [
      both(
        stick([-0.85, -0.95, 0.42], [1.05, -0.95, 0.42], 0.05, "u"),
        stick([-0.4, -0.5, 0.4], [-0.4, -0.95, 0.42], 0.045, "u"),
        stick([0.6, -0.5, 0.4], [0.6, -0.95, 0.42], 0.045, "u"),
        `max(${ring(-0.85, -0.65, 0.42, 0.3, 0.05, "u")},p.x+.85)`
      ),
      gold,
      1,
    ],
    [box(0.1, 0.3, 0, 0.27, 0.28, 0.27), "min(abs(p.x-.1),abs(p.z))<.06?vec3(1.):vec3(.1,.55,.25)", 0.6],
    [ball(-0.4, 0.22, 0, 0.24), "#ffc83d", 0.9],
  ]),
  xcracker: sculpt(
    "p.xy*=ro(.35);float x=abs(p.x),r=length(p.yz),a=atan(p.y,p.z);",
    [
      [
        "(max(r-(x<.68?.42:.16+(x-.68)*.55+.03*sin(a*12.)*step(.75,x)),x-1.4)-.03)*.55",
        "abs(x-.55)<.07||x>1.25?vec3(1.,.8,.25):mix(vec3(.8,.04,.12),vec3(.1,.5,.25),step(.68,x))",
        0.8,
      ],
      ["(length(p)-.47-.05*pow(abs(cos(atan(p.y,p.x)*2.5)),2.)+max(0.,.35-p.z))", gold, 1],
    ],
    0.75
  ),
  xwreath: sculpt(
    "float a=atan(p.y,p.x);vec3 u=vec3(p.xy-.92*vec2(cos(floor(a/.7854+.5)*.7854),sin(floor(a/.7854+.5)*.7854)),p.z);",
    [
      [
        "(length(vec2(length(p.xy)-.92,p.z))-.27-.07*sin(a*26.)*sin(p.z*20.+length(p.xy)*18.))*.65",
        mixed("#0a4a1c", "#38a84c", "ns(p*13.)"),
        0.3,
        "vec3(1.,.8,.4)*step(.97,hs(floor(p*15.)))*(.5+.5*sin(t*4.+hs(floor(p*15.))*400.))*1.6",
      ],
      [ball(0, 0, 0.27, 0.1, "u"), "#e0101c", 1],
      [
        both(
          "(length(vec3((abs(p.x)-.3)*.75,p.y+.95,p.z*1.2-.42))-.23)",
          ball(0, -0.95, 0.4, 0.13),
          stick([0.06, -1, 0.35], [0.28, -1.5, 0.35], 0.07, "vec3(abs(p.x),p.yz)")
        ),
        "#d8101c",
        0.7,
      ],
    ]
  ),
  xsprout: [
    "float r=length(p),a=atan(p.y,p.x),b=acos(clamp(p.z/r,-1.,1.))*2.6-.2,k=floor(b),h=fract(b);return (r-.95-.12*pow(abs(sin(a*2.5+k*1.9)),.4)*pow(1.-h,.5)+.06*h)*.5;",
    "float r=length(p),a=atan(p.y,p.x),h=fract(acos(clamp(p.z/r,-1.,1.))*2.6-.2);c=mix(vec3(.62,.82,.35),vec3(.18,.5,.12),smoothstep(.1,.9,h));c=mix(c,vec3(.85,.95,.6),smoothstep(.06,.0,abs(fract(a*2.4)-.5))*.6);g=.5;",
  ],
  xmistletoe: sculpt(SPLIT + "float s=.1*sin(t*1.5);", [
    [
      both(
        ...[
          [0.35, 0.15, 0.5],
          [0.8, -0.05, 0.42],
          [0.2, -0.75, 0.45],
        ].map(([x, y, h]) => `el(vec3((q.xy-vec2(${f(x)},${f(y)}))*ro(${f(x + 0.4)}),q.z-.1*s),vec3(.17,${f(h)},.07))`)
      ),
      mixed("#3c7a35", "#a0c866", "ns(p*7.)"),
      0.7,
    ],
    [both(ball(0, -0.2, 0.2, 0.2), ball(0.24, -0.45, 0.2, 0.18, "q"), ball(0.5, 0.35, 0.15, 0.17, "q")), "#fffdf0", 1],
    [stick([0, 0.2, 0], [0, 1.3, 0], 0.05), "#6b8a3a"],
    [both("(length(vec3((q.x-.27)*.75,p.y-1.2,p.z*1.3))-.2)", ball(0, 1.2, 0.05, 0.12)), "#d8101c", 0.7],
  ]),
};

// The first ones, each written straight in GLSL.
Object.assign(SCULPTURES, {
  paint: [
    "return length(p)-1.-.07*fb(p*2.2+fb(p*3.+t*.3));",
    "float f=fb(p*2.+2.*fb(p*2.5+t*.25));c=mix(vec3(.05,.25,.95),vec3(1.,.85,.05),smoothstep(.35,.62,f));c=mix(c,vec3(.05,.72,.25),smoothstep(.0,1.,m*1.5-.3+.5*(f-.5)));g=1.;",
  ],
  spider: [
    "float d=length(p*vec3(1.,1.08,1.))-.9-.02*ns(p*26.);d=sm(d,length(p-vec3(0.,.12,.86))-.42,.12);vec3 q=vec3(abs(p.x),p.yz);for(int i=0;i<4;i++){float f=float(i),a=(f-1.5)*.55,w=sin(t*7.+f*1.6+step(0.,p.x)*3.1)*.09;vec3 u=vec3(cos(a),0.,sin(a));vec3 k=u*1.18+vec3(0.,.62+w,0.);d=min(d,cap(q,u*.75,k,.075));d=min(d,cap(q,k,u*1.5+vec3(0.,-.75+w*2.,0.),.05));}return d;",
    "c=mix(vec3(.05,.04,.09),vec3(.22,.1,.3),ns(p*20.));g=.5;vec3 q=vec3(abs(p.x),p.yz);float y=min(length(q-vec3(.15,.24,1.22)),min(length(q-vec3(.3,.34,1.1))+.03,length(q-vec3(.07,.4,1.17))+.03));if(y<.11){c=vec3(1.,.1,.08);e=c*1.1;g=1.;}if(length(q.xy-vec2(0.,.1))<.0)g=0.;",
  ],
  tower: [
    "float d=length(p)-1.-.03*step(.55,ns(floor(p*16.)));vec3 q=p-vec3(0.,.94,0.);float w=.4*exp(-q.y*3.6)+.018;vec2 a=abs(q.xz);float th=.018+w*.2;vec2 b=abs(a-w*.72)-th;float l=max(b.x,b.y)*.7;l=min(l,max(max(a.x,a.y)-w-.01,min(abs(q.y-.2),abs(q.y-.42))-.018));l=max(l,max(q.y-.78,-q.y));return min(d,l*.7);",
    "vec3 q=p-vec3(0.,.94,0.);if(length(p)>1.05){c=vec3(.5,.33,.2);e=vec3(1.,.72,.3)*(.35+1.3*step(.82,hs(floor(p*34.)+floor(t*7.))));}else{c=vec3(.07,.09,.2);float s=step(.5,ns(p*22.));e=vec3(1.,.75,.4)*s*.55;}",
  ],
  football: Object.assign(
    [
      "vec2 s=ball5(normalize(p));return length(p)-1.+.03*smoothstep(.022,0.,s.y);",
      "vec2 s=ball5(normalize(p));c=mix(vec3(.95),vec3(.06,.06,.1),s.x);c*=smoothstep(.004,.02,s.y)*.8+.2;g=.55;",
    ],
    { hop: 1 }
  ),
  mars: [
    "float d=length(p)-1.-.09*(fb(p*2.3)-.5)-crat(p)*.05;float a=t*.9;d=min(d,length(p-1.34*vec3(cos(a),.25*sin(a),sin(a)))-.085-.02*ns(p*14.));a=-t*.55+2.;return min(d,length(p-1.5*vec3(cos(a),.35*cos(a),sin(a)))-.055);",
    "float f=fb(p*3.);c=mix(vec3(.42,.12,.05),vec3(.95,.42,.18),f*1.2);c=mix(c,vec3(.95,.9,.85),smoothstep(.86,.93,abs(p.y)+.06*f));if(length(p)>1.18)c=vec3(.6,.52,.45);",
  ],
  sand: [
    "float r=length(p.xz),y=abs(p.y),w=.07+.8*smoothstep(.02,.72,y)*(1.-.25*smoothstep(.7,1.,y));float d=max(r-w,y-1.)*.55;d=min(d,max(r-.95,abs(y-1.04)-.075)*.9);vec3 q=p;float a=mod(LO(p),2.0944)-1.0472;q.xz=r*vec2(sin(a),cos(a));return min(d,max(length(q.xz-vec2(0.,.86))-.05,y-1.));",
    "float y=p.y,r=length(p.xz);if(abs(y)>.965||r>.8){c=vec3(.42,.2,.09)*(.7+.5*ns(p*vec3(5.,30.,5.)));g=.4;}else{float s=step(y,-.35-.35*r+.05)+step(0.,y)*step(y,.42+.25*r);c=mix(vec3(.3,.5,.8),vec3(1.,.72,.25)*(.8+.4*hs(floor(p*60.))),min(1.,s));e=c*.2*min(1.,s);g=1.-.7*s;}",
  ],
  basket: Object.assign(
    [
      "float l=min(min(abs(p.x),abs(p.y)),abs(abs(p.x)-.46-.34*p.y*p.y));return length(p)-1.+.03*smoothstep(.035,.012,l)-.006*sin(p.x*70.)*sin(p.y*70.)*sin(p.z*70.);",
      "float l=min(min(abs(p.x),abs(p.y)),abs(abs(p.x)-.46-.34*p.y*p.y));c=mix(vec3(.03),vec3(.98,.4,.08),smoothstep(.016,.034,l));g=.25;",
    ],
    { hop: 1 }
  ),
  sea: [
    "return length(p)-1.-.075*(sin(p.x*6.+t*2.2+3.*ns(p*2.))*sin(p.z*5.-t*1.7)+sin(p.y*9.+t*2.+4.*ns(p*2.5+t*.3))*.6)-.02*ns(p*14.+t);",
    "float h=length(p)-1.;c=mix(vec3(0.,.09,.32),vec3(.05,.6,.8),smoothstep(-.08,.1,h));c=mix(c,vec3(1.),smoothstep(.062,.1,h+.03*ns(p*24.+t)));g=1.;",
  ],
  rings: [
    "float d=length(p)-.98;for(int i=0;i<5;i++){float f=float(i);vec3 q=p;q.xy*=ro(f*1.2566+t*.25);q.yz*=ro(.95+t*.4+f*.3);d=min(d,length(vec2(length(q.xz)-1.12-f*.085,q.y))-.034);}return d;",
    "c=vec3(.08,.12,.35)+.1*fb(p*4.);g=.8;float b=1.;for(int i=0;i<5;i++){float f=float(i);vec3 q=p;q.xy*=ro(f*1.2566+t*.25);q.yz*=ro(.95+t*.4+f*.3);float r=length(vec2(length(q.xz)-1.12-f*.085,q.y))-.034;if(r<.012&&r<b){b=r;c=f<1.?vec3(1.,.82,.25):f<2.?vec3(1.,.42,.36):f<3.?vec3(.95):f<4.?vec3(.66,.55,1.):vec3(.37,.88,1.);e=c*.45;}}",
  ],
  autumn: [
    "return length(p)-1.-.09*abs(ns(p*9.)-.5)-.05*T;",
    "float f=ns(p*9.),h=hs(floor(p*7.));c=mix(vec3(.62,.05,.04),vec3(1.,.5,.08),h*.7+.4*f);c=mix(c,vec3(1.),T);g=.2;",
  ],
  pie: [
    "float x=abs(p.x),w=x*.891-p.z*.454;float d=max(length(p)-1.,-w);vec3 q=p-vec3(0.,0.,.42*m);w=abs(q.x)*.891-q.z*.454;return min(d,max(length(q)-1.,w));",
    "vec3 q=p;float r=length(p);if(p.z>.0&&abs(p.x)*.891-(p.z-.42*m)*.454<.01)r=length(p-vec3(0.,0.,.42*m));if(r>.975){c=mix(vec3(.05,.3,.85),vec3(.95,.8,.5),step(.52,fb(p*2.5)));}else{c=r<.38?vec3(1.,.95,.6):r<.62?vec3(1.,.6,.12):r<.9?vec3(.9,.2,.07):vec3(.35,.12,.08);e=c*(1.-r)*1.5;}",
  ],
  wall: [
    "float d=length(p)-1.;float a=LO(p),r=length(p.xz),y=p.y;float j=.13*ns(vec3(a*7.,y*9.,1.));float gp=.62*m-abs(a)+j*2.;float top=.36+.09*floor(3.*ns(vec3(a*3.,2.,5.)));vec2 b=fract(vec2(a*6.+.5*floor(y*9.),y*9.));float mo=.014*(1.-smoothstep(.03,.09,min(min(b.x,1.-b.x)*1.4,min(b.y,1.-b.y))));float w=max(max(abs(r-1.17)-.07+mo,abs(y)-top),gp)*.6;float k=length(vec3(fract(a*4.)*.3-.15,y+.1+.3*hs(vec3(floor(a*4.))),r-1.17))-.05;return min(d,w);",
    "float r=length(p.xz),a=LO(p);if(r>1.06&&abs(p.y)<.7){vec2 b=vec2(floor(a*6.+.5*floor(p.y*9.)),floor(p.y*9.));c=vec3(.62,.6,.62)*(.7+.4*hs(vec3(b,3.)));float s=fb(vec3(a*3.,p.y*4.,2.));c=mix(c,.5+.5*cos(vec3(0.,2.,4.)+s*16.),smoothstep(.5,.56,s)*.85);}else{c=vec3(.04,.07,.2);e=vec3(1.,.8,.45)*step(.6,ns(p*20.))*.5;}",
  ],
  steps: [
    "float h=fb(p*1.7+3.);h=floor(h*8.+.05*ns(p*30.))/8.;return (length(p)-.72-.62*h)*.5;",
    "float u=dot(normalize(p),nn);float b=hs(floor(p*18.));c=u>.86?mix(vec3(.16,.42,.12),vec3(.45,.62,.2),b):vec3(.5,.45,.38)*(.6+.5*b);",
  ],
  outback: [
    "float h=fb(p*2.),b=smoothstep(.4,.5,abs(p.y));return length(p)-.95-(.15*smoothstep(.45,.6,h)+.012*sin(p.y*60.+h*9.))*b-.08*T;",
    "float h=fb(p*2.);c=mix(vec3(.55,.16,.06),vec3(.98,.5,.2),fract(p.y*5.+h*2.)*.6+.3*ns(p*12.));c=mix(c*mix(.6,1.,smoothstep(.4,.5,abs(p.y))),vec3(1.,.93,.75),T);",
  ],
  spiral: [
    "float a=LO(p),y=.5*log((1.001+p.y/length(p))/(1.001-p.y/length(p)))*1.15;float b=sin((13.*a+8.*y*1.9)*.5)*sin((8.*a-13.*y*1.9)*.5);return (length(p)-.96-.09*b*b)*.6;",
    "float h=length(p)-.96,a=LO(p),y=.5*log((1.001+p.y/length(p))/(1.001-p.y/length(p)))*1.15;float s=.5+.5*sin(13.*a+15.2*y);c=mix(vec3(.3,.12,.02),mix(vec3(1.,.5,.03),vec3(1.,.86,.2),s),smoothstep(.0,.075,h));g=.4;e=c*.12;",
  ],
  ice: [
    "vec3 q=p;q.y*=.88;float d=-1.;for(int i=0;i<13;i++){float f=float(i);vec3 u=normalize(vec3(sin(f*2.4),cos(f*1.7+.5)*1.1,cos(f*2.4+f*f*.3)));d=max(d,dot(q,u)-.86-.16*hs(vec3(f,1.,2.)));}d=max(d,-1.);float s=length(p*vec3(1.,1.,1.))-1.02;float w=max(s,p.y+.18+.03*sin(p.x*7.+t*2.)*sin(p.z*6.+t));return min(max(d,length(p)-1.32)-.01*ns(p*12.),w);",
    "if(p.y<-.1&&length(p)>.985){c=vec3(.01,.12,.3)+.12*pow(ns(p*9.+t*.6),3.);g=1.;}else{c=mix(vec3(.55,.83,1.),vec3(1.),.5+.5*nn.y);e=vec3(.05,.22,.38)*(1.-nn.y)*.6;g=.8;}",
  ],
  dome: [
    "float r=length(p.xz),d=length(p)-.98;float co=.035*smoothstep(.2,.9,sin(LO(p)*24.));d=min(d,max(r-1.03-co,abs(p.y)-.34)*.8);d=min(d,max(r-1.1,abs(abs(p.y)-.38)-.045));vec3 q=p-vec3(0.,.98,0.);float k=length(q)-.42+.012*abs(sin(LO(p)*8.));d=min(d,max(k,-q.y));d=min(d,max(r-.09,abs(q.y-.48)-.09));return min(d,length(q-vec3(0.,.63,0.))-.05);",
    "float v=smoothstep(.02,.0,abs(fb(p*3.)-.5));c=mix(vec3(.93,.9,.84),vec3(.6,.55,.5),v*.6);if(p.y>1.&&length(p.xz)<.44)c=mix(vec3(.5,.66,.68),vec3(1.,.8,.3),step(1.4,p.y));g=.5;",
  ],
  cricket: Object.assign(
    [
      "float y=abs(p.y);return length(p)-1.-.022*smoothstep(.13,.1,y)-.018*smoothstep(.5,.95,sin(LO(p)*60.))*smoothstep(.035,.02,abs(y-.075));",
      "float y=abs(p.y);c=vec3(.6,.03,.05)*(.8+.35*fb(p*7.));float s=smoothstep(.2,.8,sin(LO(p)*60.))*smoothstep(.035,.025,abs(y-.075))+smoothstep(.02,.012,y);c=mix(c,vec3(.97,.93,.82),min(1.,s));g=.85;",
    ],
    { hop: 1 }
  ),
  seal: [
    "float d=length(p)-1.-.03*fb(p*4.)-.006*sin(p.y*40.);vec3 q=vec3(p.xy,abs(p.z)-.98);float r=length(q.xy),a=atan(q.y,q.x);float w=.42+.03*sin(a*7.)+.02*sin(a*11.+1.);float k=max(r-w,abs(q.z)-.09)+.03*smoothstep(.3,.27,r)-.02*sin(a*10.)*smoothstep(.24,.1,r);return min(d,sm(d,k,.05))*.8;",
    "vec3 q=vec3(p.xy,abs(p.z)-.98);if(length(q.xy)<.47&&q.z>-.02+.0*m&&length(p)>1.032){c=vec3(.72,.03,.05);g=1.;}else{float r=fb(p*5.);c=mix(vec3(.72,.54,.3),vec3(.96,.86,.62),r+.2);float l=fract(p.y*11.);float s=smoothstep(.42,.5,l)*smoothstep(.72,.6,l)*step(.42,ns(vec3(LO(p)*34.,floor(p.y*11.)*7.,1.)));c=mix(c,vec3(.2,.1,.05),s*step(abs(p.y),.8));}",
  ],
  sheep: Object.assign(
    [
      "float d=length(p)-.93-.16*pow(ns(p*6.5),1.5)-.03*ns(p*15.);vec3 q=vec3(abs(p.x),p.yz);float h=length((q-vec3(0.,.12,1.1))*vec3(1.15,.9,1.))-.33;h=min(h,length((q-vec3(.38,.24,1.05))*vec3(.7,1.8,1.6))-.14);h=min(h,cap(vec3(q.x,p.y,abs(p.z)),vec3(.42,-.8,.38),vec3(.42,-1.42,.38),.1));return min(min(d,h),length(p-vec3(0.,.52,.98))-.2-.07*ns(p*9.))*.8;",
      "vec3 q=vec3(abs(p.x),p.yz);bool f=length((q-vec3(0.,.12,1.1))*vec3(1.15,.9,1.))<.345||length((q-vec3(.38,.24,1.05))*vec3(.7,1.8,1.6))<.16||p.y<-1.1;c=f?vec3(.1,.08,.1):vec3(.97,.94,.88)*(.72+.35*ns(p*6.5));if(f){float y=length(q-vec3(.13,.2,1.4));if(y<.1){c=y<.045?vec3(0.):vec3(1.);g=1.;}}",
    ],
    { hop: 0.5 }
  ),
  snooker: [
    "return length(p)-1.;",
    "float b=smoothstep(.36,.35,abs(p.y));c=mix(vec3(.72,.01,.03),vec3(.98,.95,.88),b);c=mix(c,vec3(.03),T*b);g=1.6;",
  ],
  camellia: [
    "float r=length(p),a=atan(p.y,p.x),b=acos(clamp(abs(p.z)/r,0.,1.))*3.6-.2;float k=floor(b),f=fract(b),s=pow(abs(sin(a*2.5+k*1.9)),.45);float h=.17*s*pow(1.-f,.5)-.06*f;if(k<0.)h=.1+.05*sin(a*12.);return (r-.95-h)*.5;",
    "float r=length(p),a=atan(p.y,p.x),b=acos(clamp(abs(p.z)/r,0.,1.))*3.6-.2,f=fract(b);c=b<0.?vec3(1.,.75,.1):mix(vec3(1.),vec3(1.,.74,.82),smoothstep(.35,1.,f));g=.3;e=c*.08;",
  ],
  storm: [
    "return length(p)-1.-.08*fb(p*3.+t*.5);",
    "float f=fb(p*3.+t*.5);c=mix(vec3(.03,.04,.12),vec3(.25,.28,.45),f);float z=0.;for(int i=0;i<3;i++){float k=float(i);float s=abs(fb(p*2.4+vec3(k*7.,floor(t*9.+k)*3.1,0.))-.5);z+=.011/(s+.006)*step(.35,hs(vec3(floor(t*9.+k),k,1.)));}e=vec3(1.,.86,.3)*min(z,2.2);",
  ],
  letters: [
    "return length(p)-.96-.09*T;",
    "c=mix(vec3(.05,.08,.3)+.06*fb(p*5.),vec3(.8,.85,1.),T);e=vec3(1.,.72,.1)*H*(1.1+.4*sin(t*6.));g=.7;",
  ],
  orange: [
    "float a=LO(p),s=.5236,k=floor(a/s+.5)*s;vec3 q=p;q.xz*=ro(-k);q.z-=.2*m;float w=abs(q.x)*.9659-q.z*.2588;return max(length(q)-1.+.006*ns(p*40.),w+.012)*.85;",
    "float a=LO(p),s=.5236,k=floor(a/s+.5)*s;vec3 q=p;q.xz*=ro(-k);q.z-=.2*m;float r=length(q);c=r>.965?vec3(1.,.47,.03)*(.85+.25*ns(p*40.)):r>.91?vec3(1.,.93,.78):mix(vec3(1.,.55,.08),vec3(1.,.74,.25),ns(q*vec3(20.,5.,20.)));e=r<.91?c*.18:vec3(0.);g=.6;",
  ],
  peaks: [
    "float h=1.-abs(ns(p*2.3)*2.-1.);h=h*h*(.75+.35*(1.-abs(ns(p*5.)*2.-1.)));return (length(p)-.8-.5*h-.02*ns(p*16.))*.45;",
    "float h=length(p);c=mix(vec3(.16,.2,.32),vec3(.42,.36,.36),ns(p*12.));c=mix(c,vec3(1.),smoothstep(1.06,1.14,h+.07*ns(p*9.)+.05*nn.y));g=.3;",
  ],
  moons: [
    "float d=length(p)-1.-.04*(fb(p*3.)-.5)-crat(p)*.05;vec3 q=p;q.yz*=ro(.35);q.xz*=ro(t*.35);float s=.5236,k=floor(LO(q)/s+.5)*s;q.xz*=ro(-k);return min(d,length(q-vec3(0.,0.,1.4))-.1);",
    "c=vec3(.62,.62,.68)*(.55+.7*fb(p*4.));if(length(p)>1.2){c=vec3(1.,.93,.75);e=c*.3;}",
  ],
  clock: [
    "float z=abs(p.z),r=length(p.xy);float d=max(length(p)-1.,z-.62);d=min(d,length(vec2(r-.83,z-.6))-.075);vec2 q=vec2(p.x*sign(p.z),p.y);float hd=max(abs(q.y)-.018,abs(q.x-.3)-.36);vec2 u=q*ro(-.1309);hd=min(hd,max(abs(u.y)-.032,abs(u.x-.19)-.25));hd=min(hd,length(q)-.06);return min(d,max(hd,abs(z-.67)-.03));",
    "float z=abs(p.z),r=length(p.xy);vec2 q=vec2(p.x*sign(p.z),p.y);if(z>.61&&r<.76){float a=atan(q.x,q.y);float k=abs(fract(a/.5236+.5)-.5)*.5236*r;float k2=abs(fract(a/.10472+.5)-.5)*.10472*r;c=vec3(.97,.94,.85);if((k<.02&&r>.56&&r<.72)||(k2<.005&&r>.67&&r<.72))c=vec3(.08);if(z>.645)c=vec3(.75,.05,.05);}else{c=vec3(.85,.58,.2)*(.8+.3*fb(p*6.));g=1.;}",
  ],
  neon: [
    "return length(p)-.97-.05*T;",
    "c=vec3(.03,.03,.12);vec2 f=abs(fract(vec2(LO(p)*7.64,p.y*8.))-.5);e=vec3(.25,.2,.9)*smoothstep(.46,.5,max(f.x,f.y))*.7+mix(vec3(1.,.36,.3),vec3(1.,.8,.3),.5+.5*sin(LO(p)*3.+t*3.))*T*1.2;g=.8;",
  ],
  chess: [
    "vec3 q=abs(p)-.74;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.06;",
    "vec3 a=abs(nn),q=p/.8*4.;vec2 u=a.x>a.y&&a.x>a.z?q.yz:a.y>a.z?q.xz:q.xy;float k=mod(floor(u.x)+floor(u.y),2.);bool ed=max(abs(u.x),abs(u.y))>4.;c=ed?vec3(.35,.15,.05):mix(vec3(.05,.05,.09),vec3(.96,.9,.78),k);g=.9;",
  ],
  sun: [
    "float f=fb(p*3.+t*.5);return (length(p)-.95-.28*pow(f,2.)-.12*pow(max(0.,sin(LO(p)*8.+t)*sin(p.y*7.-t)),3.))*.7;",
    "float f=fb(p*4.-t*.6);c=vec3(1.,.6,.1);e=mix(vec3(1.,.28,.02),vec3(1.,.95,.6),smoothstep(.3,.68,f))*1.05;",
  ],
  // round like a globe, with a soft ripple of cloth
  flag: [
    "return (length(p)-.98-.022*sin(LO(p)*2.+p.y*2.5+t*2.2)*(1.-p.y*p.y))*.9;",
    "float x=asin(clamp(p.x/max(length(p),.5),-1.,1.))*.3183099*(p.z<0.?-1.:1.);c=texture2D(tx,vec2(clamp(.5+x,.004,.996),clamp(.5-p.y*.53,.015,.985))).rgb;c*=.86+.14*sin(LO(p)*2.+p.y*2.5+t*2.2+.8);g=.4;",
  ],
});
