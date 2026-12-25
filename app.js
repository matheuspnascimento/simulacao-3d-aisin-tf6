'use strict';{
const $=i=>document.getElementById(i),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(dt,tau)=>1-Math.exp(-dt/tau);
const nf=(x,d=0)=>x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
/* ---------- Trem de engrenagens ---------- */
const Z={s1:50,r1:90,p1:20,ss:30,sl:38,r2:78,pl:20,ps:18,ta:96,tb:95,fp:18,fd:67};
const k=1+Z.s1/Z.r1, A=Z.r2/Z.sl, B=Z.r2/Z.ss, FD=Z.tb/Z.ta*Z.fd/Z.fp;
const I={1:k*B,2:k*(A+B)/(1+A),3:k,4:1/(1-(1-1/k)/B),5:1/(1+(1-1/k)/A),6:A/(1+A),R:-k*A};
const CC={1:0,2:A/(1+A),3:1,4:I[4],5:I[5],6:I[6],R:0};           // porta-planetas ÷ coroa de saída
const EL={N:[],1:['C1'],2:['C1','B1'],3:['C1','C3'],4:['C1','C2'],5:['C2','C3'],6:['C2','B1'],R:['C3','B2']};
const speeds=(wt,wR,wc)=>({tur:wt,pt1:wt/k,ss:wc+B*(wR-wc),sl:wc-A*(wR-wc),car:wc,ring:wR});
const NAME={eng:'Motor e bomba',tur:'Turbina',pt1:'Porta-planetas 1',ss:'Sol pequeno',sl:'Sol grande',car:'Porta-planetas 2',ring:'Coroa (saída)'};
const INFO={
conv:['Conversor de torque','A bomba, presa ao motor, lança óleo contra a turbina, presa ao câmbio. Não há ligação rígida: por isso o carro para com o motor ligado. O estator redireciona o óleo e multiplica o torque na arrancada. Em velocidade, a embreagem de bloqueio une motor e turbina e acaba com o escorregamento.'],
pump:['Bomba de óleo','Gira junto com o motor e gera toda a pressão hidráulica. Sem motor ligado não há pressão, e nenhuma embreagem acopla: por isso um automático não pega no tranco.'],
p1:['Planetário simples','A coroa recebe a rotação da turbina e o sol é fixo na carcaça. O porta-planetas sai sempre 1,556 vez mais lento. O câmbio passa a ter duas velocidades de entrada: a da turbina e a reduzida.'],
C1:['Embreagem C1','Liga o porta-planetas 1 (rotação reduzida) ao sol pequeno. É a embreagem das marchas baixas: 1ª, 2ª, 3ª e 4ª.'],
C2:['Embreagem C2','Liga a turbina, sem redução, direto ao porta-planetas 2. É a embreagem das marchas altas: 4ª, 5ª e 6ª.'],
C3:['Embreagem C3','Liga o porta-planetas 1 (rotação reduzida) ao sol grande. Trabalha na 3ª, na 5ª e na ré.'],
B1:['Freio B1','Prende o sol grande na carcaça. Trabalha na 2ª e na 6ª. É igual a uma embreagem de discos, mas um dos lados não gira.'],
B2:['Freio B2','Prende o porta-planetas 2 na carcaça. Trabalha na ré e, na 1ª, apenas quando se quer freio-motor.'],
F1:['Roda livre F1','Catraca mecânica, sem óleo: impede o porta-planetas 2 de girar para trás e o deixa livre para a frente. Segura a 1ª sozinha e solta sozinha na passagem para a 2ª. Em desaceleração na 1ª em D, ela libera e não há freio-motor.'],
rav:['Conjunto Ravigneaux','Dois sóis, satélites curtos e longos, um porta-planetas e uma só coroa, que é a saída. Escolhendo quais duas peças são movidas ou presas, obtêm-se as seis marchas e a ré.'],
vb:['Corpo de válvulas','O cérebro hidráulico. Solenoides comandados pela central dosam o óleo de cada embreagem e freio. No desenho, a linha de cada elemento fica vermelha quando recebe pressão. Posição e caminho das linhas são ilustrativos: no câmbio real, o óleo de C1, C2 e C3 passa por dentro de eixos e tambores.'],
cs:['Eixo intermediário','Leva a rotação da coroa para o diferencial, paralelo ao câmbio, porque motor e câmbio são transversais.'],
dif:['Diferencial','Última redução, de 3,683. Divide o torque entre as duas semiárvores e permite que as rodas girem em velocidades diferentes nas curvas.']};
const GX={
N:['Neutro','Nenhum elemento está acoplado. A turbina e o planetário simples giram, mas a rotação não chega à coroa de saída. Em P, além disso, uma trava mecânica prende a saída.'],
1:['1ª marcha: 4,044','C1 move o sol pequeno com rotação reduzida. O porta-planetas 2 tenta girar para trás e a roda livre F1 o segura. Com os eixos dos satélites parados, vale a divisão dos dentes: 1,556 × 78 ÷ 30 = 4,044.'],
2:['2ª marcha: 2,371','C1 continua movendo o sol pequeno. B1 prende o sol grande e obriga os satélites a rolar sobre ele. O porta-planetas 2 passa a andar para a frente e soma rotação à coroa: 2,371.'],
3:['3ª marcha: 1,556','C1 e C3 movem os dois sóis à mesma rotação. Os satélites travam e o Ravigneaux gira em bloco. Só sobra a redução do planetário simples: 1 + 50 ÷ 90 = 1,556.'],
4:['4ª marcha: 1,159','C1 mantém o sol pequeno na rotação reduzida e C2 leva o porta-planetas 2 direto à rotação da turbina. A coroa fica entre as duas velocidades, um pouco abaixo da turbina: 1,159.'],
5:['5ª marcha: 0,852','C2 move o porta-planetas 2 na rotação da turbina e C3 move o sol grande mais devagar. Como o sol grande atrasa, a coroa adianta: gira mais rápido que o motor. É sobremarcha.'],
6:['6ª marcha: 0,672','C2 move o porta-planetas 2 e B1 prende o sol grande. Os satélites rolam sobre o sol parado e aceleram a coroa: 78 ÷ (78 + 38) = 0,672. O planetário simples gira sem carga.'],
R:['Ré: 3,193','C3 move o sol grande e B2 prende o porta-planetas 2. Entre o sol grande e a coroa há um só satélite, o longo, e o sentido inverte. Na 1ª são dois satélites, por isso não inverte: 1,556 × 78 ÷ 38 = 3,193.']};
const ORD=['R','N',1,2,3,4,5,6];
/* ---------- Troca: funções puras da posição p (0..1) ---------- */
const seg=(p,pts)=>{for(let i=1;i<pts.length;i++)if(p<=pts[i][0]){const[a,x]=pts[i-1],[b,y]=pts[i];return mix(x,y,(p-a)/(b-a))}return pts[pts.length-1][1]};
const kindOf=(a,b)=>a==='N'?'in':b==='N'?'out':b>a?'up':'down';
const CUR={
 up:{on:[[0,0],[.2,.15],[.45,.55],[.85,.7],[1,1]],off:[[0,1],[.2,.6],[.45,0],[1,0]],s:[.45,.85]},
 down:{on:[[0,0],[.2,.12],[.65,.15],[.85,.7],[1,1]],off:[[0,1],[.2,.4],[.65,.25],[.8,0],[1,0]],s:[.2,.7]},
 in:{on:[[0,0],[.3,.15],[.85,.6],[1,1]],off:[[0,0],[1,0]],s:[.3,.85]},
 out:{on:[[0,0],[1,0]],off:[[0,1],[.5,0],[1,0]],s:[.35,1]}};
const at=(kd,p)=>{const c=CUR[kd];return{on:seg(p,c.on),off:seg(p,c.off),s:sm((p-c.s[0])/(c.s[1]-c.s[0]))}};
const nm=g=>g==='N'?'N':g==='R'?'Ré':g+'ª',lst=a=>a.join(' e ');
const parts=(a,b)=>({off:EL[a].filter(e=>!EL[b].includes(e)),on:EL[b].filter(e=>!EL[a].includes(e)),keep:EL[a].filter(e=>EL[b].includes(e))});
const phase=(a,b,p)=>{const kd=kindOf(a,b),q=parts(a,b),on=lst(q.on),off=lst(q.off),kp=lst(q.keep);
 if(kd==='in'){if(p<.3)return['Enchimento',`O óleo enche ${on}. Os discos encostam, mas ainda patinam. O carro está parado.`];if(p<.85)return['Acoplamento',`${on} aperta e freia a turbina até parar, porque ela agora está ligada às rodas. Quem absorve a diferença para o motor é o conversor. É o leve tranco ao engatar.`];return['Pronto','Pressão total. Soltando o freio, o óleo do conversor já empurra o carro.']}
 if(kd==='out'){if(p<.5)return['Esvaziamento',`O óleo sai de ${off}, as molas afastam os discos e a ligação com as rodas se desfaz.`];return['Desacoplado','A turbina volta a acompanhar o motor e nenhum torque chega às rodas.']}
 const o=a==1?'F1':off;
 if(kd==='up'){if(p<.2)return['1. Enchimento',`${on} recebe óleo e os discos encostam sem transmitir quase nada. ${kp} continua acoplado durante toda a troca.`];
  if(p<.45)return['2. Transferência de torque',a==1?`${on} começa a segurar carga. F1 vai ficando aliviada: não precisa de comando para soltar.`:`${on} assume a carga enquanto ${o} perde pressão. As rotações ainda não mudaram: só muda quem carrega o torque.`];
  if(p<.85)return['3. Mudança de rotação',`${on} patina e puxa a turbina para a rotação da nova marcha. O giro do motor cai; a velocidade do carro quase não muda.${a==1?' O porta-planetas 2 começa a girar e F1 solta sozinha.':''}`];
  return['4. Travamento',`Acabou o escorregamento em ${on} e a pressão sobe ao máximo. As rodas nunca ficaram sem tração.`]}
 const n=b==1?'F1':on;
 if(p<.2)return['1. Alívio',`${off} perde pressão e começa a patinar. ${kp} continua acoplado.`];
 if(p<.65)return['2. Subida de rotação',`Com ${off} patinando de forma controlada, motor e turbina ficam livres para subir até a rotação da marcha mais baixa.`];
 if(p<.85)return['3. Captura',b==1?'O porta-planetas 2 para e tenta voltar: a roda livre F1 o trava no instante exato, sem comando hidráulico.':`As rotações se igualaram e ${n} fecha quase sem patinar, enquanto ${off} termina de abrir.`];
 return['4. Travamento',`${n} segura toda a carga. Mais torque nas rodas, com o motor em giro mais alto.`]};
/* ---------- Estado ---------- */
const S={mode:'S',gear:1,park:false,sel:'D',we:2000,wt:1800,wR:1800/I[1],wc:0,L:0,P:{C1:1,C2:0,C3:0,B1:0,B2:0,F1:1},sh:null,q:[],last:[1,2],wait:0,th:0,br:0,prog:'Normal',cool:0,free:false,msgT:0,t:0};
window.sim={S,I,FD,speeds};
const say=m=>{$('msg').textContent=m;S.msgT=4};
const start=(b,play=true)=>{const a=S.gear;if(a===b)return;S.last=[a,b];S.sh={a,b,kd:kindOf(a,b),p:0,play,wtN:S.wt,cN:a==='N'?0:CC[a]};plot();sync()};
const done=()=>{S.gear=S.sh.b;S.sh=null;S.wait=.7;S.cool=.7;sync()};
const press=()=>{const P=S.P;for(const e in P)P[e]=0;
 if(S.sh){const{a,b,kd,p}=S.sh,c=at(kd,p),q=parts(a,b);q.keep.forEach(e=>P[e]=1);q.on.forEach(e=>P[e]=c.on);q.off.forEach(e=>P[e]=c.off);
  if(a==1)P.F1=kd==='out'?c.off:clamp(1-c.s*25);if(b==1)P.F1=clamp((c.s-.96)*25);return c}
 EL[S.gear].forEach(e=>P[e]=1);if(S.gear==1){if(S.mode==='D'&&S.sel==='M')P.B2=1;P.F1=S.free?0:1}};
const kin=()=>{const c=press();if(S.sh){const{a,b}=S.sh,ta=a==='N'?S.sh.wtN:I[a]*S.wR,tb=b==='N'?S.we*.97:I[b]*S.wR,ca=a==='N'?0:CC[a],cb=b==='N'?ca:CC[b];S.wt=mix(ta,tb,c.s);S.wc=mix(ca,cb,c.s)*S.wR;return c}
 if(S.gear!=='N'&&!S.free){S.wt=I[S.gear]*S.wR;S.wc=CC[S.gear]*S.wR}else if(S.free)S.wc=(B*S.wR-S.wt/k)/(B-1)};
/* rota no modo Estudar: cada passo mantém um elemento em comum */
const route=(a,b)=>{const Q=[[a]],seen=new Set([a]);while(Q.length){const r=Q.shift(),x=r[r.length-1];if(x===b)return r.slice(1);for(const y of[1,2,3,4,5,6].sort((m,n)=>Math.abs(m-b)-Math.abs(n-b)))if(!seen.has(y)&&EL[x].some(e=>EL[y].includes(e))){seen.add(y);Q.push([...r,y])}}};
const goto=g=>{const c=S.sh?S.sh.b:S.gear;if(S.sh)S.sh.play=true;S.park=g==='P';const t=g==='P'?'N':g;if(t===c){S.q=[];sync();return}
 if(t==='N')S.q=['N'];else if(t==='R')S.q=c==='N'?['R']:['N','R'];else if(c==='N')S.q=t===1?[1]:[1,...route(1,t)];else if(c==='R')S.q=['N',1,...(t===1?[]:route(1,t))];else S.q=route(c,t);sync()};
function study(dt){const R0=+$('rpm').value;
 if(S.sh){if(S.sh.play){S.sh.p=Math.min(1,S.sh.p+dt/$('dur').value);if(S.sh.p>=1)done()}}
 else{S.wait-=dt;if(S.gear==='N'){S.wR*=1-ease(dt,.8);if(Math.abs(S.wR)<3)S.wR=0;S.wt+=(S.we*.97-S.wt)*ease(dt,.3)}
  else S.wR+=((R0*mix(.9,1,S.L))/I[S.gear]-S.wR)*ease(dt,.7);
  if(S.q.length&&S.wait<=0&&(S.gear!=='N'||S.wR===0))start(S.q.shift())}
 S.L+=((!S.sh&&S.gear>=3?1:0)-S.L)*ease(dt,.4);kin();
 const w=S.gear==='N'&&!S.sh?R0:Math.max(S.wt/mix(.9,1,S.L),Math.min(R0,1000));S.we+=(w-S.we)*ease(dt,S.L>.98?.02:.15)}
/* ---------- Dirigir ---------- */
const TQ=[[0,90],[750,110],[1500,130],[2500,142],[3500,150],[4750,158],[5750,144],[6300,120],[7000,60]],MR=.318,KM=2*Math.PI*MR*60/1000,W=Math.PI/30;
const PF={Eco:.88,Normal:1,Sport:1.15},kmh=()=>Math.abs(S.wR/FD*KM);
function drive(dt){const n=Math.max(1,Math.ceil(dt/.002)),h=dt/n;for(let j=0;j<n;j++)step(h)}
function step(h){S.cool-=h;const f=S.th,pf=PF[S.prog];
 if(S.sh){S.sh.p+=h/.55;if(S.sh.p>=1){S.sh.p=1;done()}}
 else{const g=S.gear,want=S.sel==='P'||S.sel==='N'?'N':S.sel==='R'?'R':'F';
  if(want==='F'){if(g==='R')start('N');else if(g==='N'){let x=1;while(x<6&&I[x]*S.wR>3000)x++;start(x)}
   else{const r=I[g]*S.wR;if(S.sel==='D'){if(S.cool<0){if(g<6&&r>Math.min(5900,(1700+4000*f)*pf))start(g+1);else if(g>1&&r<(950+2000*f**1.3)*pf)start(g-1)}}
    else if(S.cool<0){if(g<6&&r>6150)start(g+1);else if(g>1&&r<850)start(g-1)}}}
  else if(g!==want)start(g!=='N'&&want==='R'?'N':want)}
 const g=S.gear,sr=S.wt/Math.max(S.we,300),lk=!S.sh&&g>=3&&S.wt>1350&&f<.92;S.L+=((lk?1:0)-S.L)*ease(h,.15);
 const kr=S.we/1000,ce=22*kr*kr*(sr<=1?clamp((1-sr)/.25):-clamp((sr-1)/.25)),tr=sr<.86?1+.95*(1-sr/.86):1,tl=S.L*clamp(30*(S.we-S.wt)*W,-220,220);
 let te=f*(S.we>6300?0:seg(S.we,TQ))-(1-f)*(15+.005*S.we);if(S.we<800)te+=(800-S.we);
 S.we=Math.max(300,S.we+(te-ce-tl)/.15*h/W);
 let tt=ce*(ce>0?tr:1)+tl,ratio=0;
 if(S.sh){const c=at(S.sh.kd,S.sh.p),ia=S.sh.a==='N'?0:I[S.sh.a],ib=S.sh.b==='N'?0:I[S.sh.b];ratio=mix(ia,ib,c.s)*(S.sh.kd==='down'?.75:.9)}
 else if(g!=='N')ratio=I[g];
 // roda livre: na 1ª em D, sem torque negativo
 const ow=g==1&&!S.sh&&S.sel==='D';S.free=ow&&S.wR>0&&S.we<I[1]*S.wR-1;
 if(S.free){S.wt+=(Math.min(S.we,I[1]*S.wR)-S.wt)*ease(h,.1);ratio=0}
 if(g==='N'&&!S.sh)S.wt+=(S.we*.97-S.wt)*ease(h,.2);
 const v=S.wR/FD*W*MR,F=tt*ratio*FD*.84/MR,res=.5*1.2*.75*v*v+(Math.abs(v)>.01?145:0)+S.br*9000;
 let nv=v+(F-Math.sign(v)*res)/1480*h;
 if((v!==0&&nv*v<0||v===0)&&Math.abs(F)<S.br*9000+145)nv=0;if(S.sel==='P')nv=0;
 S.wR=nv/MR/W*FD;kin()}
/* ---------- Cena ---------- */
const view=$('view'),lin=c=>new THREE.Color(c).convertSRGBToLinear();
let rn;try{rn=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){view.insertAdjacentHTML('beforeend','<p style="position:absolute;top:45%;left:20px">Este navegador não abriu o WebGL, necessário para o 3D.</p>');throw e}
rn.setPixelRatio(Math.min(devicePixelRatio,2));rn.localClippingEnabled=true;rn.outputEncoding=THREE.sRGBEncoding;rn.toneMapping=THREE.ACESFilmicToneMapping;rn.toneMappingExposure=1.05;
rn.shadowMap.enabled=true;rn.shadowMap.type=THREE.PCFSoftShadowMap;rn.shadowMap.autoUpdate=false;view.prepend(rn.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.5,200),ctl=new THREE.OrbitControls(cam,rn.domElement);ctl.enableDamping=true;ctl.minDistance=5;ctl.maxDistance=110;ctl.maxPolarAngle=1.75;
/* estúdio: painéis de luz que só existem nos reflexos */
{const e=new THREE.Scene(),add=(c,i,w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);e.add(m)};
 add('#8d949c',.32,40,40,40,0,0,0);add('#fff',7,16,.2,7,0,15,3);add('#fff',5,.2,12,5,-17,5,8);add('#fff',3.5,.2,12,3,17,3,5);add('#fff',2.6,14,3,.2,2,4,18);add('#15181c',1,38,.2,38,0,-17,0);
 const pm=new THREE.PMREMGenerator(rn);sc.environment=pm.fromScene(e,.02).texture}
const key=new THREE.DirectionalLight('#fff',1.5);key.position.set(7,20,11);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-17,right:17,top:14,bottom:-14,near:1,far:50});key.shadow.bias=-.0006;key.shadow.normalBias=.04;key.shadow.radius=5;sc.add(key);
const root=new THREE.Group();root.rotation.y=Math.PI/2;sc.add(root);
const FLOOR=-7.72;{const f=new THREE.Mesh(new THREE.PlaneGeometry(90,60),new THREE.ShadowMaterial({opacity:.2}));f.rotation.x=-Math.PI/2;f.position.y=FLOOR;f.receiveShadow=true;sc.add(f);
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(20,28,40,.42)');g.addColorStop(.5,'rgba(20,28,40,.16)');g.addColorStop(1,'rgba(20,28,40,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
 const b=new THREE.Mesh(new THREE.PlaneGeometry(30,15),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}));b.rotation.x=-Math.PI/2;b.position.set(-1,FLOOR+.01,.6);sc.add(b)}
/* materiais: 0 aço inteiro, 1 tambor escuro, 2 aço cortável */
const planes=[new THREE.Plane(new THREE.Vector3(0,-1,0),0),new THREE.Plane(new THREE.Vector3(0,0,-1),0)];
const cap=m=>{m.side=2;m.clipIntersection=true;m.clippingPlanes=planes;m.shadowSide=2;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(!gl_FrontFacing)gl_FragColor=vec4(pow(diffuse*.5+emissive*.4+.035,vec3(.4545)),opacity);')};return m};
const std=(c,me,ro)=>new THREE.MeshStandardMaterial({color:lin(c),metalness:me,roughness:ro});
const STEEL='#c3c8cd',DARK='#191c20',mem=['eng','tur','pt1','ss','sl','car','ring','fix','sta'];
const M={};for(const m of mem)M[m]=[std(STEEL,.92,.3),cap(std(DARK,.72,.36)),cap(std(STEEL,.92,.32))];
M.sta[0].color=lin('#80868d');const DK=std(DARK,.72,.36),RUB=std('#17191b',.05,.85);
const G={};for(const m of mem){G[m]=new THREE.Group();root.add(G[m])}
const picks=[];const reg=(o,id)=>{o.userData.id=id;o.castShadow=true;o.receiveShadow=true;picks.push(o);return o};
const put=(m,geo,id,cl=0,par,mat)=>{const o=reg(new THREE.Mesh(geo,mat||M[m][cl]),id);(par||G[m]).add(o);return o};
const circ=(p,r,x=0,y=0)=>(p.absarc(x,y,r,0,Math.PI*2,false),p);
const lathe=(pts,z=0)=>{const n=pts.length,p=[];for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];p.push(new THREE.Vector2(...a),new THREE.Vector2(...b))}
 const g=new THREE.LatheGeometry(p,Math.max(...pts.map(q=>q[0]))<.5?36:96);let ar=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}
 const q=g.index.array,P=g.attributes.position,A3=new THREE.Vector3(),B3=new THREE.Vector3(),C3=new THREE.Vector3();
 /* confere o sentido das faces numa parede vertical externa */
 let vol=0;for(let i=0;i<q.length;i+=3){A3.fromBufferAttribute(P,q[i]);B3.fromBufferAttribute(P,q[i+1]);C3.fromBufferAttribute(P,q[i+2]);vol+=A3.dot(B3.cross(C3))}
 if(vol<0){for(let i=0;i<q.length;i+=3){const t=q[i];q[i]=q[i+1];q[i+1]=t}g.computeVertexNormals()}
 g.rotateX(Math.PI/2);g.translate(0,0,z);return g};
const ann=(r0,r1,l,z)=>{const c=Math.min(.03,l/4,(r1-r0)/4),e=1e-4;return lathe(r0>0?[[r0+c,0],[r1-c,0],[r1,c],[r1,l-c],[r1-c,l],[r0+c,l],[r0,l-c],[r0,c]]:[[e,0],[r1-c,0],[r1,c],[r1,l-c],[r1-c,l],[e,l]],z)};
const ext=(sh,len,z,cs=40,bv=.018)=>{const g=new THREE.ExtrudeGeometry(sh,bv?{depth:len-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:1,curveSegments:cs}:{depth:len,bevelEnabled:false,curveSegments:cs});g.translate(0,0,z+bv);return g};
const teeth=(p,n,m,inn)=>{const r=n*m/2,a=2*Math.PI/n,ro=inn?r+m*1.1:r-m*1.1,ti=inn?r-m*.85:r+m*.85;for(let i=0;i<n;i++)for(const[d,q]of[[-.37,ro],[-.24,r],[-.12,ti],[.12,ti],[.24,r],[.37,ro]]){const t=(i+d)*a,x=q*Math.cos(t),y=q*Math.sin(t);i||d>-.3?p.lineTo(x,y):p.moveTo(x,y)}p.closePath();return p};
const gear=(n,m,len,z,h,hl)=>{const s=teeth(new THREE.Shape(),n,m);if(h)s.holes.push(circ(new THREE.Path(),h));if(hl)for(let i=0;i<hl[0];i++){const t=2*Math.PI*i/hl[0];s.holes.push(circ(new THREE.Path(),hl[2],hl[1]*Math.cos(t),hl[1]*Math.sin(t)))}return ext(s,len,z,24,.014)};
const ringG=(n,m,R,len,z)=>{const s=circ(new THREE.Shape(),R);s.holes.push(teeth(new THREE.Path(),n,m,true));return ext(s,len,z,90,0)};
const T=Math.PI*2,u=.05,RED=lin('#e0102a'),mark=new THREE.MeshBasicMaterial({color:lin('#e0102a'),toneMapped:false});
const dot=(m,r,z,s=.09)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(s*2.8,s,.03),mark);o.position.set(r,0,z);G[m].add(o)};
const hexG=new THREE.CylinderGeometry(.085,.085,.1,6);hexG.rotateX(Math.PI/2);const bolts=(par,r,z,n,mt,s=1)=>{for(let i=0;i<n;i++){const o=new THREE.Mesh(hexG,mt);o.scale.set(s,s,s);o.position.set(r*Math.cos(T*i/n),r*Math.sin(T*i/n),z);par.add(o)}};
const mE=(Na,ta,Nb,f)=>f+Math.PI+(Na*(f-ta)-Math.PI)/Nb, mI=(Np,tp,Nr,f)=>f-(Np*(f-tp)+Math.PI)/Nr;
const balls=(par,r,z,n)=>{const g=new THREE.SphereGeometry(.09,14,10);for(let i=0;i<n;i++){const o=new THREE.Mesh(g,M.fix[0]);o.position.set(r*Math.cos(T*i/n),r*Math.sin(T*i/n),z);par.add(o)}};
/* conversor */
put('eng',gear(118,.0425,.12,-11.35,.3,[8,1.55,.32]),'conv',2);put('eng',ann(0,.42,1.1,-12.45),'conv');bolts(G.eng,.72,-11.4,6,DK);
put('eng',ann(.3,2.5,.08,-11.16),'conv',1);put('eng',ann(2.42,2.5,2.2,-11.1),'conv',1);
const half=(r,s)=>{const p=[];for(let i=0;i<=22;i++){const t=Math.PI*i/22;p.push([1.5+r*Math.cos(t),s*r*Math.sin(t)])}for(let i=22;i>=0;i--){const t=Math.PI*i/22;p.push([1.5+(r-.05)*Math.cos(t),s*(r-.05)*Math.sin(t)])}return lathe(p,-9)};
put('eng',half(.9,1),'conv',1);put('tur',half(.82,-1),'conv',2);put('eng',ann(2.36,2.46,.25,-9.05),'conv',1);
const bl=s=>{const h=new THREE.Shape();const q=(r,t)=>[s*Math.max(r*Math.cos(t),t<0?.24:.04),r*Math.sin(t)];for(let i=0;i<=16;i++)h.lineTo(...q(.76,Math.PI/2-Math.PI*i/16));for(let i=0;i<=16;i++)h.lineTo(...q(.3,-Math.PI/2+Math.PI*i/16));return ext(h,.035,0,12,0)};
const vane=(m,g,n)=>{for(let i=0;i<n;i++){const t=T*i/n;put(m,g,'conv',2).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(Math.cos(t),Math.sin(t),0),new THREE.Vector3(-Math.sin(t),Math.cos(t),0)).setPosition(1.5*Math.cos(t),1.5*Math.sin(t),-9))}};
vane('eng',bl(1),24);vane('tur',bl(-1),25);
put('tur',ann(.2,.74,.12,-9.8),'conv');const lock=put('tur',ann(.3,2.25,.09,0),'conv',2);
{class H extends THREE.Curve{getPoint(t,o=new THREE.Vector3()){const a=T*7*t;return o.set(.17*Math.cos(a),(t-.5)*.95,.17*Math.sin(a))}}const g=new THREE.TubeGeometry(new H(),90,.035,6);
 for(let i=0;i<6;i++){const h=new THREE.Group(),o=reg(new THREE.Mesh(g,M.fix[0]),'conv');o.position.set(1.5,0,-10.28);h.rotation.z=T*(i+.5)/6;h.add(o);G.tur.add(h)}}
put('sta',ann(.48,.72,.34,-9.17),'conv');for(let i=0;i<13;i++){const o=reg(new THREE.Mesh(new THREE.BoxGeometry(.5,.05,.42),M.sta[0]),'conv'),h=new THREE.Group();o.position.x=.95;o.rotation.x=.6;h.position.z=-9;h.rotation.z=T*i/13;h.add(o);G.sta.add(h)}
put('eng',ann(.6,.72,1.2,-8.35),'pump');put('eng',gear(22,.09,.3,-7.6,.7),'pump',0,0,DK);put('fix',ann(1.12,2.9,.4,-7.65),'pump',1);bolts(G.fix,2.6,-7.7,10,M.fix[0]);
put('fix',ann(.29,.42,3.6,-9.2),'p1');put('fix',ann(.4,1.13,.12,-7.25),'pump',1);put('tur',ann(0,.21,17.7,-10.6),'conv');
/* planetário simples */
put('fix',gear(Z.s1,u,1,-5.6,.4,[8,.78,.14]),'p1');
const pf=[],rav=[];const spin=(m,geo,id,r,f,off,arr,src)=>{const o=put(m,geo,id);o.position.set(r*Math.cos(f),r*Math.sin(f),0);arr.push([o,off,src]);const d=new THREE.Mesh(new THREE.BoxGeometry(.17,.07,.02),mark);d.position.set(.28,0,src==='s'?3.11:src==='l'?1.19:-4.59);o.add(d)};
for(let i=0;i<5;i++){const f=T*i/5,r=(Z.s1+Z.p1)/2*u;spin('pt1',gear(Z.p1,u,1,-5.6,.14),'p1',r,f,mE(Z.s1,0,Z.p1,f),pf,'f');put('pt1',ann(0,.12,1.5,-5.95),'p1',0,0,DK).position.set(r*Math.cos(f),r*Math.sin(f),0)}
put('tur',ringG(Z.r1,u,2.42,1,-5.6),'p1',2).rotation.z=mI(Z.p1,mE(Z.s1,0,Z.p1,0),Z.r1,0);
put('tur',ann(2.3,2.42,.3,-4.6),'p1',2);put('tur',ann(.2,2.42,.12,-4.32),'p1',2);
put('pt1',ann(.5,2.6,.12,-6),'p1',1);put('pt1',ann(2.52,2.62,5,-6),'C1',1);put('pt1',ann(2.62,2.7,.12,-5.95),'C1',1);put('pt1',ann(2.62,2.7,.12,-1.15),'C1',1);
/* discos */
const packs=[],SC0=lin('#b9bec3'),FC0=lin('#5d4a3b');
const pack=(id,z0,len,mo,mi,Ro)=>{const n=5,o=[],mk=(r0,r1,out)=>{const s=out?teeth(new THREE.Shape(),24,Ro/12.88):circ(new THREE.Shape(),r1);s.holes.push(out?circ(new THREE.Path(),r0):teeth(new THREE.Path(),24,2*r0/23,true));return ext(s,.055,0,60,0)},go=mk(1.72,Ro,1),gi=mk(1.58,2.36,0),st=cap(std('#b9bec3',.9,.3)),fr=cap(std('#5d4a3b',.1,.85));
 for(let i=0;i<n;i++)for(const[g,m,mt,j]of[[go,mo,st,0],[gi,mi,fr,1]]){const e=reg(new THREE.Mesh(g,mt),id);G[m].add(e);o.push([e,2*i+j])}
 const ps=reg(new THREE.Mesh(ann(1.6,Ro-.12,.12,0),st),id);G[mo].add(ps);packs.push({id,z0,len,o,st,fr,ps,mo,mi})};
const hub=(m,z0,len,web,r0,id)=>{put(m,ann(1.47,1.55,len,z0),id,2);put(m,ann(r0,1.55,.1,web),id,2);dot(m,1.2,web+.115)};
pack('C1',-3.9,1,'pt1','ss',2.5);hub('ss',-3.8,1,-2.88,.3,'C1');put('ss',ann(.26,.38,6,-2.88),'C1');
pack('C3',-2.35,1,'pt1','sl',2.5);hub('sl',-2.25,1,-1.33,.42,'C3');put('sl',ann(.42,.54,2.6,-1.33),'C3');
pack('B1',-.75,.85,'fix','sl',2.85);hub('sl',-.7,.85,.08,.5,'B1');put('fix',ann(2.8,2.95,1.1,-.9),'B1',1);
/* Ravigneaux */
put('sl',gear(Z.sl,u,.8,1.2,.46),'rav');dot('sl',.72,1.19,.07);
const rl=29*u,rs=24*u,dl=Math.acos((rl*rl+rs*rs-(19*u)**2)/(2*rl*rs));let ringOff=0,ssOff=0;
for(let i=0;i<4;i++){const f=T*i/4,tl=mE(Z.sl,0,Z.pl,f),fs=f+dl,L=[rl*Math.cos(f),rl*Math.sin(f)],Q=[rs*Math.cos(fs),rs*Math.sin(fs)],ts=mE(Z.pl,tl,Z.ps,Math.atan2(Q[1]-L[1],Q[0]-L[0]));
 spin('car',gear(Z.pl,u,1.9,1.2,.14),'rav',rl,f,tl,rav,'l');spin('car',gear(Z.ps,u,.8,2.3,.12),'rav',rs,fs,ts,rav,'s');
 for(const[c,z,l]of[[L,.75,2.6],[Q,2.2,1.15]])put('car',ann(0,.115,l,z),'rav',0,0,DK).position.set(...c,0);
 if(!i){ringOff=mI(Z.pl,tl,Z.r2,f);ssOff=mE(Z.ps,ts,Z.ss,fs+Math.PI)}}
put('ss',gear(Z.ss,u,.8,2.3,.3),'rav').rotation.z=ssOff;
put('ring',ringG(Z.r2,u,2.2,1.9,1.2),'rav',2).rotation.z=ringOff;put('ring',gear(Z.ta,u,.8,1.3,2.18),'rav',2);
put('car',ann(.6,1.75,.12,.75),'rav',2);put('car',ann(.28,1.75,.14,3.25),'rav',2);put('car',ann(.26,.44,2.4,3.3),'rav');
pack('B2',3.9,.85,'fix','car',2.85);hub('car',3.85,.9,3.8,.4,'B2');put('fix',ann(2.8,2.95,1.1,3.75),'B2',1);
const rolM=std('#d5d8da',.9,.25);put('car',ann(.4,1.5,.35,5),'F1',2);put('fix',ann(1.74,2.9,.35,5),'F1',1);for(let i=0;i<16;i++)put('fix',ann(0,.11,.33,5.01),'F1',0,0,rolM).position.set(1.62*Math.cos(T*i/16),1.62*Math.sin(T*i/16),0);
pack('C2',5.65,.9,'car','tur',2.5);put('car',ann(2.52,2.62,1.2,5.5),'C2',1);put('car',ann(.4,2.62,.1,5.45),'C2',1);hub('tur',5.75,.85,6.5,0,'C2');
/* saída */
const an=-2.53,cp=[4.775*Math.cos(an),4.775*Math.sin(an)],bn=-1.22,dp=[cp[0]+3.4*Math.cos(bn),cp[1]+3.4*Math.sin(bn)];
const cs=new THREE.Group(),df=new THREE.Group();cs.position.set(...cp,0);df.position.set(...dp,0);root.add(cs,df);
put('ring',gear(Z.tb,u,.8,1.3,.2,[7,1.35,.42]),'cs',0,cs,DK).rotation.z=mE(Z.ta,0,Z.tb,an);put('ring',ann(.2,.62,1,1.2),'cs',0,cs);put('ring',ann(0,.26,4.2,.9),'cs',0,cs);put('ring',gear(Z.fp,.08,.8,3.7,.2),'cs',0,cs);balls(cs,.38,.98,9);balls(cs,.38,5,9);
put('ring',gear(Z.fd,.08,.8,3.7,.4,[8,1.8,.4]),'dif',0,df,DK).rotation.z=mE(Z.fp,0,Z.fd,bn);put('ring',ann(.2,1.15,1.5,3.35),'dif',0,df);bolts(df,.92,3.33,8,DK,1.2);bolts(df,.92,4.87,8,DK,1.2);
put('ring',ann(0,.2,20,-11.5),'dif',0,df,M.fix[0]);for(const z of[-12.2,8]){put('ring',lathe([[1.2,0],[1.62,0],[1.75,.13],[1.75,.62],[1.62,.75],[1.2,.75]],z),'dif',0,df,RUB);put('ring',ann(1.08,1.22,.7,z+.02),'dif',0,df,M.fix[0]);put('ring',ann(.15,.42,.8,z),'dif',0,df,M.fix[0]);bolts(df,.28,z+.82,5,DK,.8);for(let i=0;i<10;i++){const h=new THREE.Group(),o=reg(new THREE.Mesh(new THREE.BoxGeometry(.8,.1,.42),M.fix[0]),'dif');o.position.set(.75,0,z+.45);h.rotation.z=T*i/10;h.add(o);df.add(h)}}
dot('pt1',2.1,-6.02);dot('car',2.1,5.44);
/* corpo de válvulas, linhas de óleo e apoios */
const box=(w,h,d,x,y,z,id,mt=DK)=>{const o=reg(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt),id);o.position.set(x,y,z);root.add(o);return o};
box(2.6,.62,15,.3,-4.35,-.2,'vb');box(2.8,.08,15.2,.3,-4.02,-.2,'vb',std('#5d646b',.85,.35));box(1.8,1.7,.4,0,-3.3,-7.45,'vb');box(.9,3.2,.3,0,-2.5,7.1,'vb');put('fix',ann(.24,.75,.3,6.95),'vb',0,0,DK);balls(G.fix,.42,6.93,8);
for(let i=0;i<9;i++){const o=new THREE.Mesh(hexG,M.fix[0]);o.rotation.x=Math.PI/2;o.scale.setScalar(1.2);o.position.set(-.9,-3.96,-7.2+i*1.75);root.add(o)}
const pipes={};for(const[id,z]of[['C1',-3.4],['C3',-1.8],['B1',-.35],['B2',4.3],['C2',6.05]]){const m=std('#8b9299',.8,.35);pipes[id]=m;const g=new THREE.CylinderGeometry(.09,.09,1.35,14),o=reg(new THREE.Mesh(g,m),'vb');o.position.set(-.35,-3.35,z);root.add(o);const s=new THREE.CylinderGeometry(.24,.24,.75,24);s.rotateZ(Math.PI/2);const v=reg(new THREE.Mesh(s,m),'vb');v.position.set(-1.35,-4.35,z);root.add(v)}
const casM=new THREE.MeshStandardMaterial({color:lin('#9aa3ab'),transparent:true,opacity:.2,roughness:.1,metalness:.3,side:2,depthWrite:false}),cas=new THREE.Mesh(new THREE.LatheGeometry([[2.7,-11.9],[3.15,-11],[3.15,-7],[3.1,7],[1.2,7.4],[0,7.4]].map(p=>new THREE.Vector2(...p)),64),casM);cas.geometry.rotateX(Math.PI/2);cas.visible=false;root.add(cas);
/* setas de rotação */
const AR=[];const arrow=(key,r,z,w,a0,par)=>{const N=40,L=1.9,P=[],ix=[];for(let i=0;i<=N;i++){const t=i/N,hd=.8,h=t<hd?w*.5*(.15+.85*t/hd):w*1.25*(1-t)/(1-hd),a=a0+L*t;for(const s of[-1,1])P.push(r*Math.cos(a),r*Math.sin(a),z+s*h);if(i<N){const b=2*i;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:RED,transparent:true,opacity:.6,side:2,depthWrite:false,toneMapped:false}));const h=new THREE.Group();h.add(o);(par||root).add(h);AR.push([key,h,o,a0+L/2,L])};
arrow('eng',2.85,-10.6,.5,2.2);arrow('pt1',2.98,-4.9,.5,2.2);arrow('ring',2.72,2.6,.5,2.2);arrow('car',2.95,6.1,.45,2.2);const da=new THREE.Group();da.position.set(...dp,0);root.add(da);arrow('dif',2.05,-11.8,.5,2.2,da);
/* óleo */
const NP=260,oil=[...Array(NP)].map((_,i)=>[i*2.39996,i*1.7,.42+.24*((i*.618)%1)]),og=new THREE.BufferGeometry();og.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NP*3),3));const oilP=Object.assign(new THREE.Points(og,new THREE.PointsMaterial({color:RED,size:.095,toneMapped:false})),{frustumCulled:false});root.add(oilP);
/* etiquetas */
const LB=[['conv','Conversor','acopla por óleo',-9.9,2.5,3.5],['pump','Bomba','gera a pressão',-7.45,2.9,4.6],['p1','Planetário','reduz 1,556 vez',-5.2,2.62,5.4],['C1','C1','1ª a 4ª',-3.4,2.62,3.5],['C3','C3','3ª, 5ª, ré',-1.85,2.62,4.5],['B1','B1','2ª, 6ª',-.3,2.95,3.5],['rav','Ravigneaux','combina rotações',2,2.4,5.2],['B2','B2','ré',4.2,2.95,3.6],['F1','F1','1ª',5.17,2.9,4.6],['C2','C2','4ª a 6ª',6.1,2.62,3.6],['vb','Válvulas','dirigem o óleo',-6],['cs','Eixo intermediário','',1.7],['dif','Diferencial','reduz 3,683 vezes',4.1]].map(([id,t,c,z,r,y])=>{const e=document.createElement('button');e.innerHTML='<b></b><small></small>';e.children[0].textContent=t;e.children[1].textContent=c;e.onclick=()=>info(id);$('lab').append(e);
 const a=new THREE.Vector3(0,r||0,z),p=new THREE.Vector3(0,y||0,z);if(id==='cs'){a.set(cp[0]-1,cp[1]-2,z);p.set(cp[0]-1.5,cp[1]-4.6,z-2.4)}if(id==='dif'){a.set(dp[0],dp[1]-1,z+.8);p.set(dp[0],dp[1]-1.5,z+1.9)}if(id==='vb'){a.set(-1,-4.4,z);p.set(-1,-5.5,z+.2)}const l=document.createElementNS('http://www.w3.org/2000/svg','path');$('leads').append(l);return{id,e,p,a,l}});
const info=id=>{const d=INFO[id];if(!d)return;$('info').hidden=false;$('info').querySelector('h3').textContent=d[0];$('info').querySelector('p').textContent=d[1]};$('ix').onclick=()=>$('info').hidden=true;
const ray=new THREE.Raycaster();let dn=null;rn.domElement.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
rn.domElement.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>5)return;const b=rn.domElement.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);
 const h=ray.intersectObjects(picks).find(h=>{const m=h.object.material;return !(m.transparent&&m.opacity<.5)&&!(m.clipIntersection&&m.clippingPlanes.length&&h.point.y>0&&h.point.z>0)});if(h)info(h.object.userData.id);else $('info').hidden=true});
const wide=()=>innerWidth>=1080&&innerHeight>=640;
const CAMS=[['Geral',-1.6,-1.7,24.5,[.34,.3,1]],['Conversor',-9.3,0,7.5,[.5,.4,1]],['Planetário',-5.2,0,6.4,[.8,.45,1]],['C1 e C3',-2.5,0,6.6,[.35,.4,1]],['Ravigneaux',2,0,6,[.75,.5,1]],['B2, F1, C2',5,0,6.6,[.35,.4,1]],['Frente',-3,-2,15,[-1,.22,.35]],['Saída',2.6,-4,10,[.45,.25,1]]];let ci=0;
const setCam=i=>{ci=i;const[n,x,y,w0,s]=CAMS[i],w=i?w0*1.22:w0,tn=Math.tan(14*Math.PI/180),fw=wide()?1-540/innerWidth:1,hh=i?w0*1.1:wide()?16:13.2,d=Math.max(w/2/(tn*cam.aspect*fw),hh/2/tn);ctl.target.set(x,i||wide()?y:-1.1,i===7?2:0);cam.position.copy(ctl.target).add(new THREE.Vector3(...s).normalize().multiplyScalar(d));[...$('cams').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))};
CAMS.forEach(([n],i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>setCam(i);$('cams').append(b)});
/* ---------- Painel ---------- */
const chips=(id,a,cb)=>{$(id).innerHTML=a.map(g=>`<button data-g="${g}">${g}</button>`).join('');$(id).onclick=e=>{const g=e.target.closest('button');if(g)cb(g.dataset.g,g)}};
const press2=(id,v)=>document.querySelectorAll(`#${id} button`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===String(v)));
chips('gears',['P','R','N',1,2,3,4,5,6],g=>{if(S.mode==='D')return say('No modo Dirigir, use o seletor P R N D M.');resume();goto(+g||g)});
chips('modes',['Estudar','Dirigir'],g=>{const m=g==='Estudar'?'S':'D';if(m!==S.mode)mode(m)});
chips('sel',['P','R','N','D','M'],g=>{const sp=kmh(),back=S.wR<-1;if(sp>3&&(g==='P'||g==='R'&&!back||'DM'.includes(g)&&back))return say('Pare o carro antes: em movimento o câmbio recusa essa posição.');S.sel=g;sync()});
chips('prog',Object.keys(PF),g=>{S.prog=g;sync()});
let cut='Vidro';chips('cuts',['Vidro','Corte','Sólido'],g=>{cut=g;cutF()});
const OV={Etiquetas:1,'Óleo':1,Setas:1,Fluxo:1,'Gráficos':1,'Carcaça':0};chips('ovs',Object.keys(OV),g=>{OV[g]=!OV[g];ovs()});
const ovs=()=>{document.querySelectorAll('#ovs button').forEach(b=>b.setAttribute('aria-pressed',!!OV[b.dataset.g]));document.body.classList.toggle('nog',!OV['Gráficos']);cas.visible=!!OV['Carcaça'];oilP.visible=!!OV['Óleo'];$('legend').style.visibility=OV.Fluxo?'':'hidden'};
const cutF=()=>{press2('cuts',cut);for(const m of mem)for(const j of[1,2]){const x=M[m][j],gl=cut==='Vidro'&&j===1;x.clippingPlanes=cut==='Sólido'||gl?[]:planes;x.transparent=gl;x.opacity=gl?.2:1;x.depthWrite=!gl;x.roughness=gl?.12:j===1?.36:.32;x.needsUpdate=true}
 for(const p of packs)for(const x of[p.st,p.fr]){x.clippingPlanes=cut==='Sólido'?[]:planes;x.needsUpdate=true}
 picks.forEach(o=>{if(mem.some(m=>M[m][1]===o.material))o.castShadow=cut!=='Vidro'})};
const man=d=>{if(S.mode!=='D')return;if(S.sel!=='M')return say('Selecione M para trocar manualmente.');if(S.sh||!(S.gear>=1))return;const g=S.gear+d;if(g<1||g>6)return;const r=I[g]*S.wR;if(d<0&&r>6200)return say(`Redução recusada: o motor iria a ${nf(r)} rpm.`);if(d>0&&r<850)return say('Velocidade baixa demais para a próxima marcha.');start(g)};
const stepG=d=>{if(S.mode==='D')return man(d);const c=S.q.length?S.q[S.q.length-1]:S.sh?S.sh.b:S.gear,n=ORD[ORD.indexOf(c)+d];if(n!==undefined){resume();goto(n)}};$('up').onclick=()=>stepG(1);$('dn').onclick=()=>stepG(-1);
const thr=x=>{S.th=x;$('th').value=x*100;$('tho').textContent=nf(x*100)+'%'};$('th').oninput=e=>thr(e.target.value/100);
const bk=x=>{S.br=x;if(x)thr(0);$('brk').setAttribute('aria-pressed',!!x)};$('brk').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);bk(.6)};$('brk').onpointerup=$('brk').onpointercancel=()=>bk(0);
$('brk').onkeydown=e=>{if(e.key===' '||e.key==='Enter')bk(.6)};$('brk').onkeyup=()=>bk(0);
const keys={};addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='h'||e.key==='H')document.body.classList.toggle('bare');if(e.target.type==='range')return;if(e.key==='+'||e.key==='=')stepG(1);if(e.key==='-')stepG(-1);if(S.mode==='D'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){keys[e.key]=1;e.preventDefault();if(e.key==='ArrowDown')bk(.6)}});
addEventListener('keyup',e=>{if(keys[e.key]){delete keys[e.key];e.key==='ArrowDown'?bk(0):thr(0)}});
const mode=m=>{resume();S.mode=m;S.q=[];S.sh=null;S.free=false;S.gear=1;S.park=false;S.cool=0;S.wR=0;S.wt=0;S.we=m==='D'?800:1000;S.sel='D';bk(0);thr(m==='D'?.3:0);sync()};
let paused=false;const resume=()=>{paused=false;if(S.sh)S.sh.play=true};
$('pp').onclick=()=>{if(paused||S.sh&&!S.sh.play)resume();else paused=true;sync()};
const replay=(p,play)=>{const[a,b]=S.last;S.q=[];S.gear=a;S.park=false;S.wR=a==='N'?0:$('rpm').value*.9/I[a];S.wt=a==='N'?$('rpm').value*.97:I[a]*S.wR;S.we=+$('rpm').value;S.wait=0;S.L=0;start(b,play);S.sh.p=p};
$('rep').onclick=()=>{paused=false;replay(0,true)};
const scrub=p=>{if(S.mode==='D')return;p=clamp(p);if(!S.sh)replay(p,false);S.sh.play=false;S.sh.p=p;$('scr').value=p*1000;sync()};
$('scr').oninput=e=>scrub(e.target.value/1000);
const pl=$('plot'),px=e=>{const b=pl.getBoundingClientRect();scrub((e.clientX-b.left-8)/(b.width-16))};pl.onpointerdown=e=>{pl.setPointerCapture(e.pointerId);px(e)};pl.onpointermove=e=>{if(pl.hasPointerCapture(e.pointerId))px(e)};
$('more').onclick=()=>$('about').showModal();$('ax').onclick=()=>$('about').close();$('about').onclick=e=>{if(e.target===$('about'))$('about').close()};
const VS=[400,300,200,150,100,75,50,35,20];
const ES=['C1','C2','C3','B1','B2','F1'];
function sync(){const d=S.mode==='D';document.body.classList.toggle('drv',d);press2('modes',d?'Dirigir':'Estudar');$('pS').hidden=d;$('pD').hidden=!d;$('scr').disabled=d;$('rep').hidden=d;
 press2('gears',S.park||d&&S.sel==='P'?'P':S.q.length?S.q[S.q.length-1]:S.sh?S.sh.b:S.gear);press2('sel',S.sel);press2('prog',S.prog);$('pp').textContent=paused||S.sh&&!S.sh.play?'Continuar':'Pausar';
 const g=S.sh?S.sh.b:S.gear;$('gt').textContent=g==='N'?'Neutro':g==='R'?'Ré':g+'ª marcha';document.querySelectorAll('#tab tr').forEach(r=>r.className=r.dataset.g===String(g)?'now':'')}
$('els').innerHTML=ES.map(e=>`<li><i></i><span>${e}</span><em>${{C1:'reduzida, sol pequeno',C2:'direta, porta-planetas',C3:'reduzida, sol grande',B1:'prende sol grande',B2:'prende porta-planetas',F1:'roda livre'}[e]}</em></li>`).join('');const EB=[...$('els').children];
$('tab').innerHTML='<tr><th></th>'+ES.map(e=>`<th>${e}</th>`).join('')+'<th>Relação</th></tr>'+[1,2,3,4,5,6,'R'].map(g=>`<tr data-g="${g}"><th>${nm(g)}</th>${ES.map(e=>`<td class="${EL[g].includes(e)||g==1&&e==='F1'?'x':g==1&&e==='B2'?'e':''}"></td>`).join('')}<td>${nf(Math.abs(I[g]),3)}</td></tr>`).join('');
$('bars').innerHTML=Object.keys(NAME).map(m=>`<div class="b"><span>${NAME[m]}</span><i><u></u></i><em></em></div>`).join('');const BR=[...$('bars').children].map(r=>[r.querySelector('u'),r.querySelector('em')]);
const FL={in:'#2b7de0',red:'#f2661b',out:'#c79300',eng:'#5d646b',held:'#111315',free:'#a3a8ad'},FM={in:lin('#2f86ea'),red:lin('#f5691a'),out:lin('#dba520'),held:lin('#3a3f45'),free:lin('#878d93'),st:lin(STEEL)};
const role=m=>{const P=S.P;return m==='eng'?'eng':m==='tur'?'in':m==='pt1'?(P.C1>.5||P.C3>.5?'red':'free'):m==='ss'?(P.C1>.5?'red':'free'):m==='sl'?(P.C3>.5?'red':P.B1>.5?'held':'free'):m==='car'?(P.C2>.5?'in':P.B2>.5||P.F1>.5?'held':'free'):S.gear==='N'&&!S.sh?'free':'out'};
function plot(){const s=$('plot'),w=s.clientWidth||250,[a,b]=S.last,kd=kindOf(a,b),q=parts(a,b),X=p=>8+p*(w-16),Y=v=>104-v*78,line=f=>[...Array(61)].map((_,i)=>(i?'L':'M')+X(i/60).toFixed(1)+' '+Y(f(at(kd,i/60))).toFixed(1)).join('');
 const ra=a==='N'?1:Math.abs(I[a]),rb=b==='N'?1:Math.abs(I[b]),mx=Math.max(ra,rb),hi=.94,tA=kd==='in'?hi:kd==='out'?.45:ra/mx*hi,tB=kd==='in'?.02:kd==='out'?hi:rb/mx*hi;
 $('sht').textContent=`Troca ${nm(a)} para ${nm(b)}`;const on=lst(q.on)||'F1',off=lst(q.off)||(a==1&&b!=='N'?'F1':'');
 s.innerHTML=[0,.5,1].map(v=>`<path d="M8 ${Y(v)}H${w-8}" stroke="${v?'#e6e8ea':'#111315'}"/>`).join('')+(q.off.length?`<path d="${line(c=>c.off)}" fill="none" stroke="#7d848b" stroke-width="2"/>`:'')+`<path d="${line(c=>mix(tA,tB,c.s))}" fill="none" stroke="#2b7de0" stroke-width="2"/>`+(q.on.length?`<path d="${line(c=>c.on)}V${Y(0)}H8Z" fill="#e0102a" opacity=".09"/><path d="${line(c=>c.on)}" fill="none" stroke="#e0102a" stroke-width="2"/>`:'')+`<g id="cur"><path d="M0 18V110" stroke="#e0102a" stroke-width="1.5"/><circle cy="110" r="4" fill="#e0102a"/></g>`;
 $('key').innerHTML=(off?`<span style="--c:#7d848b">Sai ${off}</span>`:'')+(b==='N'?'':`<span style="--c:#e0102a">Entra ${on}</span>`)+'<span style="--c:#2b7de0">Giro da turbina</span>'}
/* dente de serra */
function saw(){const s=$('saw'),w=s.clientWidth||250,X=v=>26+v/180*(w-34),Y=r=>96-r/6500*84;s.innerHTML=[0,2000,4000,6000].map(r=>`<path d="M26 ${Y(r)}H${w-8}" stroke="${r?'#e6e8ea':'#111315'}"/><text x="22" y="${Y(r)+4}" text-anchor="end">${r/1000}</text>`).join('')+[60,120,180].map(v=>`<text x="${X(v)}" y="111" text-anchor="${v===180?'end':'middle'}">${v}</text>`).join('')+[1,2,3,4,5,6].map(g=>{const v=Math.min(180,6200/(I[g]*FD)*KM),r=v/KM*I[g]*FD;return`<path data-g="${g}" d="M${X(0)} ${Y(0)}L${X(v)} ${Y(r)}" fill="none" stroke="#b6bbc0" stroke-width="1.5"/>`}).join('')+'<circle id="sd" r="4.5" fill="#e0102a"/>';saw.X=X;saw.Y=Y}
/* diagrama de alavanca: as quatro velocidades do Ravigneaux ficam sempre em linha reta */
const LX={sl:-A,car:0,ring:1,ss:B},LN={sl:'Sol grande',car:'Porta-pl.',ring:'Saída',ss:'Sol peq.'};
function lever(sp){const s=$('lever'),w=s.clientWidth||230,ref=Math.max(600,Math.abs(S.wt)),X=v=>30+(v+A)/(A+B)*(w-62),Y=v=>Math.max(8,Math.min(134,88-v*46)),g=Object.keys(LX),pt=g.map(m=>[X(LX[m]),Y(sp[m]/ref),m]);
 s.innerHTML=[[1,'turbina'],[1/k,'reduzida'],[0,'parado']].map(([v,t])=>`<path d="M14 ${Y(v)}H${w-6}" stroke="${v?'#d9dcdf':'#111315'}" ${v?'stroke-dasharray="3 3"':''}/>`).join('')+pt.map(p=>`<path d="M${p[0]} 12V134" stroke="#e6e8ea"/>`).join('')+`<path d="M${pt[0][0]} ${pt[0][1]}L${pt[3][0]} ${pt[3][1]}" stroke="#111315" stroke-width="2.5"/>`+pt.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${p[2]==='ring'?FL.out:'#fff'}" stroke="${FL[role(p[2])]}" stroke-width="3"/><text x="${p[0]}" y="150" text-anchor="${p[2]==='ring'?'start':'middle'}" ${p[2]==='ring'?'dx="-6"':p[2]==='car'?'dx="-8"':''}>${LN[p[2]]}</text>`).join('')}
function ui(){const sp=speeds(S.wt,S.wR,S.wc),mx=Math.max(2000,S.we,...Object.values(sp).map(Math.abs));if(OV['Gráficos']){lever(sp);
 const v=Math.min(180,kmh()),r=Math.min(6500,Math.abs(S.wt));$('sd').setAttribute('cx',saw.X(v));$('sd').setAttribute('cy',saw.Y(r));document.querySelectorAll('#saw [data-g]').forEach(p=>{const on=!S.sh&&p.dataset.g===String(S.gear);p.setAttribute('stroke',on?'#e0102a':'#b6bbc0');p.setAttribute('stroke-width',on?2.5:1.5)})}
 sp.eng=S.we;Object.keys(NAME).forEach((m,i)=>{const v=sp[m],f=clamp(Math.abs(v)/mx)*(v<0?25:75);BR[i][0].style.cssText=`background:${FL[role(m)]};width:${f}%;left:${v<0?25-f:25}%`;BR[i][1].textContent=nf(Math.abs(v)<.5?0:v)});
 const sh=S.sh,g=S.gear;$('rn').textContent=nf(S.we);$('rb').style.width=clamp(S.we/6500)*100+'%';$('kmh').textContent=nf(kmh())+' km/h';$('mg').textContent=$('gt').textContent.replace(' marcha','');
 const i0=sh?Math.abs(S.wR)>5?Math.abs(S.wt/S.wR):null:g==='N'?null:Math.abs(I[g]);$('ra').textContent=i0&&i0<20?nf(i0,3):'–';$('st').textContent=sh?'trocando':S.park||S.mode==='D'&&S.sel==='P'?'saída travada':S.L>.9?'conversor travado':'conversor fluido';
 ES.forEach((e,i)=>{EB[i].classList.toggle('on',S.P[e]>.5);EB[i].children[0].style.setProperty('--p',S.P[e])});
 const p=sh?sh.p:0;$('cur').setAttribute('transform',`translate(${8+p*(pl.clientWidth-16)} 0)`);if(document.activeElement!==$('scr')||!sh||sh.play)$('scr').value=p*1000;
 const t=sh?phase(sh.a,sh.b,p):S.free?['Roda livre solta','O carro empurra o câmbio na 1ª em D: F1 libera, e não há freio-motor. Em M, B2 prenderia o porta-planetas 2.']:GX[g];
 if($('ph').dataset.t!==t[0]+t[1]){$('ph').dataset.t=t[0]+t[1];$('ph').children[0].textContent=t[0];$('ph').children[1].textContent=t[1]}
 $('rpmo').textContent=nf(+$('rpm').value)+' rpm';$('duro').textContent=$('dur').value+' s';$('viso').textContent='1/'+VS[$('vis').value]}
/* ---------- Laço ---------- */
const TH={eng:0,sta:0,t:0,R:0,c:0},blk=new THREE.Color('#000'),v3=new THREE.Vector3(),PC=lin('#8b9299');
function pose(dt){const sp=speeds(S.wt,S.wR,S.wc),q=dt*W/VS[$('vis').value],sr=S.wt/Math.max(1,S.we);
 TH.eng+=S.we*q;TH.sta+=(sr>.86?S.we*.9*clamp((sr-.86)/.14):0)*q;TH.t+=S.wt*q;TH.R+=S.wR*q;TH.c+=S.wc*q;const a=speeds(TH.t,TH.R,TH.c);
 G.eng.rotation.z=TH.eng;G.sta.rotation.z=TH.sta;for(const m of['tur','pt1','ss','sl','car','ring'])G[m].rotation.z=a[m];
 pf.forEach(([o,off])=>o.rotation.z=off+Z.s1/Z.p1*a.pt1);rav.forEach(([o,off,s])=>o.rotation.z=off+(s==='l'?Z.r2/Z.pl*(a.ring-a.car):-Z.ss/Z.ps*(a.ss-a.car)));
 cs.rotation.z=-a.ring*Z.ta/Z.tb;df.rotation.z=a.ring/FD;lock.position.z=mix(-10.7,-11.07,S.L);
 const all={...sp,fix:0};for(const p of packs){const v=S.P[p.id],gap=mix(p.len/10.5,.058,Math.min(1,v*3)),sl=clamp(Math.abs(all[p.mo]-all[p.mi])/600)*v;p.o.forEach(([e,i])=>e.position.z=p.z0+.16+i*gap);p.ps.position.z=p.z0+(v>0?.03:0);p.st.color.copy(SC0).lerp(RED,v*.95);p.fr.color.copy(FC0).lerp(RED,v*.9);for(const m of[p.st,p.fr])m.emissive.copy(blk).lerp(RED,v*.3+sl*.5);const pm=pipes[p.id];pm.color.copy(PC).lerp(RED,v);pm.emissive.copy(blk).lerp(RED,v*.4)}
 rolM.emissive.copy(blk).lerp(RED,S.P.F1*.9);
 for(const m of['tur','pt1','ss','sl','car','ring']){const c=OV.Fluxo?FM[role(m)]:FM.st;for(const j of[0,2])M[m][j].color.lerp(c,.14)}
 all.eng=S.we;all.dif=sp.ring/FD*2.5;for(const[m,h,o,mid]of AR){const v=all[m],on=OV.Setas&&Math.abs(v)>15&&!(m==='car'&&S.P.F1>.5);o.visible=on;if(on){o.material.opacity=.25+.45*clamp(Math.abs(v)/2500);const f=v<0?-1:1;h.scale.y=f;h.rotation.z=f<0?2*mid:0}}
 const slip=(S.we-S.wt)*q,P=og.attributes.position;oil.forEach((o,i)=>{o[1]-=slip*1.2;o[0]+=(Math.sin(o[1])>0?S.we:S.wt)*q;const r=1.5+o[2]*Math.cos(o[1]);P.setXYZ(i,r*Math.cos(o[0]),r*Math.sin(o[0]),-9+o[2]*Math.sin(o[1]))});P.needsUpdate=true}
const proj=(p,w,h)=>{v3.copy(p);root.localToWorld(v3);v3.project(cam);return[(v3.x+1)/2*w,(1-v3.y)/2*h,v3.z]};
function labels(){const w=view.clientWidth,h=view.clientHeight,W2=wide(),mL=W2&&!document.body.classList.contains('bare')?262:0,used=[],topY=W2?66:h*.17;for(const l of LB){const[x,y,z]=proj(l.p,w,h),[ax,ay]=proj(l.a,w,h),bw=l.e.offsetWidth/2+6;const ok=OV.Etiquetas&&z<1&&x-bw>mL&&x+bw<w-mL&&y>topY&&y<h-(W2?170:20)&&!used.some(q=>Math.abs(q[0]-x)<q[2]+bw&&Math.abs(q[1]-y)<34);l.e.style.visibility=ok?'':'hidden';l.l.style.visibility=ok?'':'hidden';if(!ok)continue;used.push([x,y,bw]);l.e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;l.e.classList.toggle('hot',S.P[l.id]>.5);const s=ay>y?1:-1;l.l.setAttribute('d',`M${x-bw+6} ${y+s*15}H${x+bw-6}M${x} ${y+s*15}L${ax} ${ay}`)}}
let t0=0,n=0;function frame(t){requestAnimationFrame(frame);let dt=Math.min(.05,(t-t0)/1000||0);t0=t;if(S.msgT>0&&(S.msgT-=dt)<=0)$('msg').textContent='';if(keys.ArrowUp)thr(Math.min(1,S.th+dt*1.2));if(paused)dt=0;
 if(S.mode==='D'){if(S.sh&&$('slow').checked)dt*=.1;if(dt)drive(dt)}else study(dt);pose(dt);ctl.update();if(++n%3===1)rn.shadowMap.needsUpdate=true;rn.render(sc,cam);labels();if(n%5===1)ui()}
Object.assign(sim,{study,drive,goto,thr,cam,ctl,scrub,rn,setCam});
const size=()=>{const w=view.clientWidth,h=view.clientHeight;rn.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();setCam(ci);plot();saw()};const ro=new ResizeObserver(size);ro.observe(view);
if(matchMedia('(prefers-reduced-motion:reduce)').matches)paused=true;
cutF();ovs();sync();size();
const hot=window.claude&&window.claude.hot;if(hot){hot.snapshot&&hot.snapshot(()=>({m:S.mode,g:S.sh?S.sh.b:S.gear,r:$('rpm').value}));const back=d=>{if(!d||!d.m)return;$('rpm').value=d.r;if(d.m==='D')mode('D');else if(d.g!==1)goto(d.g)};hot.ready?hot.ready(back):back(hot.data)}
requestAnimationFrame(frame);
}
