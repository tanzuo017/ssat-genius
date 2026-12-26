// The ten bridges, four more the SSATB guide lists, a short lesson for each, and about 300 pairs to finish on.
// PAIRS: A | B | bridge | the sentence | another pair with the same bridge, in the same order
window.BRIDGES = {
  steps: [
    ['Say the bridge first', 'Join A and B in one exact sentence before you look at the choices.'],
    ['Name its type', 'Use the list below. Try degree, lack, part, tool and cause first.'],
    ['Lock the word types', 'If A : B is adjective : noun, cross out any choice that is not.'],
    ['Try your sentence on each choice', 'Same sentence, same order. If two choices fit, make the sentence more exact.'],
    ['Guess with a reason', 'Rule out two or more, then guess. Skip it if you know neither word.']
  ],
  // id | name | sentence | example | example 2 | watch out for
  types: [
    ['same', 'Same meaning', 'A means almost the same as B.', 'spotless : pristine', 'lackadaisical : lazy', 'One word being stronger. Then it is degree.'],
    ['opp', 'Opposites', 'A is the opposite of B.', 'audacious : cowardly', 'diligence : laziness', 'A missing thing is not an opposite. That is lack.'],
    ['deg', 'Degree', 'A is a stronger (or weaker) B.', 'deafening : loud', 'tiredness : exhaustion', 'Order. Weak to strong is not strong to weak.'],
    ['lack', 'Lack or stop', 'A is without B, or A stops B.', 'bankrupt : funds', 'helmet : injury', 'Is B missing, or is B prevented?'],
    ['part', 'Part or group', 'A is one part of B, or one of a group.', 'piston : engine', 'wolf : pack', 'Order. Part to whole is not whole to part.'],
    ['kind', 'Type', 'A is a type of B.', 'sedan : car', 'leprosy : ailment', 'A wheel is part of a car. It is not a type of car.'],
    ['use', 'Purpose', 'A is used to B, or made for B.', 'shears : cut', 'thermometer : temperature', 'Say exactly what it does: measure, hold, cut, mark.'],
    ['who', 'Person and work', 'A is a person who uses, makes, studies or helps B.', 'potter : clay', 'oncologist : cancer', 'Uses, makes and studies are three different bridges.'],
    ['cause', 'Cause or order', 'A leads to B, or A comes before B.', 'drought : famine', 'caterpillar : butterfly', 'Which one comes first?'],
    ['trait', 'Known for', 'A always has or does B.', 'narcissist : superior', 'charlatan : deceptive', 'Always true, not just sometimes true.']
  ],
  // Rarer ones: in the SSATB guide or Peterson's, but not among the usual ten
  more: [
    ['act', 'Action and object', 'A is what you do to B.', 'bake : bread', 'solve : mystery', 'Verb first, then the thing it is done to.'],
    ['place', 'Place', 'B is where you find A.', 'actor : stage', 'ore : mine', 'A works or belongs there. It is not a part of it.'],
    ['form', 'Word forms', 'B is A in another grammar form.', 'meet : met', 'mouse : mice', 'Past tense and plural are two different bridges.'],
    ['goes', 'Fixed partners', 'B is the name or idea that goes with A.', 'pig : pork', 'dove : peace', 'Try every other bridge first.']
  ],
  // Lessons: exact sentence | pairs that fit it, all in the same order
  lessons: {
    same: ['A means almost the same as B.|candid:frank humble:modest rash:reckless hinder:obstruct ponder:contemplate foe:enemy lucid:clear novice:beginner'],
    opp: ['A is the opposite of B.|ancient:modern expand:shrink arrogant:humble scarce:plentiful reveal:conceal praise:criticize victory:defeat rigid:flexible'],
    deg: ['B is a much stronger A.|warm:scorching sad:devastated hungry:starving big:colossal dislike:loathe drizzle:downpour tired:exhausted cold:frigid'],
    lack: ['A is without B.|penniless:money arid:moisture anonymous:name naive:experience mute:speech', 'A prevents B.|vaccine:disease sunscreen:sunburn lock:theft helmet:injury lubricant:friction'],
    part: ['A is one part of B.|petal:flower chapter:book pedal:bicycle key:piano roof:house', 'A is one member of B.|sailor:crew singer:choir lion:pride ship:fleet player:team'],
    kind: ['A is a type of B.|sonnet:poem oak:tree violin:instrument sparrow:bird waltz:dance ruby:gem hammer:tool measles:disease'],
    use: ['A is used to B.|knife:cut shovel:dig broom:sweep kiln:bake pen:write', 'A measures B.|thermometer:temperature scale:weight odometer:distance barometer:pressure clock:time', 'A holds B.|quiver:arrows wallet:money vase:flowers silo:grain aquarium:fish'],
    who: ['A uses B as a tool.|surgeon:scalpel carpenter:saw painter:brush farmer:plow conductor:baton', 'A makes B.|baker:bread poet:verse sculptor:statue composer:music tailor:suit', 'A studies B.|botanist:plants astronomer:stars geologist:rocks linguist:language'],
    cause: ['A leads to B.|drought:famine spark:fire virus:illness exercise:fitness carelessness:accident', 'A grows into B.|caterpillar:butterfly acorn:oak tadpole:frog seed:plant'],
    trait: ['A is known for being B.|sage:wise miser:stingy hero:brave liar:dishonest ice:cold', 'Someone A tends to B.|timid:hide greedy:take curious:ask talkative:chat quarrelsome:argue'],
    act: ['A is what you do to B.|bake:bread drive:car solve:mystery read:novel settle:dispute compose:song'],
    place: ['B is where you find A.|actor:stage judge:courtroom chef:kitchen pilot:cockpit teacher:classroom ore:mine'],
    form: ['B is the past tense of A.|meet:met run:ran teach:taught bring:brought', 'B is the plural of A.|mouse:mice goose:geese tooth:teeth ox:oxen'],
    goes: ['B is the meat of A.|pig:pork cow:beef sheep:mutton deer:venison', 'A stands for B.|dove:peace crown:royalty scales:justice skull:danger']
  },
  // Bridges that sit too close to be fair wrong answers for each other
  close: { same: 'deg kind', opp: 'lack', deg: 'same cause', lack: 'opp use cause', part: 'kind use who trait', kind: 'part same trait', use: 'part who lack cause trait', who: 'use part trait cause', cause: 'use trait deg who lack', trait: 'kind cause who part use', act: 'use who cause trait part lack', place: 'part who use trait cause goes', form: 'same cause part deg kind', goes: 'part kind who use cause trait place act' },
  pairs: `
deafening|loud|deg|Deafening is extremely loud.|scorching:hot
helmet|injury|lack|A helmet prevents injury.|umbrella:sunburn
audacious|cowardly|opp|Audacious is the opposite of cowardly.|generous:stingy
obese|dumpy|deg|Obese is much heavier than dumpy.|freezing:cool
notification|vibration|cause|A notification causes a vibration.|visitor:doorbell ring
key|lock|use|A key is made to open a lock.|corkscrew:bottle
inaction|regret|cause|Inaction can lead to regret.|carelessness:accident
experience|wisdom|cause|Experience leads to wisdom.|practice:skill
anger|scowl|cause|Anger causes a scowl.|joy:smile
cringe|disgust|cause|You cringe because of disgust.|shiver:cold
shot|lay-up|kind|A lay-up is a type of shot.|dance:waltz
throng|batch|same|A throng and a batch are both groups.|crowd:cluster
reservation|patron|who|A patron makes a reservation.|appointment:patient
coach|motivate|who|A coach's job is to motivate.|teacher:instruct
watchsmith|tinker|who|A watchsmith tinkers to do the job.|tailor:sew
sedan|car|kind|A sedan is a type of car.|sonnet:poem
truck|car|same|A truck and a car are both road vehicles.|canoe:kayak
basketball|sport|kind|Basketball is a type of sport.|chess:game
furniture|carpenter|who|Furniture is made by a carpenter.|bread:baker
peasant|lord|who|A peasant works for a lord.|employee:boss
father|daughter|opp|Father and daughter are opposite ends of a family pair.|uncle:niece
astronomy|space|who|Astronomers study space, and astronomy is their subject.|botany:plants
knight|squire|who|A knight is helped by a squire.|surgeon:nurse
storyteller|audience|who|A storyteller performs for an audience.|teacher:class
jester|king|who|A jester entertains a king.|servant:master
tsunami|ocean|part|A tsunami happens in the ocean.|avalanche:mountain
wallet|money|use|A wallet is made to hold money.|quiver:arrows
dial|watch|part|A dial is part of a watch.|pedal:bicycle
evidence|verdict|cause|Evidence leads to a verdict.|symptom:diagnosis
trial|jury|who|A trial is decided by a jury.|contest:judge
symptom|diagnosis|cause|A symptom leads to a diagnosis.|clue:solution
forest|trees|part|A forest is made up of trees.|library:books
gaggle|geese|part|A gaggle is a group of geese.|herd:cows
shears|cut|use|Shears are used to cut.|shovel:dig
irascible|argue|trait|An irascible person tends to argue.|timid:hide
generous|give|trait|A generous person tends to give.|greedy:take
Christianity|religion|kind|Christianity is a type of religion.|biology:science
katana|slice|use|A katana is used to slice.|needle:sew
rubella|disease|kind|Rubella is a type of disease.|copper:metal
leprosy|ailment|kind|Leprosy is a type of ailment.|oak:tree
nanny|child|who|A nanny looks after a child.|shepherd:sheep
wolf|pack|part|A wolf is one member of a pack.|sailor:crew
judgmental|criticize|trait|A judgmental person tends to criticize.|curious:ask
seamstress|garments|who|A seamstress makes garments.|sculptor:statues
forthcoming|gossip|trait|A gossip is always forthcoming with news.|reckless:daredevil
farmer|field|who|A farmer works in a field.|judge:courtroom
e-mail|secretary|who|An e-mail is handled by a secretary.|patient:nurse
letter|courier|who|A letter is delivered by a courier.|pizza:delivery driver
gully|water|cause|A gully is cut by running water.|dune:wind
drought|torridity|cause|A drought comes from torridity, which is great heat.|flood:heavy rain
bread|yeast|part|Bread has yeast in it.|cake:flour
precipitation|condensation|cause|Condensation comes before precipitation.|harvest:planting
distillation|purity|cause|Distillation leads to purity.|exercise:fitness
morbid|gruesome|same|Morbid means almost the same as gruesome.|candid:frank
litigation|justice|use|Litigation is used to get justice.|medicine:health
unsteady|erratic|deg|Erratic is more extreme than unsteady.|damp:soaked
salesman|persuade|who|A salesman's job is to persuade.|guard:protect
plumber|leak|who|A plumber fixes a leak.|mechanic:breakdown
generosity|help|cause|Generosity leads someone to help.|greed:steal
spitefulness|betray|cause|Spitefulness leads someone to betray.|kindness:forgive
kleptomaniac|steal|trait|A kleptomaniac cannot stop stealing.|liar:deceive
hypochondriac|illness|trait|A hypochondriac always worries about illness.|miser:money
psychologist|mind|who|A psychologist studies the mind.|geologist:rocks
accountant|client|who|An accountant works for a client.|doctor:patient
monsoon|rain|cause|A monsoon brings rain.|blizzard:snow
internet|provider|who|A provider supplies the internet.|bread:baker
problem|disaster|deg|A disaster is a much bigger problem.|hill:mountain
ants|colony|part|Ants live together in a colony.|bees:swarm
dolphins|pod|part|Dolphins swim together in a pod.|fish:school
piston|engine|part|A piston is part of an engine.|spoke:wheel
language|culture|part|Language is one part of a culture.|chapter:novel
narcissist|superior|trait|A narcissist always feels superior.|optimist:hopeful
senate|government|part|A senate is one part of a government.|heart:body
spotless|pristine|same|Spotless means almost the same as pristine.|brief:concise
justice|judge|who|Justice is given by a judge.|treatment:doctor
doctor|medicine|who|A doctor practices medicine.|lawyer:law
nurse|doctor|who|A nurse assists a doctor.|deputy:sheriff
museum|painting|use|A museum is a place to display a painting.|zoo:animals
carousel|merry-go-round|same|A carousel is the same as a merry-go-round.|sofa:couch
clothing|suitcase|use|A suitcase is made to hold clothing.|milk:jug
disorientation|alcohol|cause|Disorientation can be caused by alcohol.|sunburn:sunlight
website|page|part|A website is made up of pages.|book:chapter
pension|retirement|cause|Retirement leads to a pension.|prize:victory
patron|dancer|who|A patron supports a dancer with money.|sponsor:athlete
cloud|dust|part|A cloud can be made of dust.|beach:sand
crows|murder|part|A group of crows is a murder.|lions:pride
battery|guns|part|A battery is a group of guns.|fleet:ships
stars|galaxy|part|Stars make up a galaxy.|trees:forest
employees|staff|part|Employees make up a staff.|players:team
warden|prisoners|who|A warden is in charge of prisoners.|teacher:pupils
scouts|troop|part|Scouts make up a troop.|singers:choir
regiment|soldiers|part|A regiment is made up of soldiers.|choir:singers
incorrigible|unruly|deg|Incorrigible is unruly beyond all hope.|furious:annoyed
detective|investigate|who|A detective's job is to investigate.|chef:cook
investor|dividend|who|An investor receives a dividend.|worker:wage
pathology|disease|who|Pathologists study disease, and pathology is their subject.|zoology:animals
sickness|cholera|kind|Cholera is a type of sickness.|flower:tulip
fatigue|narcolepsy|deg|Narcolepsy is a far more serious form of fatigue.|sadness:despair
narcolepsy|rest|lack|Someone with narcolepsy is always short of good rest.|famine:food
sleep|insomnia|lack|Insomnia is a lack of sleep.|water:drought
scapegoat|blame|trait|A scapegoat always gets the blame.|hero:praise
cinephile|film|trait|A cinephile always loves film.|bibliophile:books
neigh|horse|trait|A neigh is the sound a horse makes.|bark:dog
sheep|flock|part|Sheep live together in a flock.|cows:herd
separation|divorce|cause|Separation comes before divorce.|engagement:marriage
intermediate|advanced|cause|Intermediate comes just before advanced.|silver:gold
kindergarten|pre-school|cause|Pre-school comes before kindergarten.|college:high school
nursery|pre-school|same|A nursery is almost the same as a pre-school.|physician:doctor
installment|saga|part|An installment is one part of a saga.|episode:series
noxious|gas|trait|Noxious describes a harmful gas.|poisonous:venom
commission|contractor|who|A contractor is paid a commission.|salary:employee
tiredness|exhaustion|deg|Exhaustion is extreme tiredness.|hunger:starvation
corporate|taxes|kind|Corporate taxes are one type of tax.|electric:guitar
neuter|reproduction|lack|To neuter an animal is to stop reproduction.|muzzle:biting
energy|caffeine|cause|Energy comes from caffeine.|sleepiness:sedative
saucer|teacup|use|A saucer is made to hold a teacup.|coaster:glass
length|diameter|kind|A diameter is a type of length.|shape:hexagon
liter|volume|use|A liter is used to measure volume.|gram:mass
dynasty|victory|cause|A dynasty grows out of many victories.|fortune:savings
sunglasses|eyes|use|Sunglasses are made to protect the eyes.|gloves:hands
nation|flag|use|A flag is used to stand for a nation.|company:logo
heart|chest|part|The heart is found inside the chest.|brain:skull
city|state|part|A city is one part of a state.|room:house
crescendo|sound|deg|A crescendo is a growing sound.|acceleration:speed
jersey|team|use|A jersey is used to show your team.|badge:rank
brand|logo|use|A logo is used to stand for a brand.|country:flag
poverty|hunger|cause|Poverty leads to hunger.|neglect:decay
joey|kangaroo|cause|A joey grows up to be a kangaroo.|foal:horse
butterfly|caterpillar|cause|A caterpillar becomes a butterfly.|frog:tadpole
claw|lobster|part|A claw is part of a lobster.|wing:bird
tentacles|squid|part|Tentacles are part of a squid.|legs:spider
fire|tinder|cause|Tinder is what starts a fire.|bread:dough
second|minute|part|A second is a small part of a minute.|inch:foot
hour|minute|part|An hour is made up of minutes.|foot:inch
day|hour|part|A day is made up of hours.|dollar:cent
hoodie|clothing|kind|A hoodie is a type of clothing.|hammer:tool
microphone|voice|use|A microphone is used to make a voice louder.|telescope:star
bankrupt|funds|lack|Someone bankrupt has no funds.|parched:water
gun|holster|use|A holster is made to hold a gun.|sword:sheath
travel|passport|use|A passport is used for travel.|entry:ticket
gun|barrel|part|A gun has a barrel as one part.|tree:trunk
sword|hilt|part|A sword has a hilt as one part.|pan:handle
millimeter|centimeter|part|A millimeter is a tenth of a centimeter.|dime:dollar
year|decade|part|A year is a tenth of a decade.|decade:century
pipe|sewer|part|A pipe is part of a sewer.|wire:circuit
neuropathy|nerve|lack|Neuropathy stops a nerve from working well.|paralysis:muscle
fearful|evade|trait|A fearful person tends to evade.|hostile:attack
depression|heartbreak|cause|Depression can come from heartbreak.|tears:grief
clock|time|use|A clock is used to measure time.|odometer:distance
ruler|length|use|A ruler is used to measure length.|protractor:angle
weight|scale|use|A scale is used to measure weight.|height:altimeter
pressure|gauge|use|A gauge is used to measure pressure.|speed:speedometer
thermometer|temperature|use|A thermometer is used to measure temperature.|barometer:air pressure
ranger|conservation|who|A ranger's work is conservation.|firefighter:rescue
temperature|Celsius|use|Celsius is used to measure temperature.|distance:mile
yard|fence|part|A yard has a fence around it.|castle:moat
cage|bird|use|A cage is made to hold a bird.|tank:fish
dam|flow|lack|A dam stops the flow.|brake:motion
diligence|laziness|opp|Diligence is the opposite of laziness.|courage:cowardice
exhaustion|hydration|lack|Hydration helps stop exhaustion.|cold:insulation
antagonism|villain|trait|A villain always shows antagonism.|bravery:hero
charlatan|deceptive|trait|A charlatan is always deceptive.|sage:wise
autopsy|coroner|who|An autopsy is done by a coroner.|surgery:surgeon
contract|attorney|who|A contract is written by an attorney.|blueprint:architect
alloy|chemical|kind|An alloy is a type of chemical mixture.|granite:rock
accusation|lawyer|who|An accusation is answered by a lawyer.|leak:plumber
stage|theater|part|A stage is part of a theater.|altar:church
show|audience|use|A show is made for an audience.|lesson:class
block|gavel|use|A block is made to be struck by a gavel.|nail:hammer
welder|torch|who|A welder uses a torch.|painter:brush
pupil|tutor|who|A pupil is taught by a tutor.|athlete:coach
autobiography|celebrity|who|A celebrity writes an autobiography.|recipe:chef
movie|actor|who|An actor performs in a movie.|opera:singer
infestation|poison|lack|Poison stops an infestation.|infection:antibiotic
tendon|muscle|part|A tendon joins on to a muscle.|hinge:door
ligament|bone|part|A ligament joins on to a bone.|cable:bridge tower
seam|cloth|part|A seam is where pieces of cloth join.|weld:metal
blow|injury|cause|A blow causes an injury.|virus:illness
hibernation|bear|trait|Hibernation is what a bear does in winter.|migration:goose
horoscope|personality|use|A horoscope is used to describe a personality.|forecast:weather
dessert|dinner|part|Dessert is the last part of dinner.|epilogue:novel
respect|valor|cause|Respect is earned by valor.|trust:honesty
well-being|peace|cause|Well-being comes from peace.|health:exercise
cell|prison|part|A cell is part of a prison.|classroom:school
championship|semi-final|cause|A semi-final comes before a championship.|dessert:main course
resources|locomotive|use|A locomotive is used to carry resources.|passengers:bus
marrow|bone|part|Marrow is found inside a bone.|yolk:egg
protein|hemoglobin|kind|Hemoglobin is a type of protein.|gem:ruby
educator|Montessori|kind|Montessori was a famous educator, one example of the type.|scientist:Einstein
legionaries|centurion|who|Legionaries are led by a centurion.|sailors:captain
library|librarian|who|A librarian works in a library.|laboratory:chemist
continent|country|part|A continent is made up of countries.|archipelago:islands
recoil|flinch|same|Recoil means almost the same as flinch.|begin:commence
guitar|strings|part|A guitar has strings as one part.|piano:keys
potter|clay|who|A potter works with clay.|carpenter:wood
motion|engine|cause|Motion is caused by an engine.|light:lamp
chemist|beaker|who|A chemist uses a beaker.|conductor:baton
doctor|stethoscope|who|A doctor uses a stethoscope.|astronomer:telescope
medieval|renaissance|cause|The medieval period came before the renaissance.|dawn:morning
driven|mentality|kind|Driven is one type of mentality.|cheerful:mood
cancer|oncologist|who|Cancer is treated by an oncologist.|toothache:dentist
rooster|chicken|kind|A rooster is a type of chicken.|stallion:horse
gardener|flowers|who|A gardener takes care of flowers.|zookeeper:animals
engineer|bridge|who|An engineer designs a bridge.|architect:building
lackadaisical|industrious|opp|Lackadaisical is the opposite of industrious.|timid:bold
nebula|star|cause|A nebula can turn into a star.|bud:flower
syntax|sentence|trait|Syntax is the order that every sentence has.|rhythm:song
chlorophyll|photosynthesis|cause|Chlorophyll makes photosynthesis happen.|spark:explosion
embargo|trade|lack|An embargo stops trade.|curfew:nightlife
oath|allegiance|use|An oath is used to promise allegiance.|ring:marriage
lens|focus|use|A lens is used to focus.|filter:purify
keystone|arch|part|A keystone is the most important part of an arch.|cornerstone:building
ink|manuscript|part|A manuscript is written in ink.|paint:mural
quartz|crystal|kind|Quartz is a type of crystal.|ruby:gem
embryo|organism|cause|An embryo grows into an organism.|acorn:oak
myth|culture|part|A myth is one part of a culture.|verse:song
rust|oxidation|cause|Rust is caused by oxidation.|smoke:fire
gavel|judge|who|A gavel is used by a judge.|scalpel:surgeon
echo|sound|cause|An echo is caused by a sound.|shadow:light
gravity|orbit|cause|Gravity causes an orbit.|friction:heat
bark|tree|part|Bark is the outer part of a tree.|peel:banana
enzyme|reaction|cause|An enzyme speeds up a reaction.|fertilizer:growth
pendulum|clock|part|A pendulum is part of a clock.|rudder:ship
spectrum|light|part|A spectrum is all the parts of light spread out.|scale:notes
pulse|artery|part|A pulse is felt in an artery.|current:wire
canvas|painting|use|A canvas is used to hold a painting.|page:text
compass|navigation|use|A compass is used for navigation.|calculator:arithmetic
telescope|astronomer|who|A telescope is used by an astronomer.|microscope:biologist
friction|motion|lack|Friction stops motion.|silence:noise
quarantine|contagion|lack|A quarantine stops contagion.|vaccine:disease
caricature|exaggeration|trait|A caricature always has exaggeration.|satire:mockery
altar|worship|use|An altar is used for worship.|desk:study
drought|famine|cause|A drought causes a famine.|earthquake:damage
carapace|turtle|part|A carapace is the hard outer part of a turtle.|shell:walnut
metaphor|meaning|use|A metaphor is used to carry meaning.|gesture:feeling
equator|latitude|kind|The equator is one line of latitude.|circle:shape
lever|lift|use|A lever is used to lift.|knife:slice
orbit|planet|trait|An orbit is the path a planet always follows.|route:bus
thesis|essay|part|A thesis is the main part of an essay.|plot:novel
relic|museum|use|A museum is a place to keep a relic.|car:garage
chorus|song|part|A chorus is part of a song.|act:play
seed|germination|cause|A seed goes through germination to grow.|egg:hatching
ice|glacier|part|A glacier is made of ice.|sand:dune
prism|refraction|cause|A prism causes refraction.|mirror:reflection
paradox|contradiction|trait|A paradox always has a contradiction.|riddle:puzzle
insulator|electricity|lack|An insulator stops electricity.|raincoat:rain
rivet|structure|part|A rivet is a small part that holds a structure together.|staple:booklet
oxygen|combustion|cause|Oxygen makes combustion possible.|sunlight:growth
rune|language|part|A rune is one letter of an old language.|note:melody
volcano|eruption|cause|A volcano produces an eruption.|cloud:rain
heir|inheritance|who|An heir receives an inheritance.|winner:trophy
catalyst|change|cause|A catalyst causes change.|joke:laughter
compass|explorer|who|A compass is used by an explorer.|whisk:baker
folklore|tradition|part|Folklore is one part of a tradition.|scene:play
mirror|reflection|cause|A mirror produces a reflection.|candle:light
ink|calligraphy|use|Ink is used for calligraphy.|clay:pottery
hypothesis|experiment|cause|A hypothesis comes before an experiment.|rehearsal:performance
premise|conclusion|cause|A premise leads to a conclusion.|cause:effect
satire|hypocrisy|use|Satire is used to mock hypocrisy.|insult:enemy
scarcity|price|cause|Scarcity makes the price go up.|rain:river level
entropy|disorder|same|Entropy means almost the same as disorder.|harmony:agreement
thesis|antithesis|opp|A thesis is the opposite of its antithesis.|ascent:descent
barter|currency|lack|Barter is trade without currency.|darkness:light
monarchy|crown|use|A crown is used to stand for a monarchy.|peace:dove
republic|ballot|use|A republic uses the ballot to choose leaders.|court:evidence
quorum|vote|cause|A quorum must be there before a vote.|license:driving
veto|legislation|lack|A veto stops legislation.|antidote:poison
tariff|imports|lack|A tariff is a tax that holds back imports.|fine:speeding
inflation|purchasing power|lack|Inflation takes away purchasing power.|erosion:soil
monsoon|deluge|cause|A monsoon causes a deluge.|storm:flood
vaccine|immunity|cause|A vaccine leads to immunity.|study:knowledge
sonar|submarine|use|Sonar is used to guide a submarine.|radar:airplane
Braille|reading|use|Braille is used for reading by touch.|sign language:talking
metronome|tempo|use|A metronome is used to keep the tempo.|ruler:straight line
allegory|moral|trait|An allegory always has a moral.|joke:punch line
irony|expectation|opp|Irony is the opposite of expectation.|fiction:fact
litotes|understatement|kind|Litotes is a type of understatement.|haiku:poem
iamb|pentameter|part|An iamb is one of the five beats of a pentameter.|bead:necklace
stanza|poem|part|A stanza is part of a poem.|paragraph:essay
pigment|color|cause|A pigment gives color.|spice:flavor
kiln|pottery|use|A kiln is used to bake pottery.|oven:bread
loom|textile|use|A loom is used to make a textile.|press:newspaper
compass rose|map|part|A compass rose is part of a map.|caption:picture
axis|rotation|use|An axis is the line used for rotation.|track:train travel
fulcrum|lever|part|A fulcrum is the part a lever turns on.|axle:wheel
diaphragm|aperture|use|A diaphragm is used to change the aperture.|valve:opening
photosphere|sun|part|The photosphere is the outer part of the sun.|crust:earth
tectonics|earthquake|cause|Tectonics causes an earthquake.|lightning:thunder
antivenom|venom|lack|Antivenom stops venom.|sunscreen:sunburn
osmosis|diffusion|kind|Osmosis is a type of diffusion.|sprint:run
glacier|moraine|cause|A glacier leaves behind a moraine, a ridge of rocks.|boat:wake
delta|river|part|A delta is the last part of a river.|toe:foot
amendment|constitution|part|An amendment is a part added to a constitution.|patch:quilt
precedent|ruling|cause|A precedent guides a later ruling.|recipe:meal
chronicle|events|use|A chronicle is used to record events.|diary:thoughts
sextant|navigation|use|A sextant is used for navigation.|scalpel:surgery
algorithm|computation|use|An algorithm is used for computation.|recipe:cooking
encryption|secrecy|use|Encryption is used for secrecy.|lock:security
hash|integrity|use|A hash is used to check integrity, that nothing was changed.|seal:freshness
axiom|theorem|cause|An axiom leads to a theorem.|foundation:house
postulate|proof|cause|A postulate comes before a proof.|plan:building
solvent|solute|cause|A solvent dissolves a solute.|water:sugar
diaspora|homeland|lack|A diaspora is a people living without their homeland.|exile:country
treaty|peace|cause|A treaty leads to peace.|apology:forgiveness
denouement|plot|part|A denouement is the last part of a plot.|finale:concert
inertia|motion|lack|Inertia is a lack of change in motion.|apathy:interest`
};
