from sdf import *
AX=(.95,-.38,-.3)          # grande roue : centre, rayon 0.765, inclinée
def ro(P,s=.18):           # repère de la roue (x le long de l'axe)
    return rot(mirx(P),AX,(0,0,s))
def passage(P,R=.83,w=.2): # vide pour la roue
    x,y,z=ro(P); return np.maximum(L((y,z))-R,np.abs(x)-w)
def cockpit(P):            # vide pour le pilote : siège, cuisses, jambes
    M=mirx(P); return U(box(P,(0,.35,-.3),(.42,.85,.42),.1),box(P,(0,.12,.25),(.42,.52,.5),.12),box(P,(0,.05,.68),(.38,.86,.3),.12),k=.06)
def rainure(d,s): return d   # lignes de tôle abandonnées : formes lisses, plus propres en style cartoon
G=lambda n,f,bb,t=3000,vox=.018,**k: build(n,f,bb,vox,t,aor=k.pop('aor',.2),**k)
def commun():
    # baquet : coque enveloppante, renforts, ouvertures de harnais ; coussins à part
    def coque(P):
        x,y,z=P; M=mirx(P); do=ell(P,(0,.02,-.62),(.47,.62,.2)); do=U(do,box(M,(.41,-.1,-.42),(.055,.3,.24),.05,(0,.12,.1)),box(P,(0,-.43,-.2),(.46,.07,.42),.06),box(M,(.42,-.34,-.1),(.05,.14,.36),.05),k=.09)
        d=cut(do,ell(P,(0,.05,-.42),(.385,.62,.235)),k=.03); d=cut(d,box(P,(0,-.2,-.05),(.36,.17,.5),.06),k=.03); d=cut(d,cap(M,(.1,.42,-.9),(.2,.42,-.9),.045) if 0 else box(M,(.15,.4,-.7),(.075,.03,.3),.03,(0,0,-.2)),k=.01); return smax(d,y-.56,.05)
    def coussin(P):
        x,y,z=P; d=U(box(P,(0,-.36,-.16),(.35,.055,.35),.05),k=0); b=box(P,(0,-.02,-.615),(.33,.36,.05),.05,(-.03,0,0)); d=U(d,b,k=.04); g=np.minimum(np.abs(np.mod(y+.04,.13)-.065),9); return d+.012*np.exp(-(np.where(z<-.5,g,np.abs(np.mod(z,.13)-.065))/.012)**2)
    G('siege',coque,((-.56,-.56,-.9),(.56,.66,.34)),2400,.0165); G('coussin',coussin,((-.42,-.45,-.74),(.42,.42,.26)),1100,.0155,aor=.08)
    # châssis : berceau tubulaire et plancher
    def chassis(P):
        M=mirx(P); d=loft(P,[[-.95,-.62,.3,.07],[-.6,-.66,.52,.1],[0,-.72,.6,.09],[.7,-.76,.55,.07],[1.25,-.78,.42,.05]],4); d=U(d,cap(M,(.4,-.6,-.75),(.45,-.2,-.72),.06),box(M,(.66,-.42,-.3),(.16,.075,.13),.05),k=.07); x,y,z=P
        d=cut(d,box(M,(.28,-.68,.35),(.14,.045,.42),.03),k=.015); return cut(d,passage(P,.8,.13),k=.02)
    G('chassis',chassis,((-.95,-.95,-1.15),(.95,-.1,1.4)),2200,.021)
    # garde-boue arrière : lame creuse qui dégage l'avant de la roue, là où les mains poussent
    def gb(P):
        x,y,z=ro(P); r=L((y,z)); a=np.arctan2(y,z); d=np.maximum(np.abs(r-.865-.02*np.cos(x*9))-.034,np.abs(x+.01)-.155); e=np.maximum((1.75-a),a-2.95)*.86; e=np.where(a<-1,9*.86,e); d=smax(d,e,.03); arete=np.maximum(np.abs(r-.895)-.03,np.abs(x)-.022); d=U(d,smax(arete,e+.06,.03),k=.03)
        bras=cap((np.abs(P[0]),P[1],P[2]),(.55,-.35,-.62),(.86,.18,-.92),.04,.03); return U(d,bras,k=.05)
    G('garde',gb,((-1.2,-.5,-1.4),(1.2,.65,.1)),2200,.019)
    # propulseur : tuyère, ouïes, ailettes
    def prop(P):
        x,y,z=P[0],P[1]+.2,P[2]; r=L((x,y)); st=np.interp(z,[-1.42,-1.3,-1.12,-1.0,-.86,-.7],[.27,.255,.17,.2,.235,.16]); d=np.maximum(r-st,np.maximum(z+.7,-1.42-z))*.85; inn=np.maximum(r-np.interp(z,[-1.45,-1.3,-1.12],[.245,.22,.11]),z+1.12)*.85; d=cut(d,inn,k=.01); a=np.arctan2(y,x)
        for i in range(3): d=cut(d,np.maximum(np.abs(z+.8+i*.06)-.012,.19-r),k=.006)
        n=np.abs(np.sin(a*4)); d=U(d,np.maximum(np.maximum(np.abs(r-.24)-.05,np.abs(z+1.2)-.1),(n-.16)*.25),k=.02); return d
    G('prop',prop,((-.36,-.56,-1.5),(.36,.16,-.62)),1700,.0145,aor=.1)
def nez(P,st,n=2.8): return loft(P,st,n)
def rugby():
    # fauteuil de rugby : ailes de contact qui enveloppent les roues, pare-chocs bélier
    def aile(P):
        M=mirx(P); x,y,z=M; d=loft((M[0]-.73-.06*np.clip(z-.4,0,1),P[1],P[2]),[[-.35,-.5,.03,.1],[.1,-.5,.05,.2],[.6,-.55,.07,.23],[1.05,-.62,.09,.2],[1.32,-.66,.05,.12]],3); d=cut(d,passage(P,.84,.3),k=.03)
        d=rainure(d,z-.55-.35*(y+.55)); d=rainure(d,z-.63-.35*(y+.55)); d=cut(d,box(M,(.8,-.52,.86),(.1,.045,.13),.03,(0,0,0)),k=.012); return U(d,box(M,(.45,-.66,1.2),(.3,.075,.06),.05,(0,.45,0)),k=.06)
    def choc(P):
        M=mirx(P); arc=lambda y,r,o=0:path(M,[(.0,y,1.72+o),(.4,y,1.66+o),(.72,y,1.42+o),(.86,y,1.05+o),(.8,y,.7)],[r]*5,k=.08); d=U(arc(-.84,.055),arc(-.55,.075),k=.0); return U(d,*[cap(M,p,(p[0],-.55,p[2]),.035) for p in ((.2,-.84,1.7),(.6,-.84,1.54))],k=.025)
    def plaque(P): d=loft(P,[[1.15,-.72,.42,.05],[1.35,-.68,.46,.1],[1.6,-.68,.36,.12],[1.67,-.68,.3,.1]],3.2); x,y,z=P; return cut(d,*[box(mirx(P),(.12,-.56,1.45),(.03,.1,.12),.02)],k=.01)
    B=((-1.15,-1.0,-.5),(1.15,-.2,1.9)); G('rugbyP',aile,B,3400); G('rugbyM',choc,B,2600,.0185); G('rugbyC',plaque,B,900)
def racer():
    # fauteuil de course : long fuseau carbone, roue avant carénée
    def c(P):
        x,y,z=P; d=loft(P,[[-.75,-.5,.3,.12],[-.2,-.52,.5,.16],[.4,-.5,.52,.2],[.95,-.52,.34,.2],[1.6,-.62,.15,.13],[2.2,-.7,.07,.07]],2.5); d=cut(d,cockpit((P[0]*1.12,P[1],P[2]+.08)),k=.09); d=cut(d,passage(P,.8,.18),k=.03); d=rainure(d,z-1.02-.3*np.abs(x)); d=rainure(d,z-1.1-.3*np.abs(x)); return U(d,ell(P,(0,-.36,1.2),(.05,.1,.34),(.3,0,0)),k=.08)
    def ail(P): M=mirx(P); w=box(P,(0,.62,-1.18),(.78,.022,.2),.02,(.22,0,0)); w=U(w,box(M,(.77,.56,-1.16),(.02,.16,.25),.018),k=.02); return U(w,cap(M,(.3,.6,-1.15),(.32,.05,-.86),.03),k=.03)
    def carene(P): d=ell(P,(0,-.78,2.05),(.12,.36,.46)); d=np.maximum(d,-(P[1]+.86)); return cut(d,cyl(P,(0,-.86,2.05),.3,.075,0),k=.01)
    G('racerP',c,((-.7,-.95,-.95),(.7,.1,2.35)),3600,.0185); G('racerA',ail,((-.9,-.1,-1.5),(.9,.85,-.75)),1300,.0165); G('racerC',carene,((-.2,-.95,1.5),(.2,-.35,2.6)),800,.0145)
def tank():
    def corps(P):
        x,y,z=P; M=mirx(P); d=loft(P,[[-.4,-.55,.66,.2],[.3,-.52,.68,.24],[1.0,-.56,.66,.24],[1.3,-.6,.6,.2]],7); d=cut(d,cockpit(P),k=.03); d=cut(d,passage(P,.84,.3),k=.02); d=rainure(d,z-.62); d=rainure(d,y+.52)
        g=box(P,(0,-.2,1.12),(.34,.16,.05),.03,(-.35,0,0)); d=U(d,g,k=.03); 
        for i in range(4): d=cut(d,box(P,(0,-.12-i*.055,1.17-i*.02),(.28,.013,.08),.01,(-.35,0,0)),k=.004)
        return d
    def lame(P):    # bélier en étrave, dents
        M=mirx(P); x,y,z=M; zz=z-1.72+.42*x; prof=np.abs(zz-.16*np.cos((y+.62)*3.6))-.045; d=np.maximum(np.maximum(prof*.85,np.abs(y+.58)-.42),x-.98); d=smax(d,np.abs(zz)-.26,.01); k=U(cap(M,(.0,-.22,1.93),(.95,-.22,1.52),.055),cap(M,(0,-.96,1.93),(.95,-.96,1.52),.045),k=.02); d=U(d,k,k=.03); return U(d,cap(M,(.35,-.6,1.2),(.4,-.6,1.66),.07),k=.04)
    def pointes(P): M=mirx(P); return U(*[cap(M,(p,-.6+.2*(i%2),1.74-.42*p),(p+.03,-.6+.24*(i%2),2.12-.42*p),.075,.004) for i,p in enumerate((.1,.32,.54,.76))],k=.0)
    def chen(P):    # cache-roue blindé
        x,y,z=ro(P); r=L((y,z)); a=np.arctan2(y,z); d=np.maximum(np.abs(r-.87)-.04,np.abs(x-.02)-.2); f=np.maximum(np.maximum(r-.89,.34-r),np.abs(x-.19)-.032); d=U(d,f,k=.05); e=np.where(a<-1.2,9,np.maximum(1.0-a,a-2.9))*.7; d=smax(d,e,.03)
        for q in (1.25,1.6,1.95,2.3,2.65): d=U(d,sph((x,y,z),(.225,.76*np.sin(q),.76*np.cos(q)),.036),k=.006)
        return d
    B=((-1.15,-1.05,-.6),(1.15,.1,2.15)); G('tankP',corps,B,3000); G('tankL',lame,B,3000); G('tankM',pointes,B,1100,.0175); G('tankG',chen,((-1.35,-1.0,-1.35),(1.35,.7,.5)),3000,.021)
def hover():
    def jupe(P): d=loft(P,[[-1.2,-.78,.6,.16],[-.8,-.78,.88,.18],[.4,-.78,.9,.18],[1.3,-.78,.72,.17],[1.75,-.78,.36,.14]],3); x,y,z=P; a=np.arctan2(x,z-.2); return d-.016*np.sin(a*46)*np.clip(1-np.abs(y+.78)*6,0,1)
    def pont(P):
        x,y,z=P; M=mirx(P); d=loft(P,[[-1.15,-.52,.5,.14],[-.6,-.5,.76,.2],[.4,-.52,.78,.2],[1.2,-.56,.58,.16],[1.72,-.64,.2,.07]],2.8); d=cut(d,cockpit(P),k=.05); d=rainure(d,np.abs(x)-.55+.12*(z-.4)); d=rainure(d,z-1.12-.2*np.abs(x)); d=cut(d,box(M,(.3,-.4,1.35),(.13,.05,.1),.03,(.25,-.3,0)),k=.01); d=U(d,ell(P,(0,-.4,1.2),(.16,.1,.4)),k=.08)
        return U(d,box(M,(.72,-.12,-.72),(.025,.36,.26),.024,(-.35,0,-.25)),k=.06)
    def turb(P): M=mirx(P); x,y,z=M; r=L((x-.62,y+.12)); d=np.maximum(np.abs(r-.235)-.04,np.abs(z+.98)-.16); return U(np.where(x>.2,d,9),cap(M,(.55,-.42,-.9),(.62,-.3,-.95),.06),k=.05)
    def pales(P): M=mirx(P); x,y,z=M[0]-.62,P[1]+.12,P[2]+.98; r=L((x,y)); a=np.arctan2(y,x); return U(np.maximum(np.maximum(np.abs(np.sin(a*2.5+z*5))*r*.4-.018,np.abs(z)-.05),r-.2),L((x,y,z*.6))-.05,k=.01)
    B=((-1.05,-1.02,-1.4),(1.05,.4,1.95)); G('hoverC',jupe,B,2600,.023); G('hoverP',pont,B,4000,.021); G('hoverM',turb,B,1500,.019); G('hoverD',pales,B,900,.017)
def throne():
    def doss(P):
        x,y,z=P; M=mirx(P); d=box(P,(0,.35,-.82),(.56,.75,.07),.06,(-.08,0,0)); d=U(d,ell(P,(0,1.02,-.88),(.44,.38,.09)),ell(M,(.5,.92,-.86),(.17,.17,.09)),k=.06); d=cut(d,box(P,(0,.38,-.72),(.4,.6,.09),.08,(-.08,0,0)),k=.03); d=U(d,box(M,(.56,-.1,-.3),(.075,.07,.5),.05),cap(M,(.56,-.1,.2),(.56,-.62,.24),.07,.05),sph(M,(.56,-.06,.22),.105),k=.05); return d+.008*np.cos(y*40)*np.cos(x*40)*np.where(np.abs(x)>.42,1,0)
    def capiton(P): x,y,z=P; d=box(P,(0,.4,-.735),(.385,.58,.06),.05,(-.08,0,0)); g=np.cos((x+y)*20)*np.cos((x-y)*20); return d-.02*np.abs(g)**.6
    def marche(P):
        x,y,z=P; M=mirx(P); d=loft(P,[[-.5,-.68,.6,.14],[.4,-.68,.68,.16],[1.2,-.7,.66,.15],[1.5,-.72,.5,.13]],5); d=cut(d,cockpit(P),k=.03); d=cut(d,passage(P,.82,.28),k=.02); return rainure(d,y+.72)
    def lions(P): M=mirx(P); d=U(sph(M,(.5,-.52,1.5),.16),ell(M,(.5,-.58,1.64),(.09,.075,.09)),ell(M,(.42,-.4,1.48),(.045,.06,.03)),ell(M,(.58,-.4,1.48),(.045,.06,.03)),path(M,[(.5,-.7,1.45),(.52,-.85,1.5),(.5,-.92,1.62)],[.1,.075,.09],k=.03),k=.03); x,y,z=M; a=np.arctan2(y+.52,x-.5); r=L((x-.5,y+.52)); crin=np.maximum(np.maximum(r-.235-.03*np.sin(a*11),np.abs(z-1.4)-.07),-9); return U(d,crin,k=.03)
    B=((-1.0,-1.05,-1.05),(1.0,1.5,1.85)); G('throneO',doss,B,4200,.022); G('throneR',capiton,((-.5,-.3,-.95),(.5,1.1,-.55)),2000,.015); G('throneP',marche,B,2000); G('throneL',lions,((-.85,-1.05,1.15),(.85,-.2,1.85)),2600,.0145,aor=.1)
def buggy():
    def capot(P):
        x,y,z=P; M=mirx(P); d=loft(P,[[-.5,-.58,.5,.16],[.4,-.55,.5,.2],[1.0,-.52,.42,.17],[1.5,-.6,.3,.12],[1.68,-.64,.2,.07]],3); d=cut(d,cockpit(P),k=.04); d=cut(d,passage(P,.82,.2),k=.03)
        for i in range(3): d=cut(d,box(P,(0,-.37-.02*i,1.12+i*.09),(.17-.02*i,.05,.018),.012,(.4,0,0)),k=.006)
        r=L((P[1]+.72,P[2]-1.2)); a=np.arctan2(P[1]+.72,P[2]-1.2); aile=np.maximum(np.abs(r-.47)-.026,np.abs(M[0]-.86)-.17); aile=smax(aile,np.where(a<-1.5,9,np.maximum(.35-a,a-2.75))*.45,.03); return U(d,aile,k=.02)
    B=((-1.2,-1.0,-.75),(1.2,.1,1.95)); G('buggyP',capot,B,3600)
def jet():
    def fus(P):
        x,y,z=P; M=mirx(P); d=loft(P,[[-1.0,-.5,.36,.16],[-.3,-.52,.52,.2],[.5,-.52,.48,.24],[1.1,-.56,.32,.2],[1.8,-.64,.14,.1],[2.35,-.7,.02,.015]],2.3); ent=box(M,(.5,-.5,.3),(.13,.17,.5),.06,(0,.05,0)); d=U(d,ent,k=.05); d=cut(d,box(M,(.51,-.5,.85),(.085,.12,.22),.04),k=.01); d=cut(d,cockpit(P),k=.05); d=cut(d,passage(P,.8,.15),k=.02); d=rainure(d,z-1.25); d=rainure(d,z-1.72)
        return d
    def ailes(P):
        M=mirx(P); x,y,z=M; h=lambda x0,x1,z0,z1,c0,c1,y0,dy,t:(lambda u:np.maximum(np.maximum(np.abs(y-y0-dy*u)-t*(1-.6*np.clip(u,0,1))*np.sqrt(np.clip(1-((z-(z0+(z1-z0)*u))/(c0+(c1-c0)*u))**2,0,1)),np.abs(z-(z0+(z1-z0)*u))-(c0+(c1-c0)*u)),np.maximum(x0-x,x-x1)))((x-x0)/(x1-x0))
        d=h(1.12,1.72,-.35,-.85,.42,.16,-.62,-.05,.05)*.8; dv=(lambda u:np.maximum(np.maximum(np.abs(x-.46-.3*u)-.04*(1-.5*np.clip(u,0,1)),np.abs(z+.95+.35*u)-(.32-.17*u)),np.maximum(.0-u,u-1)*.75))((y-.0)/.75)*.85; can=h(.3,.75,1.35,1.15,.17,.07,-.6,.06,.035)*.8; return U(d,dv,can,k=.0)
    B=((-1.0,-1.0,-1.25),(1.0,.1,2.5)); G('jetP',fus,B,3800); G('jetA',ailes,((-1.8,-.8,-1.65),(1.8,.85,1.65)),2600,.019)
def sled():
    def luge(P):
        x,y,z=P; M=mirx(P); prof=np.interp(z,[-1.25,-1.05,-.6,-.1,.8,1.3,1.65,1.85],[.62,.55,.05,-.28,-.3,-.18,.08,.3]); bas=np.interp(z,[-1.25,-.9,1.2,1.7,1.9],[-.3,-.72,-.74,-.5,-.1]); lar=np.interp(z,[-1.25,-.5,.8,1.6,1.9],[.6,.74,.72,.52,.4]); f=lambda o:np.maximum(np.maximum(y-prof-o*0,bas-y-o),np.maximum(np.abs(x)-lar-o+.1*np.clip(-.2-y,0,1),np.maximum(z-1.86,-1.24-z)-o)); d=smax(f(0)*.8,ell(P,(0,0,0),(9,9,9)),.0) if 0 else f(0)*.8; d=smax(d,L((np.maximum(z-1.25,0)/.62,np.maximum(np.abs(x)-.0,0)/.95))*.6-.6,.12); d=d-.02; ins=np.maximum(np.maximum(bas+.1-y,np.abs(x)-lar+.09),np.maximum(z-1.6,-1.05-z))*.8; return cut(d,ins,k=.02)
    def patin(P): M=mirx(P); return U(path(M,[(.7,-.98,-1.35),(.7,-.99,-.3),(.7,-.99,1.2),(.69,-.9,1.7),(.67,-.62,1.98),(.65,-.36,1.92),(.63,-.32,1.74)],[.05]*7,k=.03),*[cap(M,(.7,-.97,z),(.6,-.62,z),.034) for z in (-.8,.1,1.0)],k=.03)
    B=((-1.0,-1.1,-1.5),(1.0,.8,2.15)); G('sledP',luge,B,3400,.023); G('sledM',patin,B,2000,.02)
def tub():
    def cuve(P):
        x,y,z=P; e=lambda o,b:ell((x,np.minimum(y+.18,0)*1.0+np.maximum(y+.18,0)*0,z-.35),(0,0,0),(.8+o,.68+o,1.28+o)); d=np.maximum(e(0,0),y+.12); d=cut(d,np.maximum(e(-.075,0),-y-.78),k=.02); q=np.abs(L((x/.8,(z-.35)/1.28))-1)*.85; bord=L((q,y+.11))-.062; d=U(d,bord,k=.03); return cut(d,passage(P,.8,.16),k=.02)
    def mousse(P):
        rs=np.random.RandomState(4); d=9+0*P[0]
        for i in range(44):
            a=rs.rand()*6.28; r=np.sqrt(rs.rand())*.92; c=(np.sin(a)*r*.64,-.2+rs.rand()*.09,.42+np.cos(a)*r*1.02); 
            if c[2]<.3 and abs(c[0])<.42: continue
            d=smin(d,sph(P,c,.1+rs.rand()*.09),.03)
        return d
    B=((-1.0,-1.0,-1.1),(1.0,.1,1.8)); G('tubW',cuve,B,3600,.021); G('tubF',mousse,((-.95,-.5,-.6),(.95,.15,1.75)),3000,.021,ao=1)
    def rob(P):
        M=mirx(P); d=path(P,[(0,-.12,1.6),(0,.2,1.64),(0,.33,1.52),(0,.28,1.35),(0,.17,1.31)],[.055,.05,.05,.05,.062],k=.02); d=U(d,cap(M,(0,0,1.62),(.22,0,1.62),.042),k=.03); r=[cap(M,(.22,.06,1.55),(.22,.06,1.69),.022),cap(M,(.15,.06,1.62),(.29,.06,1.62),.022),cap(M,(.22,0,1.62),(.22,.06,1.62),.03)]; p=path(M,[(.46,-.62,1.2),(.62,-.78,1.3),(.6,-.93,1.42)],[.07,.05,.075],k=.03); return U(d,*r,p,k=.02)
    G('tubO',rob,((-.8,-1.05,1.0),(.8,.45,1.85)),2200,.0155,aor=.08)
def f1():
    def coque(P):
        x,y,z=P; M=mirx(P); d=loft(P,[[-1.1,-.55,.26,.14],[-.4,-.6,.46,.2],[.5,-.62,.46,.22],[1.0,-.58,.3,.18],[1.7,-.66,.17,.12],[2.3,-.8,.09,.06]],2.8); pont=loft((M[0]-.52,P[1],P[2]),[[-.3,-.66,.05,.12],[.1,-.62,.2,.19],[.62,-.6,.2,.2],[.82,-.6,.15,.16]],4); d=U(d,pont,k=.05); d=cut(d,box(M,(.56,-.6,.84),(.13,.11,.1),.04),k=.01); d=cut(d,cockpit(P),k=.05); d=cut(d,passage(P,.8,.17),k=.03); d=rainure(d,z-1.15-.1*np.abs(x)); return d
    def ailerons(P):
        M=mirx(P); av=U(box(P,(0,-.93,2.3),(.92,.016,.2),.015),box(P,(0,-.86,2.2),(.9,.014,.1),.013,(-.3,0,0)),box(M,(.92,-.84,2.27),(.018,.12,.25),.016),k=.015); ar=U(box(P,(0,.58,-1.3),(.72,.022,.18),.02,(.2,0,0)),box(P,(0,.72,-1.42),(.72,.018,.09),.016,(.55,0,0)),box(M,(.73,.5,-1.33),(.018,.3,.26),.016),cap(M,(.12,.55,-1.28),(.12,-.35,-1.0),.032),k=.02); return U(av,ar,k=0)
    def halo(P): M=mirx(P); return U(path(M,[(0,.12,.98),(.16,.17,.86),(.4,.2,.45),(.5,.12,.0),(.5,-.1,-.25)],[.036]*5,k=.03),cap(P,(0,.12,.98),(0,-.38,1.12),.033),k=.03)
    G('f1P',coque,((-.9,-1.0,-1.25),(.9,.0,2.45)),4000); G('f1A',ailerons,((-1.05,-1.05,-1.75),(1.05,.95,2.6)),2600,.0215); G('f1H',halo,((-.65,-.5,-.4),(.65,.35,1.3)),1300,.0165)
def loco():
    def cab(P):
        x,y,z=P; M=mirx(P); d=loft(P,[[-.5,-.62,.6,.16],[.3,-.6,.64,.2],[.62,-.6,.62,.2]],7); d=cut(d,cockpit(P),k=.03); d=cut(d,passage(P,.82,.28),k=.02); ch=cyl(P,(0,-.3,1.32),.43,.55,2,.06); ch=U(ch,box(P,(0,-.62,1.25),(.44,.12,.62),.05),k=.05); return U(d,ch,k=.04)
    def noir(P):
        x,y,z=P; M=mirx(P); r=L((x,z-1.62)); h=np.interp(y,[.05,.12,.3,.46,.5,.6],[.12,.11,.115,.2,.23,.2]); ch=np.maximum(r-h,np.maximum(y-.6,.02-y))*.85; ch=cut(ch,cyl(P,(0,.6,1.62),.13,.12,1),k=.01); po=cyl(P,(0,-.3,1.9),.4,.06,2,.04); po=U(po,sph(P,(0,-.3,1.95),.07),k=.02); cadre=box(P,(0,-.82,1.1),(.5,.05,.95),.03); return U(ch,po,cadre,k=.0)
    def pare(P):
        M=mirx(P); x,y,z=M; d=9+0*x
        for i in range(6): p=i*.105; d=smin(d,cap(M,(p*.55,-.66,1.98),(p*1.35,-1.0,2.36-p*.42),.03),.0)
        return U(d,cap(M,(0,-1.0,2.36),(.72,-1.0,2.14),.035),cap(M,(0,-.66,1.98),(.36,-.66,1.98),.035),k=.015)
    B=((-.95,-1.1,-.7),(.95,.75,2.45)); G('locoP',cab,B,3200); G('locoC',noir,B,2600); G('locoR',pare,((-.85,-1.1,1.85),(.85,-.55,2.45)),1800,.0145,aor=.1)
def shark():
    def forme(P,o=0):
        x,y,z=P; M=mirx(P); d=loft(P,[[-1.5,-.35,.06,.1],[-1.0,-.46,.3,.22],[-.3,-.52,.58,.3],[.5,-.5,.64,.36,.32],[1.2,-.46,.52,.34,.42],[1.75,-.42,.38,.25,.42],[2.05,-.4,.22,.17,.26],[2.17,-.4,.1,.09,.12]],2.15); return d
    def corps(P):
        x,y,z=P; M=mirx(P); d=forme(P); g=cap(M,(0,-.86,1.62),(0,-.86,1.62),.01)
        gueule=ell(P,(0,-.66,1.86),(.44,.105,.44),(.1,0,0)); d=cut(d,gueule,k=.02); d=cut(d,cockpit(P),k=.05); d=cut(d,passage(P,.8,.16),k=.03)
        for i in range(4): d=cut(d,box(M,(.62-.01*i,-.5,.72+i*.1),(.12,.13,.012),.01,(.15,-.15,0)),k=.01)
        d=U(d,ell(M,(.36,-.24,1.38),(.09,.05,.12),(0,.2,.3)),k=.05); return cut(d,sph(M,(.435,-.3,1.45),.058),k=.008)
    def nag(P):
        M=mirx(P); x,y,z=P; dors=(lambda u:np.maximum(np.maximum(np.abs(x)-.05*(1-.75*np.clip(u,0,1)),np.abs(z+.98+.34*u+.12*u*u)-(.34*(1-np.clip(u,0,1))**.8+.02)),np.maximum(-u,u-1)*.85))((y-.05)/.95)*.85
        pec=(lambda u,X,Y,Z:np.maximum(np.maximum(np.abs(Y+.72+.16*u)-.045*(1-.6*np.clip(u,0,1)),np.abs(Z-.72+.4*u)-(.25*(1-np.clip(u,0,1))**.7+.02)),np.maximum(-u,u-1)*.55))((M[0]-.5)/.62,*M)*.85
        q=lambda s,h:(lambda u:np.maximum(np.maximum(np.abs(x)-.04*(1-.6*np.clip(u,0,1)),np.abs(z+1.42+.36*u)-(.17*(1-np.clip(u,0,1))**.7+.02)),np.maximum(-u,u-1)*h))((s*(y+.3))/h)*.85
        return U(dors,pec,q(1,.72),q(-1,.4),cap(P,(0,-.42,-1.0),(0,-.32,-1.5),.14,.06),k=.04)
    def dents(P):
        M=mirx(P); d=9+0*P[0]
        for i in range(8):
            q=i*.19; X,Z=np.sin(q)*.33,1.6+np.cos(q)*.4
            d=np.minimum(d,cap(M,(X,-.565,Z),(X*.95,-.675,Z-.02),.044,.006)); 
            if i<7: d=np.minimum(d,cap(M,(X*.92+.02,-.765,Z-.06),(X*.9+.02,-.675,Z-.07),.036,.006))
        return d
    B=((-1.2,-1.05,-1.95),(1.2,1.1,2.2)); G('sharkP',corps,((-.8,-1.0,-1.6),(.8,.0,2.2)),5000,.02); G('sharkN',nag,B,2600,.0215); G('sharkW',dents,((-.55,-.98,.9),(.55,-.5,2.1)),1300,.0125,aor=.03)
def ufo():
    def disque(P):
        x,y,z=P[0],P[1],P[2]-.2; r=L((x,z)); a=np.arctan2(x,z); prof=np.interp(r,[0,.55,.9,1.35,1.5],[.3,.28,.17,.05,.0]); bas=np.interp(r,[0,.5,1.0,1.35,1.5],[.26,.25,.16,.06,.0]); d=np.maximum(y+.7-prof,-(y+.7)-bas)*.85; d=np.maximum(d,r-1.48); d=d-.02; d=cut(d,cockpit((P[0],P[1],P[2])),k=.05)
        d=rainure(d,r-.98); return d
    def anneau(P): x,y,z=P[0],P[1]+.7,P[2]-.2; r=L((x,z)); return L((r-1.49,y))-.06
    def dome(P): M=mirx(P); return U(tor(P,(0,-.42,.18),.6,.06,1),path(M,[(.42,-.4,-.62),(.6,.25,-.86),(.66,.6,-.8)],[.04,.03,.025],k=.02),k=.02)
    G('ufoM',disque,((-1.6,-1.1,-1.4),(1.6,-.25,1.8)),4200,.026); G('ufoP',anneau,((-1.6,-.8,-1.4),(1.6,-.6,1.8)),1600,.02,aor=.05); G('ufoD',dome,((-.8,-.55,-1.0),(.8,.7,.9)),1500,.0185)
def rocket():
    def fus(P):
        x,y,z=P; r=L((x,y+.52)); R=np.interp(z,np.linspace(-1.05,2.3,12),[.4,.48,.54,.57,.58,.57,.54,.49,.41,.3,.17,.02]); d=np.maximum((r-R)*.85,-1.05-z); d=cut(d,cockpit(P),k=.05); d=cut(d,passage(P,.8,.15),k=.03); d=rainure(d,z-1.42); d=rainure(d,z-1.0); return cut(d,cyl(mirx(P),(.5,-.42,1.2),.115,.12,0),k=.01)
    def ail(P):
        M=mirx(P); f=lambda A,B,c:np.maximum(np.maximum(np.abs(B)-.035,np.maximum(.45-A,A-1.12)),np.maximum(-1.55+.0-c+.0*A,c+.15+.75*(A-.45)))*.8; x,y,z=P; q=.6; X,Y=np.abs(x),y+.52; h=f(X*np.cos(.5)+Y*np.sin(.5) if 0 else Y,X,z); b=f(X*.8-Y*.6,X*.6+Y*.8,z+.15); return U(h,np.maximum(b,-(X-.05)),k=.0)
    def hub(P): return U(tor((mirx(P)),(.53,-.42,1.2),.125,.032,0),k=0)
    B=((-1.2,-1.35,-1.7),(1.2,.75,2.4)); G('rocketP',fus,((-.7,-1.2,-1.15),(.7,.1,2.4)),3800); G('rocketA',ail,B,1500,.0215); G('rocketM',hub,((-.65,-.65,1.0),(.65,-.2,1.4)),600,.0125,aor=.03)
def dragon():
    def corps(P):
        x,y,z=P; M=mirx(P); d=loft(P,[[-1.1,-.5,.22,.2],[-.4,-.52,.54,.28],[.5,-.54,.6,.32],[1.0,-.5,.46,.32],[1.35,-.38,.3,.28]],2.3); cou=path(P,[(0,-.5,1.0),(0,-.28,1.42),(0,.02,1.62),(0,.2,1.86)],[.36,.27,.21,.2],k=.12); d=U(d,cou,k=.12)
        t=U(ell(P,(0,.27,1.95),(.215,.18,.26)),ell(P,(0,.19,2.25),(.135,.095,.26)),ell(M,(.075,.25,2.42),(.05,.05,.07)),k=.08); t=U(t,cap(M,(.09,.38,1.98),(.17,.36,2.12),.05,.04),k=.04); t=cut(t,ell(P,(0,.09,2.34),(.16,.035,.3),(-.12,0,0)),k=.01); ma=ell(P,(0,.05,2.18),(.12,.045,.25),(.16,0,0)); t=U(t,ma,k=.03); t=cut(t,sph(M,(.165,.33,2.1),.045),k=.006); t=cut(t,sph(M,(.075,.29,2.485),.018),k=.006); d=U(d,t,k=.07)
        q=path(P,[(0,-.5,-1.0),(.0,-.5,-1.4),(.12,-.3,-1.75),(.1,-.02,-1.95)],[.2,.14,.09,.05],k=.1); d=U(d,q,k=.1); d=cut(d,cockpit(P),k=.05); d=cut(d,passage(P,.8,.16),k=.03); d=U(d,path(M,[(.42,-.6,1.0),(.62,-.74,1.12),(.62,-.94,1.3)],[.17,.1,.085],k=.05),k=.05)
        ec=np.cos(z*26+np.cos(np.arctan2(x,y+.5)*9)*1.6); return d-.011*np.clip(ec,0,1)*np.clip(1.25-z,0,1)*2*np.clip(-(y+.3)*2+1,0,1) if 0 else d
    def os_(P):
        M=mirx(P); d=U(path(M,[(.12,.4,1.88),(.2,.58,1.7),(.26,.68,1.42),(.24,.66,1.22)],[.055,.045,.03,.006],k=.02),k=0)
        for i,(yy,zz) in enumerate([(.4,1.72),(.25,1.5),(.06,1.32),(-.1,1.12)]): d=np.minimum(d,cap(P,(0,yy-.08,zz),(0,yy+.11,zz-.12),.055,.005))
        for x in (-.06,0,.06): d=np.minimum(d,cap(M,(.62+x,-.95,1.35),(.62+x*1.4,-.99,1.47),.032,.004))
        for i in range(5): d=np.minimum(d,cap(M,(.115-.008*i,.115,2.2+i*.055),(.11-.008*i,.055,2.21+i*.055),.018,.003))
        return d
    def ventre(P): x,y,z=P; d=path(P,[(0,-.62,1.0),(0,-.42,1.5),(0,-.13,1.75),(0,.03,1.98)],[.27,.19,.14,.11],k=.1); return d-.014*np.cos((z+y)*42)
    def ailes(P):
        M=mirx(P); x,y,z=M; u=(x-.35)/1.0; v=z+1.0; doigt=lambda a,b:cap(M,a,b,.032,.012); os=U(doigt((.35,.1,-.85),(.75,.75,-1.0)),doigt((.75,.75,-1.0),(1.5,.9,-1.45)),doigt((.75,.75,-1.0),(1.25,.45,-1.6)),doigt((.75,.75,-1.0),(.85,.15,-1.55)),k=.02); return os
    B=((-.95,-1.1,-2.1),(.95,.6,2.6)); G('dragonP',corps,B,6200,.021); G('dragonW',os_,((-.85,-1.1,.9),(.85,.8,2.6)),1700,.0155,aor=.05); G('dragonV',ventre,((-.4,-.95,.7),(.4,.2,2.2)),1200,.018); G('dragonO',ailes,((-1.65,.0,-1.75),(1.65,1.05,-.7)),1000,.0175,aor=.05)
def tout():
    for f in (commun,rugby,racer,tank,hover,throne,buggy,jet,sled,tub,f1,loco,shark,ufo,rocket,dragon): f()
