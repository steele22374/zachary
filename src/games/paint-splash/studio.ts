import {stamps,isStamp,tapTarget,region,width,height,type Pen,type Point} from './paint'
import {allPages} from './pages'

function layer(canvas=document.createElement('canvas')){
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!
  ctx.lineCap=ctx.lineJoin='round'
  return ctx
}
async function image(src:string){
  const img=new Image()
  img.src=src
  await img.decode()
  return img
}
function paper(ctx:CanvasRenderingContext2D){
  ctx.fillStyle='white'
  ctx.fillRect(0,0,width,height)
}
const read=(ctx:CanvasRenderingContext2D)=>ctx.getImageData(0,0,width,height)
const index=({x,y}:Point)=>Math.floor(y)*width+Math.floor(x)

export function studio(canvas:HTMLCanvasElement,overlay:HTMLCanvasElement){
  const paint=layer(canvas),guide=layer(overlay),ink=layer(),mask=layer()
  let walls:Uint8Array|undefined
  let last:Point|undefined,pen:Pen|undefined
  const past:ImageData[]=[],future:ImageData[]=[]
  let before:ImageData|undefined
  function remember(frame=read(paint)){
    if(past.length>=20)past.shift()
    past.push(frame)
    future.length=0
  }
  async function load(page:string,src?:string){
    const design=allPages.find(p=>p.name===page)
    const [outline,drawing]=await Promise.all([design&&image(design.src),src&&image(src)])
    paper(paint)
    if(drawing)paint.drawImage(drawing,0,0)
    guide.clearRect(0,0,width,height)
    walls=undefined
    if(outline){
      guide.drawImage(outline,0,0)
      const data=read(guide)
      walls=new Uint8Array(width*height)
      for(let i=0;i<walls.length;i++){
        const offset=i*4
        const alpha=255-data.data[offset]
        walls[i]=alpha>=128?1:0
        data.data[offset]=38
        data.data[offset+1]=30
        data.data[offset+2]=65
        data.data[offset+3]=alpha
      }
      guide.putImageData(data,0,0)
    }
    past.length=future.length=0
  }
  function dab(p:Point){
    if(!pen||!last||pen.tool==='Fill')return
    const {tool,size,color,lock}=pen
    const clipped=!!walls&&lock
    const ctx=clipped?ink:paint
    const pad=size*2+4
    const x=Math.floor(Math.min(p.x,last.x)-pad),y=Math.floor(Math.min(p.y,last.y)-pad)
    const w=Math.ceil(Math.abs(last.x-p.x)+pad*2+2),h=Math.ceil(Math.abs(last.y-p.y)+pad*2+2)
    if(clipped)ctx.clearRect(x,y,w,h)
    ctx.strokeStyle=ctx.fillStyle=tool==='Eraser'?'white':color
    if(isStamp(tool)){
      ctx.save()
      ctx.translate(p.x,p.y)
      const scale=(size+16)/100
      ctx.scale(scale,scale)
      ctx.fill(new Path2D(stamps[tool]),'evenodd')
      ctx.restore()
    }else{
      ctx.lineWidth=size
      ctx.beginPath()
      ctx.moveTo(last.x,last.y)
      ctx.lineTo(p.x,p.y)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(p.x,p.y,size/2,0,Math.PI*2)
      ctx.fill()
      if(tool==='Splash'){
        for(let i=0;i<13;i++){
          const angle=Math.random()*Math.PI*2,r=size*(.38+Math.random()*1.25)
          ctx.beginPath()
          ctx.arc(p.x+Math.sin(angle)*r,p.y+Math.cos(angle)*r,size*(.04+.14*Math.random()),0,Math.PI*2)
          ctx.fill()
        }
      }
    }
    if(clipped){
      // Limit both the composite and the copy to this segment's dirty rectangle.
      ctx.save()
      ctx.beginPath()
      ctx.rect(x,y,w,h)
      ctx.clip()
      ctx.globalCompositeOperation='destination-in'
      ctx.drawImage(mask.canvas,0,0)
      ctx.restore()
      paint.drawImage(ctx.canvas,x,y,w,h,x,y,w,h)
    }
    last=p
  }
  function start(p:Point,brush:Pen&{guide:boolean}){
    const boundary=brush.guide&&(brush.tool==='Fill'||brush.lock)?walls:undefined
    const origin=boundary&&brush.tool==='Fill'?tapTarget(width,height,index(p),boundary):index(p)
    if(origin<0||boundary?.[origin])return false
    before=read(paint)
    if(brush.tool==='Fill'){
      const data=read(paint)
      const pixels=new Uint32Array(data.data.buffer)
      const selected=region(width,height,origin,boundary,boundary?undefined:pixels)
      const rgb=parseInt(brush.color.slice(1),16)
      for(let i=0;i<selected.length;i++)if(selected[i]){
        const j=i*4
        data.data[j]=rgb>>16
        data.data[j+1]=(rgb>>8)&255
        data.data[j+2]=rgb&255
      }
      paint.putImageData(data,0,0)
      return true
    }
    if(boundary){
      const selected=region(width,height,origin,boundary)
      const data=mask.createImageData(width,height)
      for(let i=0;i<selected.length;i++)data.data[i*4+3]=selected[i]*255
      mask.putImageData(data,0,0)
    }
    pen=brush
    last=p
    dab(p)
    return true
  }
  function picture(page:string,show:boolean,lock:boolean){
    const paintURL=canvas.toDataURL()
    if(!show)return {page,show,lock,paint:paintURL,preview:paintURL}
    const print=layer()
    print.drawImage(canvas,0,0)
    print.drawImage(overlay,0,0)
    return {page,show,lock,paint:paintURL,preview:print.canvas.toDataURL()}
  }
  return {load,start,dab,picture,
    end(){
      if(before)remember(before)
      before=last=pen=undefined
    },
    cancel(){
      if(before)paint.putImageData(before,0,0)
      before=last=pen=undefined
    },
    clear(){remember();paper(paint)},
    history(){return [!!past.length,!!future.length]},
    undo(redo=false){
      const destination=redo?past:future
      const next=(redo?future:past).pop()
      if(!next)return
      destination.push(read(paint))
      paint.putImageData(next,0,0)
    }
  }
}
