from sdf import *
def tete(P,l=1.0,bas=1.0,m=1.0):
    """tête cartoon : gros galet doux, joues rondes, petit nez bouton, petites oreilles. Aucun détail réaliste."""
    M=mirx(P); d=ell(P,(0,1.02,-.12),(.262*l,.245,.25)); d=U(d,ell(P,(0,.925,-.1),(.246*l*bas,.175*m,.232)),k=.11)
    d=U(d,ell(M,(.12*l,.9,.02),(.095,.075,.1)),k=.09)
    d=U(d,ell(P,(0,.952,.142),(.03,.024,.027)),k=.018)
    e=ell(M,(.262*l,.965,-.12),(.034,.058,.045)); e=cut(e,ell(M,(.292*l,.965,-.105),(.017,.034,.026)),k=.014); d=U(d,e,k=.022)
    return U(d,cap(P,(0,.86,-.16),(0,.6,-.21),.085,.092),k=.05)
def joues(P): M=mirx(P); return .62*np.exp(-(L(((M[0]-.158)/.052,(P[1]-.915)/.034,(P[2]-.08)/.09)))**2)+.16*np.exp(-(sph(P,(0,.952,.16),0)/.034)**2)
HB=((-.35,.56,-.44),(.35,1.31,.24))
def tetes():
    build('teteA',lambda P:tete(P),HB,.0095,2600,tint=joues,aor=.07,ao=.6)
    build('teteB',lambda P:tete(P,.96,.92,1.0),HB,.0095,2600,tint=joues,aor=.07,ao=.6)
    build('teteC',lambda P:tete(P,1.03,1.08,1.05),HB,.0095,2600,tint=joues,aor=.07,ao=.6)
def scalp(P,e=.0): return ell(P,(0,1.02,-.12),(.262+e,.245+e,.25+e))
def ligne(P,av=1.12,ar=.86,tempe=1.0):
    x,y,z=P; f=np.clip((z+.12)/.24,-1,1); return np.where(f>0,tempe+(av-tempe)*np.clip(f*1.5,0,1),tempe+(ar-tempe)*np.clip(-f*1.1,0,1))-y
def cheveux():
    B=((-.42,.5,-.56),(.42,1.55,.36))
    bol=lambda P,e=.03,**k: smax(scalp(P,e),ligne(P,**k),.03)
    def court(P):      # petites mèches rondes vers l'avant
        d=bol(P); m=[ell(P,(x,1.2+.02*np.cos(x*9),.065),(.075,.06,.075),(-.5,0,x*1.2)) for x in (-.15,-.05,.06,.15)]; return U(d,*m,k=.035)
    def quiff(P):      # grosse houppette
        d=bol(P); return U(d,ell(P,(.0,1.27,.05),(.17,.085,.12),(-.35,0,.12)),ell(P,(.09,1.33,.03),(.1,.075,.09),(-.2,0,.4)),ell(P,(-.1,1.25,-.02),(.12,.07,.14)),k=.05)
    def carre(P):      # carré court, frange
        M=mirx(P); d=bol(P,.038,av=1.115,ar=.8); d=U(d,path(M,[(.235,1.08,-.02),(.272,.95,-.06),(.25,.835,-.02)],[.06,.066,.045],k=.05),path(M,[(.12,1.08,-.33),(.17,.94,-.3),(.15,.83,-.24)],[.1,.1,.07],k=.05),k=.06); return U(d,*[ell(P,(x,1.135-.02*abs(x)*4,.115-.35*x*x*2),(.06,.058,.035),(-.3,x*1.5,0)) for x in (-.16,-.055,.055,.16)],k=.03)
    def queue(P):      # deux couettes
        M=mirx(P); d=bol(P,.028); d=U(d,*[ell(P,(x,1.165,.1),(.075,.045,.05),(-.3,0,x*2)) for x in (-.1,.08)],k=.035); return U(d,path(M,[(.24,1.14,-.2),(.345,1.15,-.24),(.375,1.03,-.25),(.35,.92,-.24)],[.045,.075,.08,.03],k=.05),k=.025)
    def tresses(P):    # chignon haut
        d=bol(P,.026); return U(d,sph(P,(0,1.36,-.2),.125),*[ell(P,(x,1.17,.095),(.07,.045,.05),(-.3,0,x*2)) for x in (-.13,-.02,.1)],k=.025)
    def rase(P): return smax(scalp(P,.012),ligne(P,1.13,.87,1.0),.012)
    def boucles(P):    # boucles rondes
        rs=np.random.RandomState(3); d=bol(P,.025); m=9+0*P[0]
        for i in range(46):
            y=1-i/45*.95; r=np.sqrt(max(0,1-y*y)); a=i*2.4; c=(np.cos(a)*r*.27,1.05+y*.235,-.13+np.sin(a)*r*.265)
            if c[2]>-.0 and c[1]<1.14: continue
            m=smin(m,sph(P,c,.066),.012)
        return U(d,m,k=.012)
    for n,f,t in (('chCourt',court,1500),('chQuiff',quiff,1500),('chCarre',carre,1900),('chQueue',queue,1900),('chTresse',tresses,1500),('chRase',rase,700),('chBoucle',boucles,2600)): build(n,f,B,.0125,t,aor=.08,ao=.8)
    def barbe(P): x,y,z=P; return smax(tete(P)-.02,np.maximum.reduce([y-(.86+np.clip(np.abs(x)-.1,0,.2)*.75),-.1-z,.72-y]),.02)
    build('barbe',barbe,((-.32,.68,-.2),(.32,1.08,.22)),.011,900,aor=.05,ao=.6)
    # traits du visage : posés sur la peau (la tête gonflée d'un cheveu, découpée au contour voulu)
    pose=lambda ep,zone,av=.0:(lambda P:smax(tete(P)-ep,np.maximum(zone(P),av-P[2]),.004))
    x_=lambda P:np.abs(P[0]); arc=lambda P:P[1]-(.888+.03*(x_(P)/.06)**2)
    build('sourcil',pose(.013,lambda P:L((np.maximum(np.abs(x_(P)-.104)-.028,0),P[1]-1.093+3.2*(x_(P)-.1)**2+.16*(x_(P)-.104)))-.0115),((-.2,1.03,.0),(.2,1.15,.2)),.0075,420,aor=.02)
    build('sourire',pose(.004,lambda P:np.maximum(np.abs(arc(P))-.0062,x_(P)-.062)),((-.1,.84,.0),(.1,.96,.2)),.0055,420,aor=.02)
    def b(P): y=P[1]; return np.maximum(y-(.904+.018*(x_(P)/.07)**2),L((x_(P)/.072,np.minimum(y-.907,0)/.056))*.056-.056)
    build('bouche',pose(.004,b),((-.1,.82,.0),(.1,.96,.2)),.0065,360,aor=.02); build('langue',pose(.0075,lambda P:np.maximum(b(P)+.007,L((P[0]/.04,(P[1]-.862)/.021))*.021-.021)),((-.08,.82,.0),(.08,.92,.2)),.0055,240,aor=.02)
    build('dents',pose(.0075,lambda P:np.maximum(b(P)+.004,.893-P[1])),((-.1,.86,.0),(.1,.95,.2)),.0055,260,aor=.02)
def corps():
    BB=((-.62,-.42,-.72),(.62,.86,.16))
    def plis(P): x,y,z=P; return .004*np.sin(y*30+np.abs(x)*22+np.sin(x*9)*1.5)*np.exp(-((y+.12)/.17)**2)+.0*np.sin((np.abs(x)*1.2-y)*38)*np.exp(-((np.abs(x)-.32)/.1)**2-((y-.4)/.14)**2)
    def buste(P):   # maillot : bassin, taille, cage, pectoraux, trapèzes, épaules, dorsaux
        M=mirx(P); c=-.3
        d=U(ell(P,(0,-.27,-.32),(.3,.18,.23)),ell(P,(0,.05,-.3),(.3,.32,.215)),ell(P,(0,.34,-.28),(.29,.24,.2)),k=.12)
        d=U(d,cap(M,(.05,.56,-.25),(.33,.505,-.25),.1,.115),k=.09); d=U(d,cap(P,(0,.56,-.25),(0,.655,-.215),.15,.125),k=.05)
        d=cut(d,cap(P,(0,.95,-.26),(0,.79,-.205),.115),k=.012); return d-plis(P)
    def col(P): x,y,z=rot(P,(0,.698,-.21),(.2,0,0)); return L((L((x,z*.97))-.118,y*.6))-.0195
    build('buste',buste,BB,.0165,2600,aor=.14); build('col',col,((-.22,.6,-.42),(.22,.8,.02)),.011,700,aor=.03)
    # numéro et bandes : plaqués par texture dans le jeu
    # jambes assises : short plissé, genoux, tibias, chaussettes, baskets
    H,Kn,An=(.17,-.27,-.26),(.21,-.235,.47),(.215,-.72,.6)
    def short(P): M=mirx(P); d=U(cap(M,H,(.205,-.225,.27),.165,.155),ell(P,(0,-.3,-.3),(.3,.15,.21)),k=.07); d=d-.008*np.sin(P[2]*34+P[1]*16)*np.clip(P[2]*3+.6,0,1); d=smax(d,rot(P,(0,-.2,.33),(-.12,0,0))[2],.012); return cut(d,cap(M,(.2,-.225,.2),(.21,-.225,.6),.118),k=.01)
    def jambe(P): M=mirx(P); d=U(cap(M,(.19,-.235,.05),Kn,.118,.098),ell(M,(.212,-.21,.5),(.082,.085,.072)),k=.05); d=U(d,cap(M,(.212,-.27,.5),(.215,-.5,.56),.09,.082),ell(M,(.216,-.44,.5),(.078,.13,.075)),k=.05); return d
    def chaus(P): M=mirx(P); d=U(cap(M,(.214,-.44,.545),An,.098,.075),ell(M,(.217,-.5,.52),(.087,.13,.08)),k=.05); d=d-.004*np.sin(P[1]*95)*np.exp(-((P[1]+.42)/.035)**2); d=U(d,tor((M[0],P[1]+.09*(P[2]-.54),P[2]),(.214,-.395,.545),.093,.017,1),k=.012); return smax(d,P[1]+.375+.25*(P[2]-.54),.01)
    def basket(P): M=mirx(P); d=U(ell(M,(.216,-.75,.625),(.093,.085,.11)),ell(M,(.218,-.79,.79),(.098,.062,.13)),cap(M,(.216,-.69,.6),(.216,-.735,.7),.078,.07),k=.06); d=smax(d,-(P[1]+.832),.012); d=cut(d,cap(M,(.216,-.6,.585),(.216,-.7,.595),.076),k=.012); return d
    def semelle(P): M=mirx(P); s=loft((M[0]-.217,P[1],P[2]),[[.505,-.85,.05,.032],[.56,-.85,.092,.035],[.68,-.853,.085,.032],[.8,-.853,.108,.032],[.9,-.845,.085,.033],[.945,-.835,.04,.03]],3); return cut(s,.012-np.abs(np.abs(P[1]+.865)-.0)+0*P[0]+.0-(.0),k=.0) if 0 else s-.003*np.sign(np.sin(P[2]*90))*np.where(P[1]<-.862,1,0)
    def lacets(P): M=mirx(P); return U(*[cap(M,(.17,-.705-i*.0215,.665+i*.036),(.262,-.705-i*.0215,.665+i*.036),.0115) for i in range(4)],cap(M,(.217,-.655,.655),(.217,-.735,.72),.03),k=.006)
    LB=((-.42,-.92,-.5),(.42,-.02,.98))
    build('short',short,((-.42,-.5,-.55),(.42,.0,.42)),.0145,1900,aor=.12); build('jambe',jambe,((-.36,-.62,-.02),(.36,-.05,.68)),.0145,1500,aor=.1)
    build('chaussette',chaus,((-.36,-.86,.36),(.36,-.33,.74)),.012,1500,aor=.06); build('basket',basket,((-.36,-.9,.46),(.36,-.6,.96)),.0115,1500,aor=.06)
    build('semelle',semelle,((-.36,-.9,.48),(.36,-.8,.97)),.0105,900,aor=.03); build('lacet',lacets,((-.3,-.82,.6),(.3,-.62,.82)),.0085,700,aor=.02)
def bras(nom,E_,H_,doigt):
    """bras entier dans le repère de l'épaule droite ; E_ coude, H_ poignet, doigt = direction de la main"""
    S=A((0,0,0.)); E_,H_=A(E_,float),A(H_,float); u=(E_-S)/np.linalg.norm(E_-S); f=(H_-E_)/np.linalg.norm(H_-E_); at=lambda a,b,t:tuple(a+(b-a)*t)
    def peau(P):
        return U(cap(P,S,E_,.088,.08),cap(P,E_,H_,.08,.066),k=.05)
    def manche(P):
        d=U(ell(P,(-.015,-.015,0),(.116,.114,.122)),cap(P,(0,0,0),at(S,E_,.62),.108,.13),k=.05); t=sum((P[i])*u[i] for i in range(3)); Le=np.linalg.norm(E_)
        d=smax(d,t-Le*.62,.01); return cut(d,cap(P,at(S,E_,.45),at(S,E_,1),.112),k=.008)
    def ourlet(P): c=A(at(S,E_,.6)); t=sum((P[i]-c[i])*u[i] for i in range(3)); r=L([P[i]-c[i]-t*u[i] for i in range(3)]); return L((r-.132,t*.62))-.016
    # main gantée qui serre : paume, 4 doigts repliés, pouce opposé. repère local : f avant-bras, w axe serré
    w=A(doigt,float); w-=f*(w@f); w/=np.linalg.norm(w); nn=np.cross(f,w)
    def pt(a,b,c): return tuple(H_+f*a+nn*b+w*c)
    def gant(P):
        q=[P[i]-H_[i] for i in range(3)]; a=sum(q[i]*f[i] for i in range(3)); b=sum(q[i]*nn[i] for i in range(3)); c=sum(q[i]*w[i] for i in range(3)); R=(a,b,c)
        d=U(cap(R,(-.07,0,0),(.0,0,0),.074,.07),ell(R,(.075,.005,0),(.1,.062,.098)),k=.04)
        for o in (-.06,0,.06): d=U(d,path(R,[(.13,.012,o),(.17,-.02,o*1.03),(.15,-.07,o*1.0)],[.041,.04,.036],k=.02),k=.014)
        return U(d,path(R,[(.04,-.02,.075),(.085,-.06,.1),(.125,-.085,.08)],[.036,.035,.032],k=.02),k=.02)
    def gdeco(P):
        q=[P[i]-H_[i] for i in range(3)]; a=sum(q[i]*f[i] for i in range(3)); b=sum(q[i]*nn[i] for i in range(3)); c=sum(q[i]*w[i] for i in range(3)); R=(a,b,c); return U(box(R,(.075,.05,0),(.045,.012,.055),.01),L((L((b,c))-.066,(a+.055)*.75))-.0155,k=.0)
    p=np.stack([S,E_,H_,H_+f*.22]); lo,hi=p.min(0)-.19,p.max(0)+.19; bb=(tuple(lo),tuple(hi))
    build('bras'+nom,peau,bb,.0135,1300,aor=.08); build('manche'+nom,manche,((-.2,-.42,-.32),(.36,.17,.2)),.0125,1200,aor=.09); build('ourlet'+nom,ourlet,((-.2,-.45,-.36),(.42,.0,.22)),.01,420,aor=.02)
    hb=(tuple(H_-.24),tuple(H_+.24)); build('gant'+nom,gant,hb,.0092,1300,aor=.05); build('gdeco'+nom,gdeco,hb,.009,500,aor=.02)
def tout():
    tetes(); cheveux(); corps()
    bras('A',(.31,-.33,-.17),(.565,-.315,.265),(1,0,-.35)); bras('B',(.22,-.39,-.1),(.1,-.4,.34),(.15,1,.25))
