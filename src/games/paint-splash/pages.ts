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
const designs={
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
const gallery=(sets:Record<string,Record<string,string>>)=>Object.entries(sets).flatMap(([category,group])=>Object.entries(group).map(([name,art])=>({
  name,category,src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="720" viewBox="-300 -240 600 480"><rect x="-300" y="-240" width="600" height="480" fill="white"/><g stroke="black" fill="white" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`)
})))

// Keep retired templates available to drawings saved with their original outlines.
const firstEdition=gallery(designs)
const {Pets,Ocean,Magic,Treats,Explore,Patterns}=designs
const band=(y:number)=>shape(`M-300 ${y}q75 -64 150 0t150 0t150 0t150 0V240H-300Z`)
const rim=(x:number,y:number)=>oval(x,y,53)+oval(x,y,23)
const gems=repeat(3,i=>at(i*128-128,0,1,shape('M-47 0L0 -58 47 0 0 58Z')))
const mane=repeat(4,i=>at(-125+i*73,-66-i%2*15,1,shape('M-40 31L0 -54 40 31Z')))
// Fashion sketches
// Large panels, pockets and trim leave room for both tap fill and stamps.
const tee=shape('M-67 -177Q0 -112 67 -177L148 -149 239 -54 166 17 130 -21V182H-130V-21L-166 17 -239 -54 -148 -149Z')+
  line('M-97 -167Q0 -57 97 -167M-130 -21L-148 -149M130 -21L148 -149M-130 153H130')
const jacket=shape('M-61 -166L-143 -132 -243 102 -170 139 -129 46V188H129V46L170 139 243 102 143 -132 61 -166Z')+
  both(line('M129 46L143 -132M158 112L231 74'))+line('M-129 151H129')
const pockets=both(shape('M42 18H110V76L76 99L42 76Z')+line('M42 42H110'))
const denim=shape('M-127 -201H127L150 197H29L0 -52 -29 197H-150Z')+
  line('M-129 -164H129M0 -164V-63M29 -164V-110Q29 -85 0 -85')+oval(0,-182,10)+both(line('M62 -164Q67 -105 133 -104M26 169H148'))
const waist=rect(-120,-166,240,46,5)
const bodice=shape('M-75 -57L-108 -175L-51 -204Q0 -122 51 -204L108 -175L75 -57Z')
const sash=rect(-85,-72,170,33,9)
const skirt=shape('M-74 -48Q-161 -15 -217 157Q0 234 217 157Q161 -15 74 -48Z')
const puffs=both(oval(109,-138,57,54)+at(127,-99,1,rect(-44,-15,88,30),-27))
const collar=both(shape('M0 -117L61 -175L116 -147L66 -76Z'))
const ribbon=at(0,-52,.96,bow)
const laces=repeat(3,i=>at(-14+i*27,-53+i*23,1,rect(-29,-7,58,14,7),-41))
const boot=shape('M-133 -150H25V-39Q32 23 132 46Q191 64 172 129H-137Z')+
  rect(-142,110,322,38,13)+rect(-147,-172,181,46)+line('M-137 51Q-62 45 -50 110M70 110Q80 52 125 44')+laces
const bag=shape('M-89 -65V-121A89 89 0 0 1 89 -121V-65H54V-121A54 54 0 0 0 -54 -121V-65Z')+
  shape('M-157 -77H157L203 172Q0 206 -203 172Z')
const fashion={
  'Heart T-shirt':tee+at(0,21,1.6,heart)+both(line('M220 -74L149 -1')),
  'Patch jeans':denim+at(-79,51,.83,star)+at(77,5,.86,heart),
  'Ball gown':puffs+bodice+skirt+both(line('M34 -48Q54 89 130 182'))+line('M-206 125Q0 189 206 125')+sash+ribbon,
  'Cozy hoodie':jacket+shape('M-104 -148Q-121 -217 0 -217Q121 -217 104 -148L0 -82Z')+
    shape('M-82 -136Q0 -218 82 -136L0 -82Z')+both(line('M33 -103V-22')+oval(33,-20,9))+shape('M-67 24H67L105 90V120H-105V90Z'),
  'Pleated skirt':shape('M-120 -122H120L211 143Q0 205 -211 143Z')+both(line('M76 -122L133 162M24 -122L44 173'))+waist+at(0,-139,.92,bow),
  'Summer dress':shape('M-88 -28L-92 -199H-54V-130H54V-199H92L88 -28L182 159Q0 222 -182 159Z')+
    line('M-92 -130H92M-88 -42H88M-89 -25H89M-167 130Q0 196 167 130')+both(at(82,61,.74,bloom)),
  'Varsity jacket':jacket+collar+rect(-14,-117,28,305,0)+repeat(4,i=>oval(0,-79+65*i,9))+at(-73,-19,.82,star)+both(at(83,91,1,rect(-13,-40,26,80),-34)),
  'Cargo pants':denim+both(rect(53,-58,117,108,6)+rect(50,-59,122,38,5)+oval(111,-40,9)),
  'Fairy tutu':both(shape('M-55 -38Q-269 -238 -221 -60Q-202 16 -55 -38Z'))+bodice+
    shape('M-74 -48L-232 103L-165 90L-132 156L-54 124L0 181L54 124L132 156L165 90L232 103L74 -48Z')+
    both(line('M51 -45L165 90M21 -45L54 124'))+sash+at(0,-52,.68,star),
  'Striped sweater':jacket+rect(-74,-203,148,60,16)+line('M-136 -61H136M-131 12H131M-129 82H129')+
    both(line('M140 -65L183 -38M134 13L213 31')),
  'Overalls':shape('M-112 -90H112L140 206H27L0 16L-27 206H-140Z')+both(rect(62,-212,39,123,7))+
    rect(-111,-126,222,114,9)+both(oval(83,-105,12)+line('M24 175H137'))+shape('M-48 -101H48V-48L0 -29L-48 -48Z'),
  'Mermaid gown':bodice+shape('M-75 -58Q-118 1 -60 94L-177 182Q0 231 177 182L60 94Q118 1 75 -58Z')+
    line('M-60 94Q0 128 60 94M-90 10Q-45 60 0 10Q45 60 90 10')+sash+at(0,-121,.56,heart),
  'Soccer jersey':tee+both(line('M169 -126L217 -76M130 91H84V153M130 68H84V-46H134'))+
    shape('M-57 -53H57V-20L5 103H-41L14 -13H-57Z'),
  'Flared pants':shape('M-113 -197H113L98 41L174 201H28L0 -61L-28 201H-174L-98 41Z')+
    line('M-111 -151H111M-98 41H-11M11 41H98')+both(at(76,141,.63,bloom))+rect(-30,-196,60,45),
  'Party dress':puffs+bodice+skirt+line('M-144 17Q-72 111 0 29Q72 111 144 17M-186 79Q-94 179 0 90Q94 179 186 79')+sash+at(0,-55,.76,bloom),
  'Raincoat':shape('M-70 -154L-148 -105L-222 82L-159 105L-112 22L-154 192H154L112 22L159 105L222 82L148 -105L70 -154Z')+
    shape('M-101 -135Q0 -300 101 -135L0 -63Z')+line('M0 -63V192M-144 155H144')+pockets+repeat(3,i=>oval(20,-27+67*i,11)),
  'Sport shorts':shape('M-136 -108H136L182 127L31 147L0 19L-31 147L-182 127Z')+
    rect(-138,-153,276,46,5)+both(line('M103 -108L144 132M25 119L176 99'))+at(0,-101,.76,bow)+at(-74,37,.63,star),
  'Belted dress':bodice+shape('M-75 -55L-150 179H150L75 -55Z')+at(0,-49,.73,collar)+sash+rect(-26,-78,52,45)+pockets+line('M-141 150H141'),
  'High top sneaker':at(-16,0,1.19,boot,-6)+at(-116,-44,.72,star),
  'Roller skate':at(-15,-23,1,boot)+repeat(3,i=>at(-118+i*114,159,1,oval(0,0,35)+oval(0,0,13)))+at(-106,-61,.68,heart),
  'Handbag':bag+shape('M-157 -77H157L148 25Q0 139 -148 25Z')+at(0,57,.91,heart),
  'Backpack':rect(-55,-214,110,72,23)+both(rect(122,8,69,166,24))+rect(-148,-176,296,374,81)+rect(-107,27,214,132,29)+line('M-107 69H107')+at(0,-74,1.36,star),
  'Baseball cap':shape('M-201 69Q-194 -163 0 -163Q194 -163 201 69Z')+both(line('M0 -163Q136 -105 110 58'))+
    shape('M-201 69Q0 -4 201 69Q246 185 141 158Q0 112 -141 158Q-246 185 -201 69Z')+oval(0,-163,27,15)+at(0,-54,1.11,heart),
  'Winter hat':oval(0,-163,59)+shape('M-167 89Q-162 -131 0 -131Q162 -131 167 89Z')+line('M-145 -11H145M-118 -65H118')+rect(-181,78,362,94,27)+at(0,124,.79,star)
}
export const modern={
  Fashion:fashion,
  Animals:{
    'Longneck':garden+mane+shape('M-285 44Q-227 38 -189 -8Q-141 -89 -21 -45Q65 4 74 -130Q80 -207 165 -193Q266 -163 229 -109Q213 -78 141 -94L134 50V163H68V95H-79V163H-149L-154 84Q-246 92 -285 44Z')+oval(149,-152,14)+line('M173 -106Q201 -100 213 -131')+oval(-96,20,35)+oval(-7,48,24)+oval(81,19,26),
    'Snail':band(151)+shape('M-248 143Q-208 81 -75 69H84L123 -59Q137 -110 191 -85Q254 -52 194 22L167 128Q157 174 -248 143Z')+line('M137 -80L113 -157M192 -85L222 -175')+oval(113,-157,24)+oval(222,-175,24)+oval(117,-157,9)+oval(226,-175,9)+line('M147 -33Q165 -12 188 -41')+oval(-74,-15,146)+oval(-74,-15,95)+oval(-74,-15,43),
    'Sleeping fox':at(0,0,1,shape('M-218 18Q-126 -162 58 -72Q222 -124 251 51Q265 173 27 180Q-221 199 -218 18Z')+shape('M-204 18L-197 -178L-94 -97Q-60 -113 0 -87L98 -173L90 38Q-68 192 -204 18Z')+shape('M-204 18Q-104 -31 -60 81Q-10 -30 90 38Q-68 192 -204 18Z')+oval(-60,78,23,16)+line('M-166 9Q-144 38 -111 9M-13 9Q9 38 42 9')+shape('M220 -19Q270 218 -206 159Q-140 79 26 107Q167 107 220 -19Z')+line('M-62 103L-31 142L-76 166')),
    'Toucan':shape('M-300 165L300 107V150L-300 216Z')+at(165,116,1.48,leaf,-14)+shape('M-165 160L-208 214L-84 160Z')+oval(-85,0,117,151)+oval(-43,-9,72,125)+shape('M-19 -118Q226 -223 255 3L169 -48L-9 -12Z')+line('M118 -149Q174 -103 169 -48M-13 -62L169 -78')+oval(-56,-77,27)+oval(-50,-78,12)+shape('M-147 -14Q-27 14 -169 124Q-202 36 -147 -14Z'),
    'Bumblebee':both(at(0,0,1,oval(77,-87,63,113),22))+shape('M140 0L252 49L130 72Z')+oval(31,38,161,108)+line('M13 -70Q99 41 13 146M83 -64Q161 35 83 140')+oval(-118,16,92)+at(-127,8,.95,smile)+line('M-164 -64L-220 -118M-106 -76L-134 -156')+oval(-220,-118,18)+oval(-134,-156,18)+at(205,155,1,bloom),
    'Penguin':band(130)+both(at(142,25,1,oval(0,0,37,101),-25)+oval(87,168,72,33))+oval(0,-9,146,192)+shape('M0 -89C-94 -198 -160 -11 -97 98Q0 226 97 98C160 -11 94 -198 0 -89Z')+both(oval(48,-57,15,22))+shape('M-39 -25H39L0 14Z')+rect(-126,24,252,47,21)+rect(49,67,52,87),
    'Kitten':Pets.Kitten,'Bunny':Pets.Bunny
  },
  Ocean:{
    'Sandcastle':band(145)+both(rect(83,-61,134,211,0)+shape('M76 -36V-103H119V-71H177V-103H224V-36Z')+oval(151,37,26,40))+rect(-105,-123,210,274,0)+shape('M-116 -103V-172H-63V-140H-26V-172H26V-140H63V-172H116V-103Z')+shape('M-54 151V57A54 54 0 0 1 54 57V151Z')+oval(0,-58,24),
    'Lighthouse':at(-163,-104,.6,sun)+shape('M-109 147L-60 -104H60L109 147Z')+line('M-69 -58L67 -69M-83 16L78 -13M-97 92L91 51')+rect(-70,-181,140,76,0)+shape('M-99 -181L0 -225L99 -181Z')+oval(0,-144,26)+shape('M70 -173L300 -221V-63L70 -117Z')+band(119)+band(177),
    'Crab':both(line('M105 12Q204 -5 191 -78')+shape('M192 -48Q94 -93 153 -183L193 -118L244 -177Q294 -81 192 -48Z')+shape('M97 35Q196 0 235 86L124 69L196 172L88 100Z')+oval(60,-74,35)+oval(66,-78,14))+oval(0,42,152,92)+line('M-59 28Q0 111 59 28'),
    'Tropical fish':Ocean['Tropical fish'],'Pearl shell':Ocean['Pearl shell'],'Jellyfish':Ocean.Jellyfish,'Sea turtle':Ocean['Sea turtle'],'Whale':Ocean.Whale
  },
  Magic:{
    'Treasure chest':rect(-209,-168,418,315,64)+rect(-184,-135,368,147,31)+rect(-241,-37,482,214,22)+rect(-219,-10,438,159)+both(rect(135,-37,52,214,0))+rect(-62,0,124,112,20)+shape('M-21 92L-13 57A25 25 0 1 1 13 57L21 92Z')+at(-94,-77,.53,star)+at(94,-77,.53,star),
    'Flying carpet':sky+shape('M-263 -46Q-141 46 40 -80L267 59Q91 204 -61 119Z')+shape('M-178 -5Q-81 24 41 -47L196 58Q83 139 -46 91Z')+at(11,48,.65,gems)+repeat(4,i=>at(-241+i*46,-28+i*39,1,shape('M0 0L-46 10L-22 34Z'))),
    'Magic mirror':both(oval(166,144,38)+at(222,-91,.86,star))+oval(0,-11,174,206)+oval(0,-11,133,166)+shape('M-117 210L-85 158H85L117 210Z')+at(0,-184,.68,heart)+shape('M-82 -27L-21 -45L0 -111L21 -45L82 -27L21 -5L0 75L-21 -5Z'),
    'Unicorn':Magic.Unicorn,'Fairy castle':Magic['Fairy castle'],'Potion':Magic.Potion,'Baby dragon':Magic['Baby dragon'],'Mushroom cottage':Magic['Mushroom cottage']
  },
  Treats:{
    'Pizza slice':shape('M-226 -118Q0 -214 226 -118L0 210Z')+shape('M-225 -91Q0 -181 225 -91Q288 -112 236 -160Q0 -250 -236 -160Q-288 -112 -225 -91Z')+oval(0,82,33)+both(oval(103,-53,41))+oval(0,-49,30)+both(shape('M22 16L62 -2L76 20L38 39Z')),
    'Popsicle':rect(-35,58,70,157,31)+rect(-117,-207,234,330,72)+shape('M-117 -93V-135Q-117 -207 -45 -207H45Q117 -207 117 -135V-70Q78 -19 42 -70T-36 -70Q-79 -22 -117 -93Z')+line('M-117 50Q-63 10 0 50T117 50')+at(0,-14,1,smile),
    'Picnic burger':rect(-211,91,422,85,42)+rect(-230,39,460,72,32)+shape('M-213 10H216L127 96L51 35L-103 91Z')+rect(-201,-39,402,64,20)+shape('M-221 -13Q-221 -185 0 -185Q221 -185 221 -13Z')+both(oval(107,-86,22,10)+oval(52,-136,21,10))+oval(0,-63,22,10),
    'Wrapped candy':both(shape('M100 0L255 -111V111Z')+line('M126 0L255 39M126 0L255 -39'))+oval(0,0,141)+line('M-136 -37Q-39 -35 -39 -135M-134 44Q44 50 44 -134M-70 122Q129 89 124 -66M32 137Q121 68 138 26'),
    'Ice cream':Treats['Ice cream'],'Birthday cake':Treats['Birthday cake'],'Strawberry':Treats.Strawberry,'Boba tea':Treats['Boba tea']
  },
  Explore:{
    'Steam train':rect(-200,-155,154,221)+rect(-225,-184,198,40)+rect(-172,-114,98,86)+rect(102,-124,60,111)+rect(76,-155,112,42)+rect(-51,-41,246,133,27)+rect(-235,54,474,50)+rim(-146,119)+rim(0,119)+rim(146,119)+rect(-300,172,600,43,0),
    'Robot':rect(-88,34,176,131)+both(rect(111,53,68,117,28)+rect(22,149,75,65))+line('M0 -131V-195')+oval(0,-195,23)+rect(-137,-146,274,187,40)+both(oval(65,-77,32))+rect(-54,-22,108,33)+at(0,104,.89,heart),
    'Desert sunset':oval(53,-38,143)+line('M-83 -82H190M-89 -17H195')+band(54)+band(129)+shape('M-175 162V-1Q-254 -1 -254 -74Q-254 -118 -214 -98V-52H-175V-138Q-156 -183 -124 -138V-7H-93V-54Q-53 -88 -48 -48V5Q-48 44 -124 41V162Z')+band(192),
    'Rocket ship':Explore['Rocket ship'],'Hot air balloon':Explore['Hot air balloon'],'Race car':Explore['Race car'],'Sailboat':Explore.Sailboat,'Mountain camp':Explore['Mountain camp']
  },
  Patterns:{
    'Stained glass':line('M-300 -240L300 240M300 -240L-300 240M-300 0H300M0 -240V240')+shape('M-243 0L0 -199L243 0L0 199Z')+shape('M-126 -98H126V98H-126Z')+at(0,0,1.84,heart),
    'Pinwheel':rect(-14,0,28,222)+repeat(4,i=>at(0,0,1,shape('M0 0L-166 -165H0Q97 -78 0 0Z')+line('M0 -165V0'),i*90))+oval(0,0,39),
    'Flower pot':shape('M-124 58H124L87 204H-87Z')+rect(-146,36,292,56)+at(0,145,.85,heart)+both(at(0,20,2.2,leaf,16))+rect(-16,-95,32,131)+at(0,-101,2,bloom),
    'Beach ball':oval(0,0,202)+line('M-50 -40Q-80 -171 37 -198M-50 -40Q-6 -165 177 -97M-50 -40Q155 -56 170 109M-50 -40Q36 41 -4 202M-50 -40Q-81 151 -166 115M-50 -40Q-194 1 -185 -81')+oval(-50,-40,46),
    'Patchwork kite':line('M-51 142Q114 254 221 148')+at(155,180,.76,bow,-20)+shape('M-229 -59L-51 -212L127 -59L-51 148Z')+line('M-229 -59H127M-51 -212V148')+at(-51,-59,1.05,star),
    'Butterfly':Patterns.Butterfly,'Daisy wheel':Patterns['Daisy wheel'],'Rainbow':Patterns.Rainbow
  }
}
export const pages=gallery(modern)
export const allPages=[...pages,...firstEdition.filter(old=>!pages.some(p=>p.name===old.name))]
