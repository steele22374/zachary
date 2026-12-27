// The same opaque SVG supplies the gallery preview and the coloring boundaries.
const oval=(x:number,y:number,r:number,h=r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}"/>`
const rect=(x:number,y:number,w:number,h:number,r=10)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
const shape=(d:string)=>`<path d="${d}"/>`
const line=(d:string)=>`<path fill="none" d="${d}"/>`
const at=(x:number,y:number,s:number,art:string,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${art}</g>`
const repeat=(n:number,draw:(i:number)=>string)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const both=(art:string)=>art+'<g transform="scale(-1 1)">'+art+'</g>'
const star=shape('M0 -45L14 -15 47 -11 23 12 29 44 0 29 -29 44 -23 12 -47 -11 -14 -15Z')
const heart=shape('M0 36C-98 -24 -22 -70 0 -30C22 -70 98 -24 0 36Z')
const eye=oval(0,0,12,16)+oval(-3,-5,5)
const smile=both(at(39,0,1,eye)+oval(60,22,14,8))+line('M-16 17Q0 41 16 17')
const bloom=repeat(8,i=>at(0,0,1,oval(0,-34,15,26),45*i))+oval(0,0,22)
const cloud=shape('M-77 20C-103 -11 -62 -39 -42 -24C-31 -75 31 -77 42 -25C84 -45 106 18 64 22Z')
const leaf=shape('M0 0Q-5 -54 58 -54Q62 0 0 0Z')+line('M0 0L38 -35')
const flowers=both(at(213,135,.83,bloom)+at(163,172,.48,leaf))
const hills=shape('M-300 107Q-150 37 0 114T300 94V240H-300Z')+shape('M-300 173Q-54 223 102 135Q202 77 300 127V240H-300Z')
const sky=at(-202,-139,.86,cloud)+at(202,-162,.76,cloud)
const sparkles=both(at(218,-144,.68,star)+at(244,-47,.32,star)+at(201,91,.45,star))
const bubbles=both(oval(196,-70,23)+oval(234,-133,13)+oval(250,55,32)+oval(201,115,10))
const bow=shape('M0 0Q-80 -67 -60 15Q-56 48 0 10Q56 48 60 15Q80 -67 0 0Z')+oval(0,3,16)
const paws=both(oval(82,155,48,37)+line('M65 188V171M91 191V173'))
const body=oval(0,88,112,93)+oval(0,106,66,61)+paws
const snout=oval(0,24,47,34)+oval(0,11,17,10)+line('M0 21V29Q-14 47 -25 29M0 29Q14 47 25 29')
const pet=(ears:string,face:string,extra='')=>hills+body+ears+oval(0,-33,136,114)+at(0,-35,1.3,smile)+face+extra+flowers
const round=both(oval(99,-125,49)+oval(99,-125,29))
const ears=both(shape('M52 -129L135 -179L120 -50Z')+shape('M85 -123L120 -151L110 -92Z'))
const whiskers=both(line('M78 -12L165 -30M79 2L172 7M74 15L149 44'))
const horn=shape('M-27 -115L0 -219 27 -115Z')+line('M-18 -151L14 -166M-10 -181L7 -190')
const crown=shape('M-76 -118L-93 -183L-36 -153L0 -205L36 -153L93 -183L76 -118Z')+at(0,-145,.35,heart)
const wings=both(shape('M0 5C-267 -397 -314 68 -102 28C-328 124 -75 326 0 49Z')+oval(135,-63,41)+oval(129,99,29)+at(74,-14,.53,heart))
const feelers=both(line('M14 -56Q34 -150 64 -169')+oval(64,-169,14))

const sea=shape('M-300 165Q-123 94 0 168T300 133V240H-300Z')+bubbles+both(at(215,165,.79,star))
const shell=repeat(7,i=>at(0,73,1,oval(0,-102,37,101),i*23-69))+shape('M-164 44Q0 97 164 44Q122 168 0 159Q-122 168 -164 44Z')
const tentacles=repeat(6,i=>at(-145+i*58,32,1,shape('M-25 0Q-51 49 -19 91C17 143 -33 159 -28 112Q-64 127 -45 157C-2 202 57 154 26 80Q7 46 28 0Z')))
const wheels=both(oval(115,105,47)+oval(115,105,24))
const door=rect(-37,60,74,106,32)+oval(17,121,6)
const windowArt=rect(-32,-32,64,64)+line('M0 -32V32M-32 0H32')
const house=rect(-145,-49,290,216)+shape('M-188 -39L0 -194 188 -39Z')+both(at(88,44,1,windowArt))+door+at(0,-94,.67,heart)
const frosting=shape('M-151 -33Q-123 -72 -62 -50T43 -50T151 -33V10Q132 55 103 14T47 16T-9 13T-65 11T-121 15Q-155 39 -151 -33Z')
const cherry=oval(0,0,28)+line('M0 -24Q3 -69 34 -72')+at(10,-56,.64,leaf,58)
const sprinkles=repeat(7,i=>at(-108+i*36,-27+i%2*23,1,rect(-6,-12,12,24,6),i%2?35:-26))
const sun=repeat(12,i=>at(0,0,1,shape('M-19 -111L0 -165 19 -111Z'),i*30))+oval(0,0,109)+smile
const tree=rect(-19,0,38,158)+shape('M-91 54L-50 -12H-82L-38 -69H-65L0 -173L65 -69H38L82 -12H50L91 54Z')
const rocket=both(shape('M44 30Q125 45 118 148L54 115Z'))+shape('M-50 112Q-91 -100 0 -182Q91 -100 50 112Z')+line('M-51 -96H51M-56 82H56')+oval(0,-22,40)+oval(0,-22,30)+shape('M-37 112Q-55 153 0 201Q55 153 37 112Z')
const planet=oval(0,0,130)+line('M-121 -49Q0 4 121 -49M-117 57Q0 110 117 57')+shape('M-129 -13C-340 26 340 26 129 -13C489 51 -489 51 -129 -13Z')
const garden=hills+sky
const fish=shape('M80 0L204 -98Q169 0 204 98Z')+oval(-31,0,149,100)+line('M-78 -95Q-1 0 -78 95M7 -97Q75 0 7 97')+at(-117,-22,1,eye)+line('M-171 19Q-151 49 -128 15')
const cone=shape('M-108 5L0 208L108 5Z')+line('M-75 66L75 66M-43 126L43 126M0 6L56 102M-60 5L25 156M60 5L-25 156M0 6L-56 102')
const cake=rect(-151,-46,302,182,15)+frosting+sprinkles+at(0,69,1,smile)
const balloon=oval(0,-49,125,137)+oval(0,-49,71,137)+line('M-41 81L-39 132M41 81L39 132')+rect(-51,130,102,65)+at(0,-49,.94,heart)
const ring=(n:number,r:number,s:number,art:string)=>repeat(n,i=>at(0,0,1,at(0,-r,s,art),360*i/n))
const medallion=(n:number,art:string,center:string)=>oval(0,0,219)+oval(0,0,208)+ring(n,158,Math.min(.93,8/n),art)+oval(0,0,99)+ring(8,70,.42,oval(0,0,26,44))+at(0,0,.87,center)
export const designs={
  Pets:{
    'Kitten':pet(ears,whiskers+snout,at(82,-129,.78,bow)),
    'Puppy':pet('',snout,both(at(130,-52,1,oval(0,0,42,88),-12))+at(0,95,.85,bow)),
    'Bunny':pet(both(oval(62,-145,38,84)+oval(62,-145,21,67)),snout,at(-85,-113,.55,bloom)),
    'Teddy bear':pet(round,snout,at(0,107,.93,heart)),
    'Crowned lion':pet(at(0,-22,1,ring(13,120,.88,oval(0,-28,47,55))),snout,crown),
    'Panda':pet(round,both(oval(56,-36,34,44)+at(56,-36,1,eye))+snout),
    'Little pig':pet(both(shape('M64 -126Q172 -193 117 -47Z')),oval(0,12,61,40)+both(oval(23,11,10,14))),
    'Stripey tiger':pet(round,whiskers+snout+both(shape('M132 -57L89 -68L124 -83Z')+shape('M46 -140L28 -91L16 -146Z'))+shape('M-15 -146L0 -73L15 -146Z'))
  },
  Ocean:{
    'Tropical fish':sea+fish,
    'Pearl shell':sea+shell+oval(0,-2,55)+at(0,-7,.7,smile),
    'Jellyfish':sea+tentacles+shape('M-170 60C-170 -236 170 -236 170 60Q138 94 103 60T35 60T-33 60T-101 60T-170 60Z')+smile+both(oval(78,-90,14)),
    'Baby octopus':sea+at(0,-14,.89,tentacles)+oval(0,-43,137,110)+at(0,-47,1.3,smile)+at(83,-127,.64,bow),
    'Starfish':sea+at(0,-12,3.9,star)+smile+ring(5,105,.76,oval(0,0,15)),
    'Sea turtle':sea+both(oval(111,-26,65,37)+oval(86,106,47,34))+oval(0,22,118,125)+ring(6,76,.87,oval(0,0,38))+oval(0,20,45)+oval(0,-111,80,60)+at(0,-117,.84,smile),
    'Submarine':sea+rect(-22,-150,45,117)+rect(-22,-154,87,37)+shape('M117 12L215 -58V96Z')+rect(-184,-65,352,170,85)+repeat(3,i=>at(94*i-101,16,1,oval(0,0,38)+oval(0,0,28))),
    'Whale':sea+shape('M134 49Q236 38 229 -56Q185 -62 159 -23Q144 -82 90 -67Z')+oval(-29,15,166,110)+line('M-194 24Q-129 119 130 48')+at(-103,-9,1,eye)+at(-37,-91,.85,shape('M-13 0Q-22 -56 -82 -52C-127 -109 -22 -125 0 -65C22 -125 127 -109 82 -52Q22 -56 13 0Z'))
  },
  Magic:{
    'Unicorn':sparkles+pet(ears,snout,horn+both(at(56,-131,.57,bloom))),
    'Fairy castle':garden+both(rect(92,-91,99,258)+shape('M73 -91L142 -198L211 -91Z')+at(142,-31,.74,windowArt))+at(0,27,.85,house),
    'Magic wand':sparkles+at(0,0,1,rect(-16,-34,32,253)+at(0,-85,2.6,star)+at(0,-70,.83,heart)+at(0,33,1,bow),33),
    'Royal crown':sparkles+shape('M-152 118L-203 -114L-88 -39L0 -168L88 -39L203 -114L152 118Z')+rect(-157,85,314,55)+at(0,8,1.36,heart)+both(oval(111,26,21)+oval(203,-114,18))+oval(0,-168,20),
    'Baby dragon':sparkles+at(0,14,.92,wings)+body+both(at(60,-39,.77,horn,12))+oval(0,-44,124,108)+at(0,-55,1.2,smile)+both(oval(19,-27,5)),
    'Wizard hat':sparkles+oval(0,106,211,66)+shape('M-137 105Q-80 -163 98 -182L53 -95L137 105Q0 155 -137 105Z')+line('M-118 40Q0 84 110 40')+at(0,-19,.85,star)+at(0,93,.64,heart),
    'Potion':sparkles+rect(-45,-203,90,83)+shape('M-54 -150H54V-67C246 74 117 189 0 189C-117 189 -246 74 -54 -67Z')+line('M-134 19Q-80 -21 0 19T134 19')+at(0,93,1.26,heart)+oval(53,-13,16)+oval(-15,-48,13),
    'Mushroom cottage':garden+rect(-114,-43,228,211,54)+shape('M-196 -32Q0 -331 196 -32Q0 14 -196 -32Z')+oval(0,-99,39)+both(oval(104,-61,24)+at(74,47,.65,windowArt))+door+flowers
  },
  Treats:{
    'Ice cream':sparkles+cone+oval(0,-48,118,104)+at(0,-42,1,smile)+at(0,-150,.81,cherry),
    'Birthday cake':sparkles+repeat(3,i=>at(i*85-85,-123,1,rect(-13,0,26,84)+shape('M0 0Q-33 -15 0 -60Q33 -15 0 0Z')))+cake+rect(-192,136,384,29),
    'Cupcake':sparkles+shape('M-138 15H138L93 169H-93Z')+repeat(5,i=>line(`M${(i-2)*49} 19L${(i-2)*33} 167`))+oval(0,-10,148,65)+oval(0,-70,111,53)+at(0,-136,.85,cherry)+smile,
    'Donut':sparkles+oval(0,0,176)+oval(0,-10,157,144)+oval(0,-10,62)+ring(12,105,1,rect(-8,-20,16,40)),
    'Strawberry':flowers+shape('M0 199C-303 -33 -113 -198 0 -118C113 -198 303 -33 0 199Z')+shape('M0 -95L-112 -63L-51 -129L-91 -167L-11 -147L0 -215L19 -145L94 -172L57 -119L111 -65Z')+smile+both(oval(88,-21,7,13)+oval(61,79,7,13))+oval(0,124,7,13),
    'Candy apple':sparkles+rect(-13,-206,26,155)+oval(0,26,139,145)+at(0,-26,.92,frosting)+at(0,53,1,smile)+at(0,-114,.87,bow),
    'Lollipop':sparkles+rect(-12,39,24,176)+oval(0,-70,133)+at(0,-70,1,ring(10,77,1,oval(0,0,23,54))+oval(0,0,23))+at(0,99,1,bow),
    'Boba tea':bubbles+at(43,-123,1,rect(-15,-97,30,155),23)+shape('M-116 -99H116L86 173H-86Z')+rect(-128,-114,256,34)+line('M-110 -41Q-55 -74 0 -41T110 -41')+smile+repeat(5,i=>oval(-65+32*i,138-i%2*34,16))
  },
  Explore:{
    'Rocket ship':sparkles+rocket,
    'Ringed planet':sparkles+at(0,0,1,planet,-20),
    'Happy sun':sky+sun+flowers,
    'Hot air balloon':garden+balloon,
    'Race car':garden+shape('M-160 61L-96 -47H68L135 41Z')+line('M-17 -47V49')+rect(-218,28,436,83,33)+wheels+at(0,66,.69,star),
    'Pine forest':garden+both(at(146,6,1,tree))+at(0,32,1.17,tree)+at(62,-173,.32,sun),
    'Sailboat':sky+shape('M-201 69H201L121 172H-113Z')+rect(-13,-195,26,265)+shape('M-13 -174L-174 43H-13ZM13 -137L157 43H13Z')+at(-58,5,.47,star)+shape('M-300 155Q-225 103 -150 155T0 155T150 155T300 155V240H-300Z'),
    'Mountain camp':sky+shape('M-300 98L-116 -138L-27 -53L78 -195L300 100Z')+line('M-171 -68L-116 -40L-69 -93M19 -115L78 -86L135 -119')+hills+shape('M-171 173L-35 -46H75L202 173Z')+line('M-35 -46L85 173')+shape('M-110 173L-41 56L25 173Z')
  },
  Patterns:{
    'Butterfly':wings+feelers+oval(0,48,33,104)+line('M-33 48H33M-29 98H29')+oval(0,-49,58)+at(0,-58,.73,smile),
    'Daisy wheel':medallion(8,bloom,heart),
    'Star wheel':medallion(10,star,star),
    'Heart wreath':medallion(12,heart,bloom),
    'Lotus':ring(16,130,1,oval(0,0,25,91))+ring(8,75,1,oval(0,0,28,54))+bloom,
    'Garden stars':repeat(5,i=>repeat(6,j=>at(-235+94*j,-178+i*89,.71,(i+j)%2?bloom:star))),
    'Love quilt':repeat(4,i=>repeat(5,j=>at(-220+110*j,-165+110*i,1,rect(-55,-55,110,110,0)+((i+j)%2?heart:at(0,0,.76,bloom))))),
    'Rainbow':repeat(6,i=>shape(`M-${251-i*34} 86A${251-i*34} ${251-i*34} 0 0 1 ${251-i*34} 86Z`))+both(at(170,101,1.3,cloud)+at(101,172,.58,heart))+at(0,106,.7,star)
  }
}
export const pages=Object.entries(designs).flatMap(([category,group])=>Object.entries(group).map(([name,art])=>({
  name,category,src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="720" viewBox="-300 -240 600 480"><rect x="-300" y="-240" width="600" height="480" fill="white"/><g stroke="black" fill="white" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`)
})))
