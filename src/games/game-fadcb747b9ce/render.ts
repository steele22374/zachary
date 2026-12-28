import type {Model} from './model.ts'

// Orthographic projection with a depth buffer so overlapping scoops and
// toppings hide one another from the correct side, even without WebGL.
export function renderer(mesh:Model,width:number,height:number){
  const {vertices,faces,low,high}=mesh
  const depth=new Float32Array(width*height)
  const data=new Uint8ClampedArray(width*height*4)
  const screen=new Float32Array(vertices.length*6)
  const zoom=Math.min(width*.406,height/(high-low+.58),height*.32)
  return function paint(angle:number){
    depth.fill(-Infinity)
    data.fill(0)
    const c=Math.cos(angle),s=Math.sin(angle),tilt=.245,up=Math.sqrt(1-tilt*tilt)
    for(let i=0;i<vertices.length;i++){
      const {p,n,rgb}=vertices[i],j=i*6
      const x=p[0]*c+p[2]*s,z=p[2]*c-p[0]*s,y=p[1]-low
      screen[j]=width/2+x*zoom
      screen[j+1]=height-zoom*(y*up-z*tilt+.29)
      screen[j+2]=z*up+y*tilt
      const nx=n[0]*c+n[2]*s,nz=n[2]*c-n[0]*s
      const light=-.54*nx+.7*n[1]+.46*nz
      const diffuse=.68+.42*Math.max(0,light)+.09*n[1]
      const spec=Math.min(1,Math.max(0,-.29*nx+.52*n[1]+.795*nz))
      const glow=48*spec**28+14*Math.max(0,1-Math.abs(nz))**3
      screen[j+3]=rgb[0]*diffuse+glow
      screen[j+4]=rgb[1]*diffuse+glow
      screen[j+5]=rgb[2]*diffuse+glow+6
    }
    const v=screen
    for(let f=0;f<faces.length;f+=3){
      const a=faces[f]*6,b=faces[f+1]*6,d=faces[f+2]*6
      const x=v[a],y=v[a+1],bx=v[b]-x,by=v[b+1]-y,dx=v[d]-x,dy=v[d+1]-y
      const area=bx*dy-by*dx
      if(Math.abs(area)<.001)continue
      const left=Math.max(0,Math.ceil(Math.min(x,v[b],v[d]))),right=Math.min(width-1,Math.floor(Math.max(x,v[b],v[d])))
      const first=Math.max(0,Math.ceil(Math.min(y,v[b+1],v[d+1]))),last=Math.min(height-1,Math.floor(Math.max(y,v[b+1],v[d+1])))
      for(let py=first;py<=last;py++)for(let px=left;px<=right;px++){
        const u=((px-x)*dy-(py-y)*dx)/area,w=((py-y)*bx-(px-x)*by)/area,h=1-u-w
        if(u<-.0001||w<-.0001||h<-.0001)continue
        const index=py*width+px,z=h*v[a+2]+u*v[b+2]+w*v[d+2]
        if(z<=depth[index])continue
        depth[index]=z
        for(let k=0;k<3;k++)data[index*4+k]=h*v[a+3+k]+u*v[b+3+k]+w*v[d+3+k]
        data[index*4+3]=255
      }
    }
    return data
  }
}
