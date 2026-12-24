// Analogies by logic. Written for SSAT Genius; the order and weights come from sorting the 60 analogies in the official guide.
// LINKS: id | family | name | sentence (A and B stand for the pair) | links never offered as wrong answers beside it (they could also fit)
// Every pair must fit its own sentence, in that order.
window.ANALOGIES = {
  families: [
    ['degree', 'Stronger or weaker', 'Same idea, different strength. Ask which one is stronger, and keep the order.', 16],
    ['use', 'What it is for', 'A thing and its job, its user, or what it stops.', 10],
    ['same', 'Same meaning', 'Two words for one thing. Check that neither is stronger.', 7],
    ['part', 'Parts, groups and kinds', 'Is it a piece of B, a member of B, or a type of B?', 8],
    ['trait', 'What it is like', 'A quality B always has, or something that can’t be done to it.', 5],
    ['opp', 'Opposites', 'The two pull in opposite directions.', 4],
    ['make', 'Makes or causes', 'One produces the other. Ask which comes first.', 4],
    ['people', 'People', 'What the person is, lacks, studies, makes or leads.', 3],
    ['act', 'Actions', 'How it is done, what it shows, or what it does to the other word.', 3],
    ['world', 'Animals and symbols', 'Facts you either know or don’t: young, homes, symbols.', 0]
  ],
  links: `
up|degree|mild to strong|B is a much stronger form of A|way,big
like:adore, warm:scorching, damp:drenched, annoyed:enraged, sad:devastated, hungry:ravenous, surprised:astounded, tired:exhausted, dislike:loathe, ask:demand, cold:frigid, pleased:ecstatic, afraid:terrified, bad:atrocious
down|degree|strong to mild|A is a much stronger form of B|way,big
hilarious:amusing, gale:breeze, sob:whimper, famished:hungry, deluge:shower, obsession:interest, boiling:warm, filthy:dirty, agony:discomfort, crave:want, shatter:crack, torrent:trickle, despise:dislike, brilliant:bright
big|degree|small to huge|a B is a very large A|up,down,way,kind,member
wave:tsunami, hill:mountain, village:metropolis, fire:inferno, snowfall:blizzard, stream:river, boat:ocean liner, meal:feast, rock:boulder, crack:chasm, house:mansion, puddle:lake
job|use|tool to its job|you use a A to B|measure,guard,hold,way,effect
broom:sweep, scissors:cut, needle:sew, shovel:dig, oven:bake, pen:write, eraser:remove, soap:wash, key:unlock, sieve:strain, whetstone:sharpen, anchor:moor
user|use|tool to the person who uses it|a A is the tool of a B|part,work
gavel:judge, scalpel:surgeon, palette:painter, trowel:mason, wrench:mechanic, stethoscope:doctor, plow:farmer, baton:conductor, whisk:baker, anvil:blacksmith, awl:cobbler, loom:weaver
measure|use|instrument to what it measures|a A measures B|job,guard
odometer:distance, thermometer:temperature, barometer:air pressure, scale:weight, ruler:length, clock:time, speedometer:speed, altimeter:height, protractor:angles, seismograph:earthquakes
guard|use|thing to what it stops|a A protects you against B|job,measure,opp,lack,cause,undo
umbrella:rain, helmet:head injury, sunscreen:sunburn, vaccine:disease, dam:floods, lock:theft, muffler:noise, antidote:poison, coat:cold, moat:invaders, fence:trespassers, insulation:heat loss
hold|use|container to what it holds|a A holds a B|job,cover,part,member
quiver:arrows, wallet:money, silo:grain, vase:flowers, reservoir:water, thermos:hot drinks, garage:car, sheath:sword, pantry:food, album:photographs, hangar:airplanes, vault:valuables
syn|same|same meaning|A means almost the same as B|up,down,kind,pqual,trait,way,big
candid:frank, brave:courageous, begin:commence, rich:affluent, docile:obedient, lucid:clear, futile:useless, brief:concise, novice:beginner, repeal:cancel, garrulous:talkative, frugal:thrifty, vanquish:defeat, mend:repair, genuine:authentic, peculiar:odd
part|part|part to whole|a A is one part of a B|member,cover,kind,made,hold,peak
sleeve:shirt, chapter:novel, stanza:poem, spoke:wheel, petal:flower, rung:ladder, act:play, hull:ship, keel:boat, lens:camera, branch:tree, pane:window
member|part|member to group|a A is one of many in a B|part,kind,hold,big,leader
wolf:pack, sailor:crew, star:constellation, soldier:regiment, ship:fleet, singer:choir, bee:swarm, juror:jury, tree:forest, cow:herd, island:archipelago, poem:anthology
kind|part|kind to class|a A is a type of B|member,part,big,syn,young
waltz:dance, sonnet:poem, oak:tree, violin:instrument, ruby:gem, copper:metal, trout:fish, sofa:furniture, thyme:herb, biology:science, hexagon:shape, cobra:snake
cover|part|outer covering to thing|a A is the outer covering of a B|part,hold,guard
peel:banana, bark:tree, shell:egg, crust:bread, husk:corn, rind:melon, fur:rabbit, lid:pot, skin:grape, wool:sheep, envelope:letter
peak|part|top or end to thing|the A comes at the top or end of a B|part,cover,member
summit:mountain, crest:wave, climax:story, roof:building, epilogue:novel, finale:show, dessert:dinner, caboose:train, dusk:day, encore:concert
trait|trait|thing to its quality|a A is always B|syn,pqual,feel,cause
desert:arid, feather:light, glacier:cold, glass:brittle, rubber:elastic, lead:heavy, silk:smooth, labyrinth:confusing, lemon:sour, sponge:absorbent, razor:sharp, marsh:soggy
cant|trait|quality to what can’t be done|if something is A, you can’t B it|lack,plack,opp,can
indelible:erase, invincible:defeat, illegible:read, inaudible:hear, invisible:see, inflexible:bend, immovable:shift, inedible:eat, incurable:heal, unforgettable:forget, inexplicable:explain, irreparable:fix
can|trait|quality to what can be done|if something is A, you can easily B it|cant,cause,effect
flammable:burn, fragile:break, portable:carry, legible:read, soluble:dissolve, edible:eat, malleable:shape, navigable:sail, audible:hear, visible:see, flexible:bend, washable:clean
opp|opp|opposites|A is the opposite of B|lack,plack,cant,feel,guard,young
conceal:reveal, scarce:plentiful, ascend:descend, praise:criticize, expand:contract, ancient:modern, generous:stingy, humble:arrogant, hinder:assist, timid:bold, rural:urban, transparent:opaque, victory:defeat, permanent:temporary, chaos:order, extravagant:frugal
lack|opp|condition to what is missing|A is a lack of B|opp,plack,cant
famine:food, drought:water, darkness:light, silence:sound, poverty:money, ignorance:knowledge, anarchy:order, vacuum:air, apathy:interest, boredom:excitement, insomnia:sleep, shade:sunlight
made|make|material to product|you use a A to make a B|cause,part,young,trait,maker
flour:bread, clay:pottery, cream:butter, wood:paper, wool:yarn, leather:shoes, cocoa:chocolate, sand:glass, milk:cheese, thread:cloth, brick:wall, denim:jeans
cause|make|cause to effect|a A causes B|made,trait,feel,young,effect,maker,syn
friction:heat, virus:illness, joke:laughter, exercise:fitness, carelessness:accidents, earthquake:destruction, practice:improvement, insult:offense, fire:smoke, overeating:indigestion, tragedy:grief, danger:fear
maker|make|person to what they make|a B is the work of a A|cause,study,leader
sculptor:statue, playwright:play, composer:symphony, chef:meal, baker:bread, architect:blueprint, novelist:story, cartographer:map, tailor:suit, potter:vase, poet:sonnet, carpenter:cabinet
pqual|people|person to their quality|a A is known for B|plack,trait,study,syn
sage:wisdom, miser:greed, hero:courage, athlete:strength, genius:intelligence, saint:goodness, optimist:hope, diplomat:tact, acrobat:agility, daredevil:recklessness, chatterbox:talkativeness, braggart:boasting
plack|people|person to what they lack|a A has no B|pqual,opp,lack,cant
traitor:loyalty, coward:courage, liar:honesty, fool:wisdom, pauper:money, novice:experience, hermit:company, tyrant:mercy, ingrate:gratitude, weakling:strength, glutton:self-control, orphan:parents
study|people|expert to subject|a A studies B|maker,pqual,leader
entomologist:insects, astronomer:stars, geologist:rocks, botanist:plants, linguist:languages, historian:the past, zoologist:animals, cardiologist:the heart, economist:money, meteorologist:weather, dermatologist:skin, archaeologist:ruins
leader|people|leader to the led|a A leads a B|member,study,maker
captain:team, monarch:kingdom, principal:school, conductor:orchestra, mayor:city, shepherd:flock, admiral:navy, foreman:workers, chef:kitchen staff, governor:state, general:army, editor:newspaper
work|people|person to workplace|a A works in a B|leader,user,home
judge:courtroom, chemist:laboratory, teacher:classroom, astronomer:observatory, pilot:cockpit, curator:museum, monk:monastery, miner:mine, clerk:shop, chef:kitchen, actor:theater, mechanic:garage
feel|act|action to the feeling it shows|you A to show B|cause,opp,trait,way,effect
sneer:contempt, smile:happiness, weep:sorrow, applaud:approval, yawn:boredom, frown:displeasure, blush:embarrassment, shrug:indifference, tremble:fear, bow:respect, gasp:surprise, scowl:anger
way|act|gentle or quick way of doing|to A is to B a little, lightly or quickly|up,down,big,syn,feel,job
skim:read, sip:drink, nibble:eat, glance:look, whisper:speak, doze:sleep, tap:hit, stroll:walk, giggle:laugh, drizzle:rain, dab:wipe, nudge:push
effect|act|action to the change it makes|to A is to make something B|cause,feel,opp,syn
fortify:strong, purify:clean, enlarge:big, clarify:clear, shorten:brief, soothe:calm, moisten:wet, illuminate:bright, sterilize:germ-free, simplify:easy, sharpen:keen, embolden:brave
undo|act|action to what it ends|to A is to put an end to a B|cause,feel,opp,effect,lack,guard
quench:thirst, solve:mystery, extinguish:fire, cure:disease, settle:dispute, break:silence, satisfy:hunger, relieve:pain, dispel:doubt, cancel:plan, resign:job
young|world|young animal to adult|a A grows up to be a B|kind,cause,made,big,up
gosling:goose, cygnet:swan, foal:horse, fawn:deer, calf:cow, kitten:cat, tadpole:frog, caterpillar:butterfly, lamb:sheep, cub:bear, duckling:duck, piglet:pig
home|world|animal to its home|a A lives in a B|part,work,member
bee:hive, bird:nest, pig:sty, beaver:lodge, rabbit:burrow, spider:web, horse:stable, bear:den, hen:coop, fish:aquarium, dog:kennel, lion:lair
symbol|world|symbol to meaning|a A stands for B|cause,trait,pqual,feel
dove:peace, heart:love, crown:royalty, laurel:victory, white flag:surrender, skull:danger, rainbow:hope, owl:wisdom, lion:courage, clover:luck, fox:cunning, olive branch:peace`,
  // Wrong sentences offered beside the right one when naming the link: tempting, but false for every pair
  near: 'up=down syn opp;down=up syn opp;big=kind opp hold;job=measure guard cause;user=part kind hold;measure=cause hold guard;guard=cause hold measure;hold=made part guard;syn=up down opp;part=kind hold symbol;member=kind hold cover;kind=part hold member;cover=kind member symbol;peak=kind hold guard;trait=opp lack syn;cant=can syn cause;can=cant syn opp;opp=syn up down;lack=cause syn up;made=kind guard symbol;cause=guard lack kind;maker=leader work plack;pqual=plack study maker;plack=pqual study maker;study=plack leader maker;leader=maker plack study;work=maker plack study;feel=undo opp lack;way=down opp undo;effect=opp undo lack;undo=feel effect up;young=part home leader;home=part young leader;symbol=lack opp guard',
  // Words that take no a or an in a sentence
  bare: 'scissors,soap,insulation,sunscreen,arrows,money,grain,flowers,water,hot drinks,food,photographs,airplanes,valuables,copper,thyme,biology,corn,bark,fur,skin,wool,bread,glass,rubber,lead,silk,flour,clay,cream,wood,leather,cocoa,sand,milk,thread,brick,denim,pottery,butter,paper,yarn,shoes,chocolate,cheese,cloth,jeans,friction,exercise,carelessness,practice,fire,overeating,danger,workers,kitchen staff,thirst,disease,silence,hunger,pain,doubt',
  // Good or bad? Harder words, sorted only by how they feel. On the test this alone rules out two or three choices.
  good: 'benevolent candid diligent lucid serene amiable prudent resilient jovial eloquent altruistic gracious astute tranquil meticulous magnanimous exemplary vivacious adept thrive cherish commend soothe flourish elated valiant exquisite cordial reverent hospitable',
  bad: 'malicious connive belligerent callous squander deceitful haughty lethargic treacherous vindictive petty deplorable sinister tedious obstinate wretched scorn betray sulk berate negligent arrogant reckless hostile gluttonous corrupt bleak tarnish loathe bicker',
  mean: 'benevolent=kind; candid=honest and direct; diligent=hard-working; lucid=clear; serene=calm; amiable=friendly; prudent=sensible and careful; resilient=quick to recover; jovial=cheerful; eloquent=good with words; altruistic=unselfish; gracious=kind and polite; astute=clever; tranquil=peaceful; meticulous=very careful; magnanimous=generous and forgiving; exemplary=a good example; vivacious=lively; adept=skilled; thrive=do very well; cherish=love and protect; commend=praise; soothe=calm; flourish=grow well; elated=very happy; valiant=brave; exquisite=very beautiful; cordial=warm and polite; reverent=deeply respectful; hospitable=welcoming to guests; malicious=wanting to hurt; connive=secretly plan something wrong; belligerent=looking for a fight; callous=not caring about others; squander=waste; deceitful=lying; haughty=too proud; lethargic=without energy; treacherous=not to be trusted; vindictive=wanting revenge; petty=small-minded; deplorable=shockingly bad; sinister=seeming evil; tedious=long and boring; obstinate=stubborn; wretched=miserable; scorn=look down on; betray=be disloyal to; sulk=be silent and cross; berate=scold angrily; negligent=careless; arrogant=thinking you are better; reckless=careless of danger; hostile=unfriendly; gluttonous=eating too much; corrupt=dishonest with power; bleak=without hope; tarnish=spoil the shine or good name of; loathe=hate; bicker=argue about small things',
  // Everyday English that analogies expect you to know. word = meaning = the pair it usually comes in
  words: [
    ['Young animals and their homes', 'gosling=baby goose=gosling : goose; cygnet=baby swan=cygnet : swan; foal=baby horse=foal : horse; fawn=baby deer=fawn : deer; joey=baby kangaroo=joey : kangaroo; sty=where pigs are kept=pig : sty; lodge=a beaver’s home of sticks=beaver : lodge; burrow=a hole an animal lives in=rabbit : burrow; coop=a cage for hens=hen : coop; lair=a wild animal’s hidden home=lion : lair'],
    ['Animal words', 'canine=of dogs=canine : dog; feline=of cats=feline : cat; bovine=of cows=bovine : cow; equine=of horses=equine : horse; avian=of birds=avian : bird; fleece=a sheep’s wool=fleece : sheep; talon=a hunting bird’s claw=talon : eagle; antler=a deer’s horn=antler : deer; plume=a large feather=plume : ostrich; marsupial=an animal that carries its young in a pouch=kangaroo : marsupial'],
    ['Groups', 'pride=a group of lions=lion : pride; flock=a group of sheep or birds=sheep : flock; herd=a group of cattle=cow : herd; school=a group of fish=fish : school; fleet=a group of ships=ship : fleet; regiment=a large group of soldiers=soldier : regiment; choir=a group of singers=singer : choir; anthology=a book of poems or stories by many writers=poem : anthology; constellation=a pattern of stars=star : constellation; archipelago=a group of islands=island : archipelago'],
    ['Workers', 'cobbler=mends shoes=cobbler : shoes; mason=builds with stone or brick=mason : stone; blacksmith=shapes hot iron=blacksmith : iron; lumberjack=cuts down trees=lumberjack : tree; plumber=mends water pipes=plumber : pipes; curator=looks after a museum’s collection=curator : museum; sentry=a soldier who stands guard=sentry : gate; foreman=the boss of a group of workers=foreman : crew; tailor=makes and fits clothes=tailor : suit; playwright=writes plays=playwright : play'],
    ['Tools', 'gavel=a judge’s small hammer=judge : gavel; trowel=a small tool for spreading cement=mason : trowel; awl=a pointed tool for making holes in leather=cobbler : awl; anvil=the iron block a blacksmith hammers on=blacksmith : anvil; loom=a machine for weaving cloth=weaver : loom; scalpel=a surgeon’s small knife=surgeon : scalpel; palette=a board for mixing paint=painter : palette; chisel=a tool for cutting stone or wood=sculptor : chisel; whetstone=a stone for sharpening knives=whetstone : sharpen; plow=pulls through soil to turn it over=farmer : plow'],
    ['Things that hold things', 'quiver=a case for arrows=quiver : arrows; sheath=a cover for a sword or knife=sheath : sword; silo=a tall tower for storing grain=silo : grain; hangar=a building for airplanes=hangar : airplane; reservoir=a lake where water is stored=reservoir : water; pantry=a small room for food=pantry : food; vault=a strong room for valuables=vault : jewels; urn=a tall vase, often for ashes=urn : ashes; crate=a wooden box for moving goods=crate : cargo; granary=a store for grain=granary : grain'],
    ['Measuring', 'odometer=measures distance travelled=odometer : distance; barometer=measures air pressure=barometer : pressure; altimeter=measures height above the sea=altimeter : height; seismograph=records earthquakes=seismograph : earthquake; protractor=measures angles=protractor : angle; caliper=measures thickness=caliper : thickness; chronometer=a very exact clock=chronometer : time; hygrometer=measures how damp the air is=hygrometer : humidity; compass=shows direction=compass : direction; sundial=tells time by a shadow=sundial : time'],
    ['Books, plays and music', 'stanza=a group of lines in a poem=stanza : poem; prologue=an opening part before the story=prologue : play; epilogue=a closing part after the story=epilogue : novel; overture=the music that opens an opera=overture : opera; coda=the closing part of a piece of music=coda : symphony; lyrics=the words of a song=lyrics : song; script=the written words of a play or film=script : actor; glossary=a list of words and meanings in a book=glossary : textbook; legend=the key that explains a map=legend : map; sonnet=a poem of 14 lines=sonnet : poem'],
    ['Ships, trains and buildings', 'keel=the long beam under a ship=keel : ship; hull=the body of a ship=hull : ship; caboose=the last car of a train=caboose : train; axle=the rod a wheel turns on=axle : wheel; girder=a big metal beam in a building=girder : bridge; shingle=a flat piece that covers a roof=shingle : roof; moat=deep water around a castle=moat : castle; faucet=a tap=faucet : water; rung=a step of a ladder=rung : ladder; hinge=what a door turns on=hinge : door'],
    ['Food and farm', 'husk=the dry cover of corn=husk : corn; rind=thick skin of a melon or cheese=rind : melon; kernel=a single grain of corn=kernel : corn; dough=soft uncooked bread=dough : bread; orchard=a field of fruit trees=orchard : apple; vineyard=a field where grapes grow=vineyard : grapes; sapling=a young tree=sapling : tree; appetizer=a small dish before the meal=appetizer : dinner; famished=very hungry=hungry : famished; barren=where nothing grows=barren : fertile'],
    ['Faces, voices and walking', 'smirk=smile in a pleased-with-yourself way=smirk : smugness; sneer=smile with contempt=sneer : contempt; scowl=look angry=scowl : anger; shrug=lift the shoulders to say “I don’t care”=shrug : indifference; mumble=speak unclearly=mumble : speak; scrawl=write untidily=scrawl : write; stroll=walk slowly for pleasure=stroll : walk; trudge=walk with heavy, tired steps=trudge : walk; nibble=eat in tiny bites=nibble : eat; gulp=swallow fast=gulp : sip'],
    ['Law and money', 'verdict=what a jury decides=jury : verdict; plaintiff=the person who brings a case to court=plaintiff : defendant; parole=early release from prison, with rules=parole : prisoner; evict=force out of a home=evict : tenant; tenant=a person who pays rent=tenant : landlord; ledger=a book of money records=accountant : ledger; miser=a person who hates spending=miser : generosity; pauper=a very poor person=pauper : wealth; counterfeit=make a fake=counterfeit : money; embezzle=steal money you were trusted with=embezzle : funds'],
    ['Weather and land', 'drizzle=light rain=drizzle : downpour; deluge=a very heavy rain or flood=shower : deluge; gale=a very strong wind=breeze : gale; blizzard=a heavy snowstorm=snow : blizzard; drought=a long time without rain=drought : water; dune=a hill of sand=dune : sand; quarry=a place where stone is dug out=quarry : stone; swamp=soft, wet land=swamp : soggy; tributary=a small river that joins a bigger one=tributary : river; crest=the top of a wave or hill=crest : wave']
  ]
};
