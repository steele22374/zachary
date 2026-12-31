import {loadBike,starter,cyclist,extras} from './bike.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createLife,releaseSeconds,personModel} from './life.ts'
import {daySeconds,key,makeTile,newPerson,seed} from './town.ts'

test('residents agree across devices and keep their location through wardrobe changes',()=>{
  const scene=new Scene()
  const life=createLife(scene),other=createLife(new Scene())
  const w=seed()
  w.people={p0:w.people.p0,p1:w.people.p1}
  life.sync(w)
  other.sync(structuredClone(w))
  const activities=new Set<string>()
  for(let t=0;t<daySeconds;t+=3){
    const hour=24*t/daySeconds
    life.update(t,hour)
    const resident=life.people.get('p0')!
    activities.add(resident.userData.activity)
    if(t%15===0){
      other.update(t,hour)
      assert.deepEqual(other.people.get('p0')!.position,resident.position)
    }
    const {x,z}=resident.position
    assert.ok(x>=0&&x<32&&z>=0&&z<32)
  }
  assert.ok(activities.has('Sweet dreams'))
  assert.ok([...activities].some(a=>a.startsWith('Walking')))
  assert.ok([...activities].some(a=>a.startsWith('At work')))
  const old=life.people.get('p0')!
  life.update(191,24*191/daySeconds)
  const previousPosition=old.position.clone()
  w.people.p0.hairStyle=5
  life.sync(w)
  life.update(191,24*191/daySeconds)
  assert.deepEqual(life.people.get('p0')!.position,previousPosition)
  delete w.people.p1
  life.sync(w)
  assert.ok(!life.people.has('p1'))
  assert.notEqual(life.people.get('p0'),old)
  assert.equal(old.parent,null)
  life.dispose()
  other.dispose()
  assert.equal(scene.children.length,0)
})

test('a resident cannot cross a missing bridge on disconnected roads',()=>{
  const life=createLife(new Scene())
  const w={people:{p0:newPerson(0,key(4,16))},tiles:{
    [key(4,16)]:makeTile('Road'),[key(6,16)]:makeTile('Road'),
    [key(7,16)]:makeTile('Bakery'),
  }}
  life.sync(w)
  for(let hour=0;hour<24;hour++) {
    life.update(hour*daySeconds/24,hour)
    assert.ok(life.people.get('p0')!.position.x<4.5)
  }
  w.tiles[key(5,16)]=makeTile('Bridge')
  life.sync(w)
  let crossed=false
  for(let hour=0;hour<24;hour++){
    life.update(hour*daySeconds/24,hour)
    if(life.people.get('p0')!.position.x>5.5)crossed=true
  }
  assert.ok(crossed)
  life.dispose()
})

test('hunger follows the nearest connected food and tired neighbors go home',()=>{
  const life=createLife(new Scene())
  const w={people:{p0:newPerson(0,key(10,11))},tiles:{
    [key(10,10)]:makeTile('Road'),[key(11,10)]:makeTile('Road'),[key(12,10)]:makeTile('Road'),
    [key(10,11)]:makeTile('House'),[key(12,11)]:makeTile('Cafe'),[key(10,8)]:makeTile('Bakery'),
  }}
  function activities(){
    life.sync(w)
    const seen=new Set<string>()
    for(let t=0;t<daySeconds;t+=.25){
      life.update(t,24*t/daySeconds)
      const a=life.people.get('p0')!
      seen.add(a.userData.activity)
      if(a.userData.activity==='Sweet dreams')assert.ok(Math.abs(a.position.x-10)<.6)
    }
    return seen
  }
  const seen=activities()
  assert.ok(seen.has('Hungry · Cafe')&&seen.has('Eating · Cafe'))
  assert.ok(seen.has('Sleepy · Going home')&&seen.has('Sweet dreams'))
  assert.ok(!seen.has('Eating · Bakery'))
  w.tiles[key(12,11)]=makeTile('Park')
  assert.ok(activities().has('Eating at home'))
  life.dispose()
})

test('pets wait with their owners on sidewalks, including at crossroads',()=>{
  for(const roads of [[-32,32],[-1,1],[-32,1,32],[-32,-1,1,32]]){
    const scene=new Scene(),life=createLife(scene),home=key(10,10)
    const tiles=Object.fromEntries([0,...roads].map(d=>[home+d,makeTile('Road')]))
    for(let pet=1;pet<=6;pet++){
      const p=newPerson(pet,home)
      p.pet=pet
      life.sync({people:{[p.id]:p},tiles})
      life.update(0,0)
      const person=life.people.get(p.id)!.position
      const buddy=scene.children.find(g=>g.userData.person===p.id&&g!==life.people.get(p.id))!.position
      for(const position of [person,buddy]){
        const dx=Math.abs(position.x-10),dz=Math.abs(position.z-10)
        if(roads.includes(32))assert.ok(dx>.345)
        if(roads.includes(1))assert.ok(dz>.345)
      }
      assert.ok(person.distanceTo(buddy)>.2&&person.distanceTo(buddy)<.3)
    }
    life.dispose()
  }
})

test('directions use connected paths, allow redirection and show home arrivals',()=>{
  const w=seed(),life=createLife(new Scene())
  const home=key(8,10),cafe=key(14,10),island=key(17,10)
  w.tiles={[home]:makeTile('House'),[cafe]:makeTile('Cafe'),[island]:makeTile('Park'),[key(17,11)]:makeTile('Road')}
  for(let x=8;x<=14;x++)w.tiles[key(x,11)]=makeTile('Road')
  const p=newPerson(0,home)
  w.people={p0:p}
  life.sync(w)
  const t=(seconds:number)=>life.update(seconds,seconds*24/daySeconds)
  t(0)
  const resident=()=>life.people.get('p0')!
  assert.equal(resident().userData.inside,home)
  assert.equal(life.send('p0',island),false)
  assert.ok(life.send('p0',cafe))
  t(2)
  assert.equal(resident().userData.inside,null)
  assert.ok(resident().position.x>9&&resident().position.x<14)
  assert.ok(life.send('p0',home))
  t(6)
  assert.equal(resident().userData.inside,home)
  assert.ok(life.send('p0',cafe))
  t(12)
  assert.equal(resident().userData.activity,'At Cafe')
  assert.equal(resident().userData.inside,cafe)
  assert.equal(resident().visible,false)
  p.hairStyle=2
  life.sync(w)
  t(13)
  assert.equal(resident().userData.activity,'At Cafe')
  t(60)
  t(70)
  assert.equal(resident().userData.inside,home)
  life.dispose()
})

test('control waits for the player, leaves the building and releases back to the daily plan',()=>{
 const life=createLife(new Scene())
 const w=seed()
 w.people={p0:w.people.p0}
 life.sync(w)
 const update=(t:number)=>life.update(t,24*(t%daySeconds)/daySeconds)
 update(0)
 life.control('p0')
 update(1)
 const person=()=>life.people.get('p0')!
 const first=person().position.clone()
 update(300)
 assert.equal(person().position.x,first.x)
 assert.equal(person().position.z,first.z)
 const school=key(12,11)
 assert.ok(life.send('p0',school))
 update(345)
 assert.equal(person().userData.inside,school)
 update(500)
 assert.equal(person().userData.inside,school)
 life.leave()
 update(501)
 assert.equal(person().userData.inside,null)
 assert.ok(life.send('p0',w.people.p0.home))
 update(565)
 assert.equal(person().userData.inside,w.people.p0.home)
 life.control(null)
 update(567)
 assert.equal(person().userData.inside,w.people.p0.home)
 assert.equal(person().userData.released,true)
 update(daySeconds)
 assert.equal(person().userData.activity,'Sweet dreams')
 life.dispose()
})

test('release holds the neighbor and pet in place then walks away from that curb',()=>{
 const life=createLife(new Scene()),w=seed()
 w.people={p0:w.people.p0}
 life.sync(w)
 const update=(t:number)=>life.update(t,t/30)
 update(0)
 life.control('p0')
 update(1)
 assert.ok(life.send('p0',key(12,11)))
 update(40)
 life.leave()
 update(41)
 const actor=life.people.get('p0')!,pet=life.buddy('p0')!
 const start=actor.position.clone(),tail=pet.position.clone()
 life.control(null)
 update(41+releaseSeconds-.01)
 assert.ok(actor.visible&&pet.visible)
 assert.ok(actor.position.equals(start)&&pet.position.equals(tail))
 update(41+releaseSeconds+.05)
 assert.ok(actor.position.distanceTo(start)<.12)
 update(41+releaseSeconds+1)
 assert.ok(actor.position.distanceTo(start)>.3)
 life.dispose()
})

test('bike decorations survive saving and pedals move with distance',()=>{
 assert.deepEqual(loadBike('broken'),starter)
 for(const extra of extras){
   const paint={...starter,riding:true,extra,frame:'#ff4567'}
   assert.deepEqual(loadBike(JSON.stringify(paint)),paint)
   const child=personModel(newPerson(1,0)),bike=cyclist(child,paint)
   const leg=child.getObjectByName('leg1')!
   const start=leg.rotation.x
   bike.pedal(.3)
   assert.notEqual(leg.rotation.x,start)
 }
})
