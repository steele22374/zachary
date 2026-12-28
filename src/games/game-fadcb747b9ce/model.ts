import {flavors,type Treat} from './shop.ts'
export type Vec=[number,number,number]
export type Vertex={p:Vec,n:Vec,rgb:Vec}
export type Model={vertices:Vertex[],faces:number[],low:number,high:number}
const {sin,cos,PI}=Math, tau=2*PI
const add=(a:Vec,b:Vec):Vec=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const scale=(a:Vec,t:number):Vec=>[a[0]*t,a[1]*t,a[2]*t]
const polar=(a:number,y:number,r:number):Vec=>[sin(a)*r,y,cos(a)*r]
function vertex(p:Vec,n:Vec,color:string,k=1):Vertex{
  const hex=parseInt(color.slice(1),16)
  return {p,n,rgb:scale([hex>>16,hex>>8&255,hex&255],k)}
}

export function model(t:Treat):Model{
  const vertices:Vertex[]=[],faces:number[]=[]
  let low=0,high=0,seed=83
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  function surface(cols:number,rows:number,point:(u:number,v:number)=>Vertex){
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const v=point(i/cols,j/rows)
      low=Math.min(low,v.p[1])
      high=Math.max(high,v.p[1])
      if(i&&j){
        const d=vertices.length,b=d-cols-1
        faces.push(b-1,b,d,d,d-1,b-1)
      }
      vertices.push(v)
    }
  }
  function ball(c:Vec,r:number,color:string,detail=10,stretch:Vec=[1,1,1]){
    surface(detail,Math.ceil(detail/2),(u,v)=>{
      const b=(v-.5)*PI
      const n=polar(u*tau,sin(b),cos(b))
      return vertex(add(c,[n[0]*r*stretch[0],n[1]*r*stretch[1],n[2]*r*stretch[2]]),n,color)
    })
  }
  function tube(from:Vec,to:Vec,r:number,color:string){
    const d=add(to,scale(from,-1))
    const len=Math.hypot(...d)||1
    const [x,y,z]=scale(d,1/len)
    const a=Math.hypot(x,z)
    const side:Vec=a?[z/a,0,-x/a]:[1,0,0]
    const up:Vec=[y*side[2],z*side[0]-x*side[2],-y*side[0]]
    surface(7,1,(u,v)=>{
      const n=add(scale(side,cos(tau*u)),scale(up,sin(tau*u)))
      return vertex(add(add(from,scale(d,v)),scale(n,r)),n,color)
    })
    ball(from,r,color,6)
    ball(to,r,color,6)
  }
  const cone=t.base==='Cone', height=cone?2.14:1.28, rim=cone?.87:1.05, bottom=cone?.038:.78
  const slope=(rim-bottom)/height
  // A tapered waffle shell or a striped paper cup, with rolled edges.
  surface(144,cone?56:8,(u,v)=>{
    const a=u*tau
    const stripe=Math.floor(u*24)%2
    const lattice=Math.max(Math.cos(tau*(16*u+v*4)),Math.cos(tau*(16*u-v*4)))
    const ridge=cone?Math.max(0,lattice):0
    const r=bottom+(rim-bottom)*v+ridge*.021*v
    return vertex(polar(a,(v-1)*height,r),polar(a,-slope,1),cone?'#df883d':stripe?'#ff6384':'#fff1d2',cone?.78+ridge*.49:1)
  })
  surface(64,1,(u,v)=>vertex(polar(tau*u,-.01,rim*v),[0,1,0],cone?'#854322':'#ffc8cb'))
  for(const top of [true,false]){
    if(!top&&cone)continue
    surface(64,10,(u,v)=>{
      const a=u*tau,b=v*tau
      return vertex(polar(a,(top?0:-height)+sin(b)*.06,(top?rim:bottom)+cos(b)*.06),
        polar(a,sin(b),cos(b)),cone?'#ffb958':'#fff4e4')
    })
  }
  if(!cone){
    for(let i=0;i<7;i++){
      const a=i*tau/7
      ball(polar(a,-.64,.93),.17,'#ffcb39',12)
      ball(polar(a,-.64,1.04),.085,'#fffbe5')
    }
  }
  let top:Vec=[0,0,0],radius=1
  const rainbow=['#ff306b','#51d9ff','#ffdb23','#9742dd','#5be892']
  t.scoops.forEach((flavor,index)=>{
    const c:Vec=[.08*sin(index*4),.35+1.16*index,.05*cos(index*3)]
    const r=1-index*.055
    top=c
    radius=r
    const color=flavors[flavor][2]
    const ripple=(a:number,b:number)=>.022*sin(9*a+4*b)+.017*cos(5*a-13*b)+.014*sin(17*a-9*b)
    surface(64,36,(u,v)=>{
      const a=tau*u,b=PI*(v-.5)
      const n=polar(a,sin(b),cos(b))
      const k=ripple(a,b)*cos(b)
      const normal=add(n,polar(a+PI/2,.08*cos(19*b+3*a),.11*sin(a*9+4*b)*cos(b)))
      return vertex(add(c,scale(n,r*(1+k))),normal,color,(.966+rand()*.063)*(1+k*1.6))
    })
    // Irregular scallops along the scoop edge and little bits mixed into the ice cream.
    for(let j=0;j<17;j++){
      const a=j*tau/17
      ball(add(c,polar(a,-.31*r+rand()*.09,.84*r)),r*(.15+rand()*.072),color,12,[1,.82,1])
    }
    for(let j=0;j<48;j++){
      const a=rand()*tau,b=rand()*1.7-.32
      const p=add(c,scale(polar(a,sin(b),cos(b)),r*(.986+ripple(a,b)*cos(b))))
      ball(p,.024+rand()*.044,['#d79954','#61302a','#d63757','#452428','#663695','#ff7926'][flavor],7,[1,.78,1])
    }
  })
  function onTop(a:number,b:number,lift:number){
    return add(top,scale(polar(a,sin(b),cos(b)),radius+lift))
  }
  for(const id of t.toppings){
    if(id===0){
      for(let j=0;j<75;j++){
        const a=rand()*tau,b=.19+rand()*1.23
        tube(onTop(a,b,.036),onTop(a+.16,b+rand()*.18-.09,.042),.032,rainbow[j%5])
      }
    }
    if(id===1){
      const cherry=onTop(-.55,1.31,.18)
      ball(cherry,.27,'#ef1343',24,[1,.95,1])
      const mid=add(cherry,[.045,.41,-.09])
      tube(add(cherry,[0,.19,0]),mid,.024,'#644626')
      tube(mid,add(mid,[.2,.21,.02]),.023,'#644626')
      ball(add(mid,[-.08,.07,0]),.105,'#62bc49',12,[1.45,.56,.75])
    }
    if(id===2){
      surface(96,18,(u,v)=>{
        const a=tau*u,edge=.67+.09*sin(5*a)-.68*Math.pow((1+cos(9*a))/2,5)
        const b=edge+(PI/2-edge)*v
        return vertex(onTop(a,b,.052),polar(a,sin(b),cos(b)),'#632919')
      })
      for(let j=0;j<9;j++){
        const a=j*tau/9
        ball(onTop(a,.09*sin(5*a),.03),.082,'#632919')
      }
    }
    if(id===3){
      const cookie=onTop(2.03,.97,.14)
      ball(cookie,.405,'#e6a35a',28,[1,1,.38])
      for(let j=0;j<10;j++){
        const a=j*2.4,r=.09+j*.024
        for(const s of [-1,1])ball(add(cookie,[r*sin(a),r*cos(a),s*Math.sqrt(.405**2-r*r)*.38]),.052,'#562920')
      }
    }
    if(id===4||id===5)for(let j=0;j<6;j++){
      const a=tau*j/6+(id===4?0:PI/6)
      const p=onTop(a,.79+.13*sin(3*a+1),.11)
      if(id===4){
        ball(p,.165,'#4f53a7',14)
        ball(add(p,[0,.15,0]),.043,'#252452')
      }else{
        surface(14,5,(u,v)=>{
          const level=Math.round(v*5)
          const ring=[0,.109,.14,.14,.109,0][level]
          return vertex(add(p,polar(u*tau,[-.15,-.15,-.126,.126,.15,.15][level],ring)),
            polar(u*tau,[-1,-.8,0,0,.8,1][level],level===0||level===5?0:1),j%2?'#ffd9dc':'#fff7ed')
        })
      }
    }
  }
  return {vertices,faces,low,high}
}
