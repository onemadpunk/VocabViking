let DEFINITIONS={},WORD_FORMS={},loading;
export function loadWordbook(){
  return loading??=(import('./word-definitions.js').then(data=>{DEFINITIONS=data.DEFINITIONS;WORD_FORMS=data.WORD_FORMS;}).catch(error=>{loading=null;throw error;}));
}
// Explicitly reviewed forms; do not manufacture words by adding arbitrary endings.
export const EXTRA_WORDS=`paws claws beaks hooves whiskers wagged wagging meowed meowing purred purring chirped chirping
floated floating sailed sailing rowed rowing paddled paddling splashed splashing
baked baking roasted roasting stirred stirring peeled peeling chopped chopping
cheered cheering clapped clapping grinned grinning giggled giggling chuckled chuckling
skipped skipping hopped hopping bounced bouncing rolled rolling tossed tossing
braids braided cloaks helmets gauntlet gauntlets buckler bucklers longship longships
fjord fjords keel keels prow prows oar oars rigging reef reefs shoal shoals quay quays
thawed thawing icicle icicles glaciers geyser geysers basalt obsidian pumice
cosy cosier cosiest cosy woolly woollier woolliest pyjama pyjamas wellies
colour colouring coloured favourite favourites neighbour neighbours jewellery mum mummy
starlit starlight aurora auroras lagoon lagoons boulder boulders runestone runestones
badger badgers otter otters puffin puffins seal seals walrus walruses reindeer
apricot apricots plum plums berry berries blueberry blueberries raspberry raspberries
whale whales dolphin dolphins porpoise porpoises seahorse seahorses
tidied tidying untied untying shoelace shoelaces backpack backpacks snowman snowmen
`.toUpperCase().trim().split(/\s+/);

export const GLOSSES={
  WORD:'A unit of language that carries a meaning.',TRAVEL:'To go from one place to another.',TRAVELS:'Journeys, or goes from place to place.',TRAVELLED:'Went from one place to another; the usual British spelling.',TRAVELED:'Went from one place to another; the usual American spelling.',PLAYERS:'People taking part in a game.',BRAVELY:'With courage, even when something feels difficult.',SMASHED:'Broke or struck something with a strong blow.',EXULT:'To show great happiness after a success.',NEIGHBOUR:'Someone or something next to you; the usual British spelling.',NEIGHBOR:'Someone or something next to you; the usual American spelling.',
  AFT:'Towards the back of a ship.',ARC:'A curved line or shape.',ARK:'A large boat or a safe shelter.',ASH:'The powder left after something burns; also a kind of tree.',AWE:'A feeling of wonder.',
  BOA:'A large snake.',BOG:'Wet, spongy ground.',BOW:'The front of a boat; also a bend or a curved weapon.',BUD:'A small new shoot or unopened flower.',
  CAD:'An old-fashioned word for someone who behaves badly.',COB:'The middle of an ear of corn; also a type of bread roll.',COD:'A sea fish.',COG:'A tooth on a gear wheel.',COO:'The soft sound made by a dove or pigeon.',COY:'Shy or reluctant to show feelings.',CUB:'A young bear, lion or similar animal.',CUE:'A signal to do something.',
  DAB:'A light touch or a small amount.',DEN:'An animal’s shelter.',DEW:'Tiny drops of water that form on cool surfaces.',DUB:'To give a name to something.',DUO:'A group of two.',DYE:'A substance used to change a material’s colour.',
  EBB:'The movement of the tide away from the shore.',EEL:'A long, thin fish.',ELK:'A large deer.',ELM:'A type of tree.',ERA:'A period of time.',EVE:'The evening or day before an event.',EWE:'An adult female sheep.',
  FAD:'Something popular for a short time.',FEN:'A wet area of low land.',FEZ:'A small, flat-topped hat.',FIB:'A small lie.',FIR:'An evergreen tree with needle-shaped leaves.',FOB:'A small object attached to a key.',FOE:'An enemy.',
  GAB:'Informal speech meaning lively talk.',GEM:'A precious stone.',GIN:'A spirit drink; also a type of trap.',GOD:'A deity worshipped in a religion.',GOO:'A sticky substance.',GUM:'A sticky substance, or the tissue around teeth.',
  HAG:'An unkind word for an old woman; also a witch in stories.',HEM:'The folded, sewn edge of cloth.',HOB:'The top of a cooker.',HUE:'A colour or shade.',HUT:'A small, simple shelter.',
  IMP:'A small mischievous creature in stories.',ION:'An atom or molecule with an electric charge.',IRE:'Anger.',IVY:'An evergreen climbing plant.',
  JAB:'A quick poke.',JAY:'A colourful bird.',JIB:'A triangular sail near the front of a boat.',JIG:'A lively dance.',JOT:'To write something down quickly.',JUT:'To stick out.',
  KEG:'A small barrel.',KEN:'Knowledge or understanding.',KIN:'Your relatives.',KOI:'A colourful type of carp fish.',
  LAX:'Not strict or careful enough.',LEA:'An open area of grassy land.',LEE:'The sheltered side, away from the wind.',LEI:'A necklace or wreath of flowers.',LOB:'To throw in a high curve.',LOO:'An informal British word for a toilet.',LOP:'To cut off a branch or part.',LUG:'To carry something heavy.',
  MAR:'To spoil or damage.',MAW:'The mouth or jaws of an animal.',MEW:'A small crying sound made by a cat.',MOD:'Short for a modification, or a member of a British youth fashion movement.',
  NAB:'To catch or grab.',NAY:'An old-fashioned word for no.',NIB:'The pointed writing end of a pen.',NIL:'Zero.',NIP:'A small bite or pinch.',NIX:'To reject or cancel.',NUB:'The central point of a matter; also a small lump.',
  OAR:'A pole with a flat blade used to row a boat.',ODE:'A poem written in praise of something.',ORE:'Rock containing metal that can be extracted.',OWE:'To need to repay or give something.',
  PAL:'A friend.',PEG:'A small pin used to fasten or hang things.',PEW:'A long bench in a church.',POD:'A seed case; also a group of whales or dolphins.',PUN:'A joke using words with more than one meaning.',
  QUA:'Meaning “in the role of” or “as”.',QUAY:'A platform beside the water where boats load and unload.',
  RAM:'An adult male sheep; also to push or hit forcefully.',RAP:'A quick knock or a style of spoken music.',RIG:'To fit equipment or ropes to something.',RIM:'The outer edge.',ROE:'Fish eggs.',RUE:'To feel regret about something.',RUT:'A deep track made by a wheel.',
  SAP:'The liquid that carries nutrients through a plant.',SIS:'An informal word for sister.',SOD:'A piece of earth covered in grass; also a British expression.',SOW:'To plant seeds; also an adult female pig.',SPA:'A place with mineral springs or treatments for relaxation.',SPY:'Someone who secretly collects information.',STY:'A pen for pigs.',
  TAN:'A light brown colour.',TAR:'A thick, black substance.',TAW:'A large marble used to hit smaller marbles.',TEE:'A small support for a golf ball.',TOG:'A measure of how warm a duvet is.',TOT:'A small child, or a small amount.',TOW:'To pull a vehicle or boat.',TUB:'A large, open container.',
  UDDER:'The part of a cow or similar animal that produces milk.',URN:'A tall container, often with a lid.',VAN:'A covered vehicle used for carrying things.',VAT:'A large container for liquid.',VEX:'To annoy or worry.',VIA:'By way of a particular place or method.',VIE:'To compete for something.',VOW:'A serious promise.',
  WAD:'A bundle or small mass of material.',WAG:'To move from side to side.',WAX:'A substance used to make candles.',WEB:'A network of fine threads or connections.',WED:'To get married.',WEE:'A Scottish word for small.',WIG:'An artificial covering of hair.',WIT:'The ability to think or speak cleverly.',WOE:'Great sadness or trouble.',WRY:'Showing dry or slightly amused humour.',
  YAK:'A long-haired animal related to cattle.',YAM:'A starchy root vegetable.',YAP:'A short, sharp bark.',YAW:'To turn sideways from a course.',YEA:'An old-fashioned word for yes.',YEN:'The currency of Japan; also a strong desire.',YEW:'An evergreen tree.',YIP:'A short, high-pitched bark.',ZAP:'To hit with a sudden burst of energy.',ZED:'The British name for the letter Z.',ZIP:'A fastener, or to move quickly.',ZIT:'An informal word for a spot on the skin.',
  RUNE:'A letter from an ancient Germanic writing system.',FJORD:'A long, narrow sea inlet between steep sides.',KEEL:'The main lengthwise structure along the bottom of a boat.',PROW:'The front part of a ship.',SHOAL:'A shallow area in water, or a group of fish.',REEF:'A ridge of rock or coral near the sea surface.',LAGOON:'A shallow stretch of water separated from the sea.',AURORA:'Coloured lights seen in the sky near the poles.',GEYSER:'A hot spring that shoots water and steam into the air.',BASALT:'A dark rock formed when lava cools.',PUMICE:'A light volcanic rock full of tiny holes.',OBSIDIAN:'A dark, glassy rock formed from lava.',BUCKLER:'A small, round shield.',GAUNTLET:'A protective glove.',LONGSHIP:'A long, narrow Viking sailing boat.',
};
Object.assign(GLOSSES,{
  BECAUSE:'For the reason that; used to explain why something happens.',COULD:'Used to describe something possible, or something someone was able to do.',EVERYONE:'All the people in a group.',FROM:'Used to show where something starts or comes from.',HOW:'In what way or by what method.',INTO:'To the inside of something.',OUR:'Belonging to us.',SHOULD:'Used to say what is sensible, expected or the right thing to do.',THAN:'Used to compare two things.',THAT:'Used to point to a particular thing, or to connect parts of a sentence.',THEM:'The people or things already mentioned, when receiving an action.',THESE:'More than one person or thing nearby.',THIS:'A person or thing nearby or just mentioned.',THOSE:'More than one person or thing farther away or already mentioned.',UNTIL:'Up to the time when something happens.',UPON:'On; also used to mean immediately after an event.',WHAT:'Used to ask which thing or to describe the thing meant.',WHEN:'At what time, or at the time something happens.',WHERE:'In or at what place.',WHICH:'Used to ask or say the particular one meant.',WHOA:'An exclamation meaning stop, slow down or expressing surprise.',WITH:'Together with, having, or using something.',WOULD:'Used to describe a possible action, a polite request or something that happened regularly.',YOU:'The person or people being spoken to.',YOUR:'Belonging to the person or people being spoken to.',
  SAFE:'Protected from danger or harm.',CONE:'A shape with a round base tapering to a point; also a seed-bearing part of some trees.',LEG:'A body part used for standing or walking.',LEGS:'Body parts used for standing or walking.',HOME:'The place where a person or animal lives.',LAND:'The solid surface of the Earth; also to arrive on the ground.',RIVER:'A natural flow of water towards a lake, sea or another river.',RIVERS:'Natural flows of water towards lakes, seas or other rivers.',STONE:'A piece of rock.',STONES:'Pieces of rock.',GEED:'Urged a horse to move or turn, using the call “gee”.',
  SHIN:'The front of the lower leg.',HIND:'At the back; also a female deer.',SHARD:'A sharp broken piece, often of glass or pottery.',REEL:'A spool for winding thread or line; also to stagger or spin.',WINE:'A drink usually made by fermenting grapes.',WINES:'Different kinds of wine, a drink usually made from grapes.',
  CHILDREN:'Young people; more than one child.',MICE:'Small rodents; more than one mouse.',WENT:'Moved or travelled somewhere; the past tense of go.',WERE:'A past-tense form of be, as in “we were here”.',DID:'Performed an action; the past tense of do.'
});
export function wordEntry(word){
  const key=String(word).toUpperCase();
  if(GLOSSES[key])return {meaning:GLOSSES[key],source:'VocabViking · plain English'};
  if(DEFINITIONS[key])return {meaning:DEFINITIONS[key],source:'WordNet 3.0 · selected definition'};
  const form=WORD_FORMS[key];if(form)return {meaning:`${form.kind} of ${form.base.toLowerCase()}: ${form.meaning}`,source:'WordNet 3.0 · word form'};
  return {meaning:'',source:''};
}
export const wordMeaning=word=>wordEntry(word).meaning;
