// What light does: the small programs that run on the graphics chip. gl.js feeds them.
// All light is linear here. Paint is written as it looks on screen (#a93226), so it is made linear with pow(c, 2.2) first.
'use strict';
(() => {
  // One late summer afternoon. Everything that gives the world its mood stands in this table.
  // `sun` is where light comes from, `disc` where the sun is drawn: on the title it may hang lower than its light does.
  KV.LOOK = {
    play: { sun: [.62, .60, .40], disc: [.62, .60, .40] },
    title: { sun: [.34, .44, -.66], disc: [.03, .165, -.985] },
  };
  const COLOURS = `
    const vec3 SUNLIGHT=vec3(1.52,1.20,.80), SKYLIGHT=vec3(.42,.50,.66), BOUNCE=vec3(.36,.32,.27);
    const vec3 HORIZON=vec3(.86,.78,.64), HEAVEN=vec3(.36,.64,.80), ZENITH=vec3(.12,.36,.62), GOLD=vec3(1.16,.80,.42);`;

  // Soft noise, looked up in a picture of random greys: one look instead of four sums. It repeats after 256 steps.
  const NOISE = `uniform sampler2D uGrain;
    float h(vec2 p){return texelFetch(uGrain,ivec2(p)&255,0).r;}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uGrain,(i+f+.5)/256.,0.).r;}`;

  const AIR = COLOURS + NOISE + `
    uniform vec3 uSun,uDisc,uEye;uniform float uT;
    float clouds(vec2 p){return mix(.66,1.,smoothstep(.30,.56,ns(p*.036+vec2(uT*.028,uT*.012))));}
    // The colour of the air in a direction. Sky, sea and far islands all use it, so they meet without a seam.
    vec3 air(vec3 d){float c=max(dot(d,uDisc),0.),y=max(d.y,0.);vec3 s=mix(HORIZON,GOLD,.30*c*c+.45*pow(c,7.));s=mix(s,HEAVEN,smoothstep(0.,.30,y)*(1.-.45*pow(c,6.)));s=mix(s,ZENITH,smoothstep(.12,.95,y));return s+GOLD*.35*pow(c,40.);}
    vec3 haze(vec3 c,vec3 w){vec3 v=w-uEye;float d=length(v);if(d<36.)return c;float k=1.-exp(-pow((d-36.)/135.,1.3));return mix(c,air(normalize(vec3(v.x,0.,v.z))),k);}
`;
  const LIGHT = AIR + `uniform highp sampler2DShadow uSh;uniform mat4 uL;
    // How much sun arrives here: things in the way, and the shadows of slow clouds.
    float shade(vec3 w){vec4 q=uL*vec4(w,1.);vec3 p=q.xyz*.5+.5;float s=0.,e=max(abs(q.x),abs(q.y));if(e<1.&&p.z<1.){
#ifdef LIGHTER
      for(int i=0;i<4;i++)s+=.25*textureLod(uSh,vec3(p.xy+(vec2(i&1,i>>1)-.5)*.0009,p.z-.0011),0.);
#else
      for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=textureLod(uSh,vec3(p.xy+vec2(i,j)*.00068,p.z-.0011),0.)/9.;
#endif
      s=mix(s,1.,smoothstep(.86,1.,e));}else s=1.;
      return s*clouds(w.xz);}`;

  // From light to screen: colours below .76 stay as they were painted, brighter ones roll off softly.
  const FINISH = `
    vec3 fin(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p>.76){float n=1.-.0576/(p-.52);c*=n/p;c=mix(c,vec3(n),1.-1./(.15*(p-n)+1.));}
      float l=dot(c,vec3(.3,.6,.1));c*=mix(vec3(.93,.98,1.08),vec3(1.03,1.,.95),smoothstep(.02,.55,l));return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
  const OUT = `out vec4 o;\n#ifdef DIRECT\n${FINISH}\n#define SHOW(c,a) o=vec4(fin(c),a)\n#else\n#define SHOW(c,a) o=vec4(c,a)\n#endif\n`;

  // The ground of an island: its two greens, its paths, and the map of where people walk and where it is dark.
  const LAWN = `uniform vec4 uFloor;uniform vec3 uG0,uG1,uPath;uniform sampler2D uMap;
    vec3 lawn(vec2 p){return mix(uG0,uG1,smoothstep(.22,.78,ns(p*.21+3.)*.62+ns(p*.8)*.38))*(.84+.3*ns(p*2.3));}
    vec2 floorAt(vec2 p){return uFloor.z>0.?textureLod(uMap,(p-uFloor.xy)/(2.*uFloor.z)+.5,0.).rg:vec2(0.,1.);}`;

  // Every model. A copy has its own place (I: x y z turn), size (J: width, height, seed) and tint (T).
  const PLACE = `layout(location=0)in vec3 P;layout(location=2)in vec4 C;layout(location=4)in vec4 I;layout(location=5)in vec4 J;uniform mat4 uVP,uM;uniform float uT;uniform vec4 uWho,uRug,uRugs;
    vec3 turn(vec3 p){float s=sin(I.w),c=cos(I.w);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
    // Wind in slow gusts, and leaves and grass that make way for the walker.
    vec3 place(){vec3 q=(uM*vec4(turn(P*J.xyx)+I.xyz,1.)).xyz;float s=C.a;if(s>0.){float g=.55+.45*sin(q.x*.11+q.z*.07-uT*.7);q.xz+=s*J.y*g*vec2(sin(uT*1.5+q.x*.6+q.z*.35+J.z),cos(uT*1.15+q.z*.6+J.z))*.17+s*J.y*g*vec2(.06,.02);
      vec2 v=q.xz-uWho.xz;float d=length(v),y=q.y-uWho.y;if(uWho.w>0.&&d<1.1&&y>.04&&y<1.1){float k=(1.1-d)*min(y,.6)*smoothstep(1.1,.7,y);q.xz+=v/max(d,.05)*k*1.1;q.y-=k*.45;}
      // Under the table and the box of the stage (stage.js) plants lie flat. uRug: middle and direction, uRugs: half width, from, to, up to this height.
      vec2 a=q.xz-uRug.xy;float r=dot(a,uRug.zw);if(q.y<uRugs.w&&r>uRugs.y&&r<uRugs.z&&abs(a.y*uRug.z-a.x*uRug.w)<(r>-.2?1.75:uRugs.x))q.y=min(q.y,.97);}return q;}`;

  const S = KV.SHADERS = {
    model: [PLACE + `layout(location=1)in vec4 N;layout(location=3)in vec4 X;layout(location=6)in vec4 T;out vec3 w,n,c;flat out vec3 tint,root;flat out int m;out float k;
      void main(){vec3 q=place();w=q;n=mat3(uM)*turn(N.xyz);c=C.rgb;tint=T.rgb;m=int(X.x*255.+.5);k=X.y;root=vec3((uM*vec4(I.xyz,1.)).xz,J.z);gl_Position=uVP*vec4(q,1.);}`,
    // The materials: 0 paint, 1 ground, 2 leaves, 3 rock, 4 a lamp, 5 petals, 6 bark, 7 a blade of grass, 8 birch bark
    LIGHT + `in vec3 w,n,c;flat in vec3 tint,root;flat in int m;in float k;uniform vec4 uTint;uniform float uMist,uGlow;uniform vec4 uWho,uSee,uRug,uRugs;` + LAWN + OUT + `
      // Whatever hides the walker opens up in a round window: a fine grid of dots, so it needs no sorting.
      // On the stage (stage.js) nothing of the island sticks up through the table, and what hides it is gone, not only thin.
      void window(){if(uWho.w>0.&&uRugs.w>0.&&w.y>uRugs.w-1.34){vec2 a=w.xz-uRug.xy;float r=dot(a,uRug.zw);if(r>uRugs.y-.1&&r<uRugs.z&&abs(a.y*uRug.z-a.x*uRug.w)<(r>-.2?1.75:uRugs.x+.1))discard;}if(uWho.w<=0.||w.y<uWho.y+.45)return;float d=distance(gl_FragCoord.xy,uSee.xy)/uSee.w;if(d>1.||gl_FragCoord.z>uSee.z)return;ivec2 p=ivec2(gl_FragCoord.xy)&3;int k=((p.x^p.y)&1)*8+(p.y&1)*4+(((p.x^p.y)>>1)&1)*2+(p.y>>1&1);if(float(k)<(uRugs.w>0.?17.*(1.-smoothstep(.78,1.,d)):14.*(1.-smoothstep(.55,1.,d))))discard;}
      vec3 rock(vec3 b,vec2 q){b*=.74+.46*ns(q*1.2)+.16*(ns(q*7.)-.5);b*=1.-.38*smoothstep(.035,.0,abs(ns(q*.85+5.)-.5))*step(.4,ns(q*.6));
        float fine=ns(q*12.);b=mix(b,vec3(.58,.58,.47),smoothstep(.58,.86,ns(q*5.3+20.)*.7+fine*.3)*.35);b=mix(b,vec3(.60,.32,.08),smoothstep(.72,.9,ns(q*2.6+40.)*.65+fine*.35)*.6);
        float y=w.y+(ns(q*2.)-.5)*.16;b*=mix(.42,1.,smoothstep(.06,.30,y));b=mix(b,vec3(.10,.17,.08),.6*smoothstep(.20,.04,y));
        if(w.y<0.){float t=uT*.35,a=abs(ns(w.xz*2.3+t)-ns(w.xz*2.3+vec2(9.,4.)-t));b=mix(b,uPath*.8,smoothstep(-.2,-1.3,w.y)*.8);b*=.92+.55*smoothstep(.09,.0,a)*smoothstep(.0,-.35,w.y)*smoothstep(-2.4,-1.,w.y);}return b;}
      void main(){window();vec3 b=pow(max(c,0.),vec3(2.2)),N=normalize(n);float ao=1.,soft=.12,thru=0.;vec2 q=w.xz+w.y*vec2(.7,.45);
        if(m==1){vec2 f=floorAt(w.xz);float a=ns(w.xz*3.1)-.5,e=ns(w.xz*8.5)-.5,p=f.r+a*.34+e*.16,s=smoothstep(.45,.57,p);vec3 g=lawn(w.xz)*.80*(1.+.22*e);g*=1.-.22*smoothstep(.16,.45,p);
            vec3 d=uPath*(.80+.26*ns(w.xz*1.7)+.16*e);vec2 v=w.xz*3.4,i=floor(v);float r=length(fract(v)-.5-.28*(vec2(h(i),h(i+7.))-.5));d*=1.+.2*smoothstep(.17,.10,r)*step(.72,h(i+3.));
            float land=smoothstep(.42,.58,k+a*.5+e*.24);if(land<1.){float x=ns(q*2.2),y=ns(q*2.2+vec2(.12,0.)),z=ns(q*2.2+vec2(0.,.12));N=normalize(N+vec3(x-y,0.,x-z)*1.5*(1.-land));}
            b=mix(rock(b,q),mix(g,d,s),land);ao=f.g;soft=.2;}
        else if(m==2){b*=tint;soft=.32;thru=1.;}
        else if(m==3){b*=tint;float x=ns(q*2.6),y=ns(q*2.6+vec2(.14,0.)),z=ns(q*2.6+vec2(0.,.14));N=normalize(N+vec3(x-y,0.,x-z)*1.3);b=rock(b,q);}
        else if(m==5){b*=tint;soft=.4;thru=.5;}
        else if(m==6)b*=.66+.62*ns(vec2((w.x-w.z)*7.,w.y*1.6+w.x*2.));
        else if(m==8)b*=mix(vec3(1.),vec3(.10,.09,.09),smoothstep(.70,.76,ns(vec2((w.x+w.z)*4.5,w.y*13.))));
        if(m!=1&&w.y>.9)ao*=mix(.62,1.,smoothstep(.95,1.42,w.y+max(N.y,0.)*.3));
        b=mix(b,pow(uTint.rgb,vec3(2.2)),uTint.a);
        float s=shade(w+N*(m==2?.22:.07)),l=max((dot(N,uSun)+soft)/(1.+soft),0.);vec3 V=normalize(uEye-w);
        vec3 a=mix(BOUNCE,SKYLIGHT,N.y*.5+.5)*ao,o3=b*(a+SUNLIGHT*l*s*mix(1.,ao,.5));
        if(thru>0.)o3+=thru*b*SUNLIGHT*s*vec3(1.25,1.15,.42)*(.16*clamp(.4-.6*dot(N,uSun),0.,1.)+.55*pow(max(dot(-V,uSun),0.),4.));
        float r=1.-max(dot(N,V),0.);o3+=r*r*r*b*vec3(.30,.33,.34)*ao;if(m==0)o3+=pow(max(dot(N,normalize(V+uSun)),0.),48.)*.14*s;
        o3+=b*uGlow*2.2;if(m==4)o3=b*1.9;
        float g=dot(o3,vec3(.3,.6,.1));o3=mix(o3,mix(vec3(g),vec3(.68,.76,.82),.70),uMist);o3=haze(o3,w);if(m==1)o3=mix(o3,vec3(.01,.12,.2),smoothstep(-.9,-3.2,w.y));SHOW(o3,1.);}`],

    // Grass: thousands of thin blades, so everything about their light is worked out at the corners and not at every dot.
    // Only the shadow is looked up for each dot. (Reading the shadow picture at the corners crashes some graphics drivers.)
    grass: [AIR + LAWN + PLACE.replace('uniform float uT;', '') + `layout(location=3)in vec4 X;uniform float uMist;uniform mat4 uL;out vec3 dim,sun,at;
      void main(){vec3 w=place();float k=X.y;vec2 r=(uM*vec4(I.xyz,1.)).xz;vec3 b=lawn(r)*mix(.62,1.34,k*k)*(.88+.24*J.z);b=mix(b,b*vec3(1.22,1.08,.62),step(.86,J.z)*k);float ao=mix(floorAt(r).g,1.,k*.4);vec3 V=normalize(uEye-w);
        dim=b*SKYLIGHT*ao;sun=b*SUNLIGHT*clouds(r)*((uSun.y+.2)/1.2*mix(1.,ao,.5)+k*.5*vec3(1.25,1.15,.42)*(.05+.55*pow(max(dot(-V,uSun),0.),4.)));
        dim=mix(dim,mix(vec3(dot(dim,vec3(.3,.6,.1))),vec3(.68,.76,.82),.70),uMist);sun=mix(sun,vec3(dot(sun,vec3(.3,.6,.1)))*.3,uMist);dim=haze(dim,w);sun=haze(sun,w)-haze(vec3(0.),w);
        at=(uL*vec4(r.x,w.y+.06,r.y,1.)).xyz*.5+.5;gl_Position=uVP*vec4(w,1.);}`,
    `in vec3 dim,sun,at;uniform highp sampler2DShadow uSh;` + OUT + `void main(){vec2 e=abs(at.xy-.5);float s=max(e.x,e.y)<.48?textureLod(uSh,vec3(at.xy,at.z-.0011),0.):1.;SHOW(dim+sun*s,1.);}`],

    shadow: [PLACE + `void main(){gl_Position=uVP*vec4(place(),1.);}`, `void main(){}`],

    // The sea. uShore: how far it is to the nearest coast, uWave: one tile of waves (slope in rg, its square in b).
    water: [`layout(location=0)in vec2 P;uniform mat4 uVP;uniform vec3 uC;out vec3 w;void main(){w=vec3(P.x*460.+uC.x,0.,P.y*460.+uC.z);gl_Position=uVP*vec4(w,1.);}`,
    LIGHT + `in vec3 w;uniform sampler2D uWave,uShore;uniform vec3 uSea;` + OUT + `
      void main(){vec2 p=w.xz;float d=texture(uShore,(p-uSea.xy)/uSea.z).r;vec3 V=uEye-w;float far=length(V);V/=far;
        vec3 a=texture(uWave,p/3.1+uT*vec2(.022,.013)).rgb,b=texture(uWave,vec2(p.y,-p.x)/8.3+uT*vec2(-.011,.014)).rgb,c=texture(uWave,p/23.+uT*vec2(.006,-.004)).rgb;
        float open=mix(.40,1.,smoothstep(.5,9.,d));vec2 s=((a.rg-.5)*.34+vec2(-(b.g-.5),b.r-.5)*.42+(c.rg-.5)*.34)*open;
        float rough=.006+.10*open*open*(max(a.b-dot(a.rg-.5,a.rg-.5)*4.,0.)*.4+max(b.b-dot(b.rg-.5,b.rg-.5)*4.,0.)*.5)+.02*smoothstep(20.,120.,far);
        vec3 n=normalize(vec3(-s.x,1.,-s.y));float sun=shade(w);
        float deep=d<1.6?max(d,0.)*1.05:1.68+(d-1.6)*.55,way=deep/max(V.y,.28),tr=exp(-.80*way)*smoothstep(3.0,1.5,d);
        vec3 body=mix(vec3(.16,.62,.54),vec3(.035,.36,.40),smoothstep(.3,4.0,deep));body=mix(body,vec3(.014,.19,.275),smoothstep(3.2,7.4,deep));body*=.82+.36*ns(p*.075+c.rg*2.)+(a.r-.5)*.35*open+(b.g-.5)*.3;
        body*=.58+.50*sun;float F=.02+.98*pow(1.-max(dot(n,V),0.),5.);F*=.9;
        vec3 R=reflect(-V,n);R.y=abs(R.y)+.03;vec3 sky=air(normalize(R));
        float hn=max(dot(n,normalize(V+uSun)),0.),e=hn*hn*(1./rough)-(1./rough);vec3 glint=SUNLIGHT*min(exp(e)*.055/rough,7.)*sun*.42;
        float lap=ns(p*.55+uT*.05),fray=ns(p*2.6-uT*.12)*.65+ns(p*7.1+uT*.2)*.35;
        float edge=.20+.16*sin(uT*.8+lap*7.),f=smoothstep(.17,.03,abs(d-edge))*smoothstep(.18,.5,fray+.2)+.75*smoothstep(.10,.02,abs(d-1.25-.22*sin(uT*.55+lap*6.)))*smoothstep(.38,.62,fray*.55+lap*.5)+.6*smoothstep(.12,-.05,d)*smoothstep(-.35,-.08,d);
        f=clamp(f,0.,1.)*.88;
        vec3 q=body*(1.-tr)*(1.-F)+sky*F+glint;float al=tr*(1.-F);q=mix(q,vec3(.86,.93,.92)*(.45+.55*sun),f);al*=1.-f;
        float hz=1.-exp(-pow(max(far-36.,0.)/135.,1.3));q=mix(q,air(normalize(vec3(-V.x,0.,-V.z))),hz);al*=1.-hz;SHOW(q,al);}`],

    sky: [`layout(location=0)in vec2 P;uniform vec3 uX,uY,uZ;out vec3 d;void main(){d=uX*P.x+uY*P.y+uZ;gl_Position=vec4(P,.9999,1.);}`,
    LIGHT + `in vec3 d;` + OUT + `
      float puff(vec2 p){return ns(p)*.50+ns(p*2.1+7.)*.26+ns(p*4.3+3.)*.14+ns(p*8.9)*.07+ns(p*17.)*.03;}
      void main(){vec3 v=normalize(d);vec3 c=air(v);float a=atan(v.x,-v.z),s=max(dot(v,uDisc),0.);
        // the sun, and clouds in two layers: high thin ones, and slow white heaps above the horizon
        c+=vec3(1.7,1.25,.75)*smoothstep(.99955,.9997,s)*2.+GOLD*.5*pow(s,500.);
        if(v.y>0.){vec2 q=v.xz/(v.y+.22)*vec2(.55,1.5)+uT*.004;float t=puff(q);c=mix(c,vec3(1.,.95,.88),smoothstep(.52,.86,t)*.42*smoothstep(.05,.25,v.y));
          for(int i=0;i<2;i++){float f=float(i),y0=.030+f*.075;vec2 u=vec2(a*(3.2-f*1.1)+f*5.+uT*(.0022+f*.002),(v.y-y0)*(10.-f*3.5));float top=puff(vec2(u.x,f*9.+uT*.003))*1.75-.52,k=puff(u*1.7+f*3.),e=top-u.y*.75+(k-.5)*.95;
            float m=smoothstep(.0,.16,e)*smoothstep(-.12,.10,u.y+(k-.5)*.25);float lit=clamp(.50+u.y*.75+(k-puff(u*1.7+f*3.+vec2(.10*sign(uDisc.x-v.x),.16)))*2.6,0.,1.);
            vec3 w=mix(vec3(.66,.66,.76),vec3(1.12,1.02,.90),lit);w=mix(w,air(vec3(v.x,0.,v.z)),.50-f*.26);w+=GOLD*.5*pow(s,14.)*(1.-smoothstep(.1,.5,e));c=mix(c,w,m*.92);}
          // far skerries, blue with distance
          for(int i=0;i<2;i++){float f=float(i),l=ns(vec2(a*(4.+f*3.)+f*31.,1.)),r=(.042-.014*f)*max(l-.40,0.)*(1.+.35*ns(vec2(a*38.,f)))+.0035*smoothstep(.45,.6,l)*ns(vec2(a*170.,3.));c=mix(c,mix(air(normalize(vec3(v.x,.02,v.z))),vec3(.30,.44,.56),.26+.20*f),smoothstep(.0014,.0,v.y-r)*smoothstep(.0,.013,v.y));}}
        SHOW(c,1.);}`],

    points: [`layout(location=0)in vec4 P;layout(location=1)in vec4 C;uniform mat4 uVP;uniform float uH;out vec4 c;void main(){gl_Position=uVP*vec4(P.xyz,1.);gl_PointSize=min(P.w*uH/gl_Position.w,420.);c=C;}`,
    // Alpha below zero marks a glow; above zero is soft mist. A strong glow also covers a little of what is behind it, or it would vanish on sand.
    `in vec4 c;` + OUT + `void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;vec3 b=pow(c.rgb,vec3(2.2));if(c.a<0.){float g=pow(1.-d,2.4),s=smoothstep(.36,.42,-c.a),k=s*smoothstep(.30,.16,d),r=s*smoothstep(1.,.35,d);o=vec4((b*(g*.9+r*.6)+k*vec3(1.6,1.45,1.1))*-c.a,.85*r*-c.a);}else{float a=c.a*smoothstep(1.,.15,d);o=vec4(b*a,a);}}`],

    // The picture after the last brush stroke: glow around what is brighter than white, then colours for the screen.
    down: [`layout(location=0)in vec2 P;out vec2 u;void main(){u=P*.5+.5;gl_Position=vec4(P,0.,1.);}`,
    `in vec2 u;uniform sampler2D uP;uniform vec3 uS;out vec4 o;vec3 g(float x,float y){vec3 c=texture(uP,u+uS.xy*vec2(x,y)).rgb;return uS.z>0.?min(max(c-1.,0.),4.):c;}
      void main(){vec3 c=g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.);c=c*.125+(g(-2.,-2.)+g(2.,-2.)+g(-2.,2.)+g(2.,2.))*.03125+(g(0.,-2.)+g(0.,2.)+g(-2.,0.)+g(2.,0.))*.0625+g(0.,0.)*.125;o=vec4(c,1.);}`],
    up: [null, `in vec2 u;uniform sampler2D uP;uniform vec3 uS;out vec4 o;vec3 g(float x,float y){return texture(uP,u+uS.xy*vec2(x,y)).rgb;}
      void main(){o=vec4((g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.)+2.*(g(0.,-1.)+g(0.,1.)+g(-1.,0.)+g(1.,0.))+4.*g(0.,0.))/16.,1.);}`],
    finish: [null, `in vec2 u;uniform sampler2D uP,uB;uniform vec3 uS;out vec4 o;` + FINISH + `
      void main(){vec3 c=texture(uP,u).rgb+texture(uB,u).rgb*uS.z;vec2 v=u-.5;c*=1.-.22*smoothstep(.25,.95,dot(v,v)*2.);c=fin(c);o=vec4(c+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.,1.);}`],
  };
  S.up[0] = S.finish[0] = S.down[0];
})();
