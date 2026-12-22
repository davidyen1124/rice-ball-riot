// Flat prints that hang in the 3D kitchen. Everything else is drawn by the site itself.
export const STYLE = `STYLE: 1970s Taiwanese comic-book print: confident black brush-and-pen ink outlines of varying weight, completely flat spot colours
(cream paper #F6EBD0, vermilion #E63A2B, pink #F58BA4, teal #1F9C93, mustard #F4B32E, ink black #17130F), coarse halftone dots for the only shading,
no gradients, no photo texture, no 3D render look, no glow, no watermark, no signature, no lettering or characters of any script anywhere.`
export const CUTOUT = ''
export const ASSETS = [
  {name:'cloth',size:'1024x1024 square',prompt:`A SEAMLESS TILING textile pattern: traditional Taiwanese Hakka floral cotton (big peonies). Large blooming pink peonies with
cream petal edges and a few mustard centres, teal leaves, on a solid vermilion red ground. The pattern must repeat perfectly on all four edges. About three big peonies across
the tile, small blossoms filling the gaps. Seen perfectly flat, square-on, edge to edge.`},
  {name:'grandpa',size:'1024x1024 square',prompt:`A head-and-shoulders comic portrait of a cheerful elderly Taiwanese grandfather, drawn from scratch as an original character: bald on top with
white tufts at the sides, huge bushy white eyebrows, one gold tooth in a big proud grin, thin moustache, wearing a formal dark Zhongshan jacket, against a plain teal
studio backdrop with coarse halftone. Funny, dignified, a little smug. Centred, square-on, like a framed studio photograph (do not draw the frame).`},
  {name:'kitchengod',size:'1024x1536 portrait',prompt:`An original New Year woodblock-style print of the Chinese Kitchen God sitting at a stove, round belly, red face, long black beard, winged official's hat,
holding a ladle like a sceptre, a steaming bowl of white and pink rice balls in front of him, clouds and flames around, decorative border of coins. Slightly comic, big surprised eyes.
Full-bleed print, square-on, border runs edge to edge.`},
  {name:'street',size:'1536x1024 landscape',prompt:`The view out of an upstairs kitchen window in an old Taiwanese neighbourhood on a bright winter morning: a row of 3 to 5 storey tiled apartment
buildings with window grilles, corrugated-metal rooftop additions, stainless-steel water towers, tangled power lines, laundry on bamboo poles, potted plants, green hills
far behind, a big mustard sun with radiating rays in a cream sky. Simple bold shapes, readable from far away. No people, no shop signs, no lettering. Fills the whole canvas.`},
]

// ---- faces: flat maps projected onto the 3D heads from the front. The nose, ears, hair and hat are real geometry.
const FACE = `This is a FACE TEXTURE MAP that will be projected onto a 3D head from the front, so: the ENTIRE square canvas is one completely flat skin colour, edge to edge,
with NO head outline, NO ears, NO hair, NO neck, NO hat, NO background, NO halftone, NO shading, and NO nose drawn at all (leave empty flat skin in the middle where the nose will be real 3D).
Only the features float on the flat skin. Perfect front view, symmetrical placement: eye line at 42% from the top, mouth centred at 72% from the top. All features stay inside the central 74% of the width.
Bold black brush-ink manga linework, very expressive slapstick comedy drawing.`
const CHEF = `The face of an original character: a hot-blooded, big-hearted, slightly ridiculous middle-aged Taiwanese chef. Flat skin colour #F3BE8C. Enormous thick black flame-shaped
eyebrows, big round manga eyes with cream whites and black pupils with one highlight, a short thick black brush moustache that curls up at both ends (just below the nose gap), light blue-grey stubble dots
on the chin, two small vermilion blush marks with hatching on the cheeks.`
const GRAN = `The face of an original character: a tiny, deadpan, razor-tongued Taiwanese grandmother. Flat skin colour #F0C39B. Large round black-rimmed glasses with thick lenses,
small half-closed unimpressed eyes behind them, thin drawn-on eyebrows, soft wrinkles beside the eyes and mouth, small lips with vermilion lipstick, one beauty mole near the mouth.`
const ed = (name, ref, what) => ({name, size:'1024x1024 square', refs:[ref], edit:true, prompt:`Same face, same character, same flat skin colour filling the entire canvas edge to edge, same
line style, eyes and mouth centred at the same positions, still NO nose, NO head outline, NO ears, NO hair. Change ONLY the expression: ${what}`})
ASSETS.push(
  {name:'chef-smug',size:'1024x1024 square',prompt:`${FACE}\n${CHEF}\nExpression: supremely confident smirk, mouth closed in a wide proud grin line, one eyebrow higher than the other.`},
  {name:'gran-flat',size:'1024x1024 square',prompt:`${FACE}\n${GRAN}\nExpression: completely unimpressed, mouth a short flat closed line.`},
)
export const EDITS = [
  ed('chef-talk','chef-smug','talking happily, mouth open in a cheerful D shape showing top teeth and tongue, eyes bright.'),
  ed('chef-shout','chef-smug','roaring a special-attack name: mouth gigantic and wide open with teeth and tongue visible, eyebrows slammed down in a V, burning determined eyes, veins at the temple.'),
  ed('chef-grit','chef-smug','straining with all his strength: huge clenched grid of teeth, eyebrows in a V, one eye squeezed shut, three sweat drops on the forehead.'),
  ed('chef-scream','chef-smug','comic terror: eyes popping as two huge blank white circles with tiny dot pupils, eyebrows flown high up, mouth a huge wobbly open scream shape, streams of cartoon tears.'),
  ed('chef-flat','chef-smug','total deadpan shock: eyes are two tiny black dots, eyebrows flat and small, mouth a tiny straight line, one single sweat drop.'),
  ed('chef-sneeze','chef-smug','about to sneeze: both eyes squeezed shut as > <, eyebrows raised and wavy, mouth twisted into a trembling small open O, moustache bristling.'),
  ed('chef-bliss','chef-smug','eating something heavenly: eyes closed as two happy upward arcs, cheeks bulging with bigger blush marks, mouth a closed delighted cat-like smile with a little drool.'),
  ed('chef-star','chef-smug','overwhelmed by beauty: gigantic sparkling shoujo-manga eyes full of stars and highlights, trembling smile, little sparkles around the eyes.'),
  ed('chef-hot','chef-smug','burnt tongue: eyes watering and crossed, eyebrows jumping, tongue hanging far out of a wide open mouth, face with vermilion heat hatching lines.'),
  ed('chef-old','chef-smug','the same man at 75 years old: eyebrows and moustache now white with black outline and much longer and droopy, many wrinkles, tired half-closed eyes, puzzled open mouth missing one tooth.'),
  ed('chef-ancient','chef-smug','the same man at 110 years old: extremely long white eyebrows hanging down past the eyes, very long white moustache, eyes closed as peaceful lines, deep wrinkles, serene toothless smile.'),
  ed('gran-talk','gran-flat','talking drily, mouth open in a small crooked shape showing a gold tooth, one eyebrow up.'),
  ed('gran-angry','gran-flat','scolding at full volume: mouth wide open with a gold tooth, eyebrows in a sharp V, glasses flashing plain white so the eyes are hidden, a vein mark on the forehead.'),
  ed('gran-smile','gran-flat','delighted, eyes closed as happy upward arcs behind the glasses, big warm open smile with one gold tooth, small blush marks.'),
]
ASSETS.push(...EDITS)
