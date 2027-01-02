/* Nuages calculés (GO_PRO_METEO, 19/12/2026) : aucune photo, aucun modèle importé.
   a) nuages à développement vertical (cu, tcu, cb, lent) : densité 3D (volumes et bruit), éclairement du soleil par traversée du volume ;
   b) couches (st, sc, ac, as, ns, ci, cc, cs) : textures répétables vues à la verticale, posées en nappes horizontales dans le simulateur.
   Sortie : RGBA brut dans <dossier>/<nom>.rgba ; conversion WebP et vues du ciel par nuages.py. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static unsigned h3(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static float rn(int x,int y,int z){return (h3(x,y,z)&0xffffff)/16777215.f;}
static int md(int a,int p){if(p<=0)return a;a%=p;return a<0?a+p:a;}
static float sm(float t){return t*t*t*(t*(t*6-15)+10);}
static float vn(float x,float y,float z,int p){int X=floorf(x),Y=floorf(y),Z=floorf(z);float fx=sm(x-X),fy=sm(y-Y),fz=sm(z-Z),r=0;
 for(int i=0;i<8;i++){int a=i&1,b=i>>1&1,c=i>>2;r+=rn(md(X+a,p),md(Y+b,p),Z+c)*(a?fx:1-fx)*(b?fy:1-fy)*(c?fz:1-fz);}return r;}
static float fbm(float x,float y,float z,int o,int p){float s=0,a=.5,n=0;for(int i=0;i<o;i++){s+=a*vn(x,y,z+i*17.3f,p);n+=a;x*=2;y*=2;z*=2;if(p)p*=2;a*=.5;}return s/n;}
static float wor(float x,float y,float z,int p){int X=floorf(x),Y=floorf(y),Z=floorf(z);float m=9;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int a=X+i,b=Y+j,c=Z+k,A=md(a,p),B=md(b,p);
 float dx=a+rn(A,B,c*3+1)-x,dy=b+rn(A,B,c*3+2+999)-y,dz=c+rn(A,B,c*3+5+1999)-z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d;}return sqrtf(m);}
static float cl(float v){return v<0?0:v>1?1:v;}
static float ss(float a,float b,float v){v=cl((v-a)/(b-a));return v*v*(3-2*v);}
#define NX 384
#define NY 288
#define NZ 192
static float *D,*L;
#define I(x,y,z) (((size_t)(z)*NY+(y))*NX+(x))
typedef struct{float x,y,z,r;}B;
static void save(const char*d,const char*n,unsigned char*p,int w,int h){char f[512];snprintf(f,512,"%s/%s_%dx%d.rgba",d,n,w,h);FILE*o=fopen(f,"wb");fwrite(p,4,(size_t)w*h,o);fclose(o);}
static void vol(const char*dir,const char*n,int kind){
 B b[400];int nb=0;srand(kind*77+5);
 #define R() (rand()/(float)RAND_MAX)
 if(kind==0)for(int i=0;i<46;i++){float x=(R()*2-1)*.72f,k=1-x*x*1.5f;b[nb++]=(B){x,.17f+R()*.34f*k,(R()*2-1)*.3f,.09f+.11f*R()*(k>.3f?k:.3f)};}
 if(kind==1)for(int i=0;i<120;i++){float y=powf(R(),1.1f),w=.46f-.3f*powf(y,.8f)+.05f*sinf(y*9);b[nb++]=(B){(R()*2-1)*w+.06f*sinf(y*5),.14f+y*.66f,(R()*2-1)*w*.8f,.08f+.08f*R()};}
 if(kind==2){for(int i=0;i<230;i++){float y=powf(R(),1.15f),w=.5f-.34f*powf(y,.7f)+.07f*sinf(y*11+1)+(y>.8f?(y-.8f)*.9f:0);b[nb++]=(B){(R()*2-1)*w-.05f+.05f*sinf(y*6),.1f+y*.68f,(R()*2-1)*w*.75f,.06f+.085f*R()};}
  for(int i=0;i<30;i++)b[nb++]=(B){.42f+R()*.3f,.1f+R()*.17f*(1-R()*.5f),(R()*2-1)*.25f,.05f+.05f*R()};}
 for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){float px=(x/(float)NX*2-1)*1.05f,py=y/(float)NY,pz=(z/(float)NZ*2-1)*.6f,v=0;
  if(kind<3){float s=-9;for(int i=0;i<nb;i++){float dx=px-b[i].x,dy=(py-b[i].y)*(1.f),dz=pz-b[i].z,d=1-sqrtf(dx*dx+dy*dy+dz*dz)/b[i].r;if(d>s)s=d;}
   if(kind==2&&py>.6f){float q=(py-.78f)/.075f,rx=.97f,e=1-sqrtf((px-.06f)*(px-.06f)/(rx*rx)+pz*pz/.27f+q*q*(.35f+.65f*fabsf(px)));e*=.5f;if(e>s)s=e;}
   if(s>-1.2f){float w=wor(px*7,py*7,pz*7+9,0),w2=wor(px*16,py*16,pz*16+3,0),w3=fbm(px*34,py*34,pz*34,3,0);float an=kind==2?ss(.68f,.78f,py):0;
    float er=(.62f-w)*.62f+(.5f-w2)*.34f+(w3-.5f)*.3f;er=er*(1-an)+an*((fbm(px*3.2f,py*16,pz*4,5,0)-.5f)*1.0f);v=s+er*.85f;v=cl(v*(an>.5f?2.2f:7.f))*(1-.72f*an);}
   float bs=kind==0?.15f:kind==1?.1f:.07f;v*=ss(bs-.012f,bs+.035f+.02f*fbm(px*9,0,pz*9,2,0),py);
  }else{ /* lenticulaire : piles de lentilles lisses */
   for(int i=0;i<3;i++){float cy=.34f+i*.145f,rx=.86f-i*.14f,q=(py-cy-.06f*(1-px*px))/(.062f),e=1-sqrtf(px*px/(rx*rx)+pz*pz/.2f+q*q);float t=cl(e*3.2f+(fbm(px*2.2f,py*26,pz*3,4,0)-.5f)*.5f);if(t>v)v=t;}v*=.6f;}
  D[I(x,y,z)]=v;}
 /* lumière : soleil en haut à gauche, vers l'observateur */
 float k=kind==3?.05f:.1f;float lx=-.55f,ly=.72f,lz=-.42f;
 for(int z=0;z<NZ;z+=2)for(int y=0;y<NY;y+=2)for(int x=0;x<NX;x+=2){float t=0,qx=x,qy=y,qz=z;for(int s=0;s<60;s++){qx+=lx*2.6f;qy+=ly*2.6f;qz+=lz*2.6f;if(qx<0||qy<0||qz<0||qx>=NX||qy>=NY||qz>=NZ)break;t+=D[I((int)qx,(int)qy,(int)qz)];}
  float T=.72f*expf(-t*k*1.5f)+.28f*expf(-t*k*.28f);for(int c=0;c<2;c++)for(int b2=0;b2<2;b2++)for(int a=0;a<2;a++)if(z+c<NZ&&y+b2<NY&&x+a<NX)L[I(x+a,y+b2,z+c)]=T;}
 unsigned char*o=malloc(NX*2*NY*2*4);
 for(int j=0;j<NY*2;j++)for(int i=0;i<NX*2;i++){float T=1,c[3]={0};float X=i*.5f,Y=(NY*2-1-j)*.5f;int x0=X,y0=Y,x1=x0+1<NX?x0+1:x0,y1=y0+1<NY?y0+1:y0;float fx=X-x0,fy=Y-y0;
  for(int z=0;z<NZ&&T>.01f;z++){
   #define BL(A) ((A[I(x0,y0,z)]*(1-fx)+A[I(x1,y0,z)]*fx)*(1-fy)+(A[I(x0,y1,z)]*(1-fx)+A[I(x1,y1,z)]*fx)*fy)
   float d=BL(D);if(d<.004f)continue;float l=BL(L),a=1-expf(-d*k*2.6f),h=Y/NY;float amb=.3f+.3f*h;if(kind==2)amb=.2f+.36f*h;
   float s0=amb*.86f+l*1.02f,s1=amb*.94f+l*1.0f,s2=amb*1.08f+l*.95f;c[0]+=T*a*s0;c[1]+=T*a*s1;c[2]+=T*a*s2;T*=1-a;}
  float al=1-T;unsigned char*p=o+(j*NX*2+i)*4;for(int q=0;q<3;q++)p[q]=255*cl(al>.001f?powf(c[q]/al,.9f)*.93f:1);p[3]=255*cl(al*1.02f);}
 save(dir,n,o,NX*2,NY*2);free(o);}
static void tile(const char*dir,const char*n,int k){int N=512;unsigned char*o=malloc(N*N*4);float*H=malloc(N*N*4);
 for(int j=0;j<N;j++)for(int i=0;i<N;i++){float u=i/(float)N,v=j/(float)N,a=0;
  float wx=fbm(u*4,v*4,50,4,4)-.5f,wy=fbm(u*4,v*4,70,4,4)-.5f;
  if(k==0)a=.78f+.3f*(fbm(u*3,v*3,1,6,3)-.5f);                                                  /* st : voile gris uniforme */
  if(k==1){float w=1-wor(u*7+wx*.6f,v*7+wy*.6f,3,7);a=ss(.22f,.62f,w+.35f*(fbm(u*14,v*14,5,5,14)-.5f));}         /* sc : gros galets soudés */
  if(k==2){float w=1-wor(u*18+wx*1.2f,v*18+wy*1.2f,4,18),m=ss(.28f,.5f,fbm(u*3,v*3,9,4,3));a=ss(.4f,.75f,w+.3f*(fbm(u*36,v*36,5,4,36)-.5f))*m*.92f;} /* ac */
  if(k==3)a=.6f+.34f*(fbm(u*2,v*8,11,6,2)-.5f);                                                  /* as : voile strié */
  if(k==4)a=.95f+.12f*(fbm(u*4,v*4,13,6,4)-.5f);                                                 /* ns : épais et sombre */
  if(k==5){float s=fbm(u*3+wx*.5f,v*28+wx*9,15,5,0)*0;float f=fbm(u*3+wy*.8f,(v*18+wx*5),15,6,0);(void)s;
    float f2=fbm((u-1)*3+wy*.8f,(v*18+wx*5),15,6,0),f3=fbm(u*3+wy*.8f,((v-1)*18+wx*5),15,6,0),f4=fbm((u-1)*3+wy*.8f,((v-1)*18+wx*5),15,6,0);
    float tu=ss(.75f,1,u),tv=ss(.75f,1,v);f=(f*(1-tu)+f2*tu)*(1-tv)+(f3*(1-tu)+f4*tu)*tv;
    a=ss(.5f,.86f,f)*ss(.34f,.62f,fbm(u*2,v*2,21,4,2))*.85f;}                                       /* ci : filaments */
  if(k==6){float w=1-wor(u*40+wx*3,v*40+wy*3,6,40),r=.5f+.5f*sinf((v*22+wx*2.2f)*6.2832f),m=ss(.4f,.62f,fbm(u*3,v*3,25,4,3));a=ss(.35f,.95f,w*.75f+r*.35f)*m*.62f;} /* cc */
  if(k==7)a=.3f+.2f*(fbm(u*3,v*10,29,6,0)*0+fbm(u*3,v*3,29,6,3)-.5f);                              /* cs : voile mince */
  H[j*N+i]=cl(a);}
 static const float base[8]={.74f,.97f,.99f,.8f,.5f,1.f,1.f,1.f},rel[8]={.05f,.34f,.2f,.06f,.1f,.04f,.05f,.02f};
 for(int j=0;j<N;j++)for(int i=0;i<N;i++){float a=H[j*N+i],s=(H[j*N+(i+3)%N]-H[j*N+(i+N-3)%N])+(H[((j+3)%N)*N+i]-H[((j+N-3)%N)*N+i]);
  float c=base[k]-rel[k]*.5f*a*(k==1||k==2)+rel[k]*s*1.1f;unsigned char*p=o+(j*N+i)*4;p[0]=255*cl(c*.985f);p[1]=255*cl(c*.995f);p[2]=255*cl(c*1.015f);p[3]=255*a;}
 save(dir,n,o,N,N);free(o);free(H);}
int main(int c,char**v){const char*d=c>1?v[1]:".";D=malloc(sizeof(float)*NX*NY*NZ);L=calloc((size_t)NX*NY*NZ,4);
 vol(d,"cu",0);vol(d,"tcu",1);vol(d,"cb",2);vol(d,"lent",3);
 const char*t[8]={"st","sc","ac","as","ns","ci","cc","cs"};for(int i=0;i<8;i++)tile(d,t[i],i);return 0;}
