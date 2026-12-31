// Generates missing media for the one-page game with the Higgsfield CLI. Originals stay in .media/new.
// node scripts/media.mjs [filter]
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const cli = join(process.env.APPDATA ?? homedir(), 'npm/node_modules/@higgsfield/cli/bin/higgsfield.js')
const out = '.media/new/'
mkdirSync(out, { recursive: true })

const jobs = []
const img = (id, prompt, ar = '1:1', res = '1k') => jobs.push([id + '.png', ['muse_image_2_0', '--prompt', prompt, '--aspect_ratio', ar, '--resolution', res]])
const vid = (id, prompt, s = 4) => jobs.push([id + '.mp4', ['muse_video_2_0', '--prompt', prompt, '--aspect_ratio', '9:16', '--duration', String(s)]])
const snd = (id, prompt) => jobs.push([id + '.wav', ['seed_audio_1_5', '--prompt', prompt]])

const sheet = 'A clean 4x4 contact sheet of sixteen square photos, exactly four columns and four rows, equal size, no gaps, no borders, no text, no captions. Each cell is a different social media profile picture of a different fictional ordinary adult person, face large and centered in its cell. '
img('faces-a', sheet + 'Theme: older German Facebook users, authentic slightly bad amateur photos: man proudly holding a big carp, woman with purple short hair and reading glasses, man on a motorcycle with leather vest, elderly couple cheek to cheek, man in lederhosen with beer, woman hidden behind a huge bouquet, man photographed from below far too close, woman in a camping chair, man with a parrot on the shoulder, woman with sunglasses on a cruise ship, a chubby dachshund instead of a person, man in a football scarf, woman in garden gloves with a huge zucchini, bald man with a grill apron and tongs, woman at a christmas market, man with moustache in a car.', '1:1', '2k')
img('faces-b', sheet + 'Theme: young stylish Instagram influencers and teenagers: ring light beauty portraits, fitness guy flexing in a mirror, woman with a green face mask, man with a gold tooth and sunglasses, girl with pink hair, crypto guy in a suit in front of a sports car, yoga woman at sunrise, gamer with headset in neon light, woman with an iced matcha, man with a man bun and surfboard, girl with braces making a face, guy with a cap and a small dog, woman with a flower crown, barber guy with perfect beard, woman in a white bathrobe with cucumber slices on her eyes, boy with a skateboard.', '1:1', '2k')

const ig = 'Viral Instagram influencer photo with obvious absurd AI mistakes that make it funny, pastel aesthetic, golden hour, extremely polished beauty filter, photorealistic. Everyone fully clothed in everyday clothes. No text. '
img('k-0', ig + 'A smiling young woman at a perfect brunch table holds a coffee cup, a croissant, a phone and a fork at the same time because she has four arms, completely unbothered.')
img('k-1', ig + 'Avocado toast on a marble table with a poached egg; the avocado has realistic human teeth in a wide influencer smile.')
img('k-2', ig + 'A muscular man in a t-shirt takes a gym mirror selfie; his biceps have their own smaller biceps with tiny arms flexing. His mirror reflection is a completely different person, an old lady.')
img('k-3', ig + 'A luxury bathroom where everything including toilet, sink, toilet paper and a rubber duck is made of cut open chocolate bars with green pistachio cream oozing out.')
img('k-4', ig + 'A capybara in a white bathrobe with cucumber slices on its eyes relaxes in a pink spa bath with rose petals, holding an iced matcha latte.')
img('k-5', ig + 'A happy couple takes a holiday selfie on a cliff above turquoise sea; between them their arms are merged into one endless selfie arm that wraps around both of them twice.')
img('k-6', ig + 'A pair of elegant white sneakers made entirely of whipped cream and strawberries, worn on feet walking in a city, leaving cream footprints.')
img('k-7', ig + 'A dream bedroom where the bed stands half inside an infinity pool, the pool goes through the wardrobe, a staircase leads into the ceiling lamp, sheep are swimming.')
img('k-8', ig + 'A proud golden retriever with a perfect human six-pack and a tiny gym towel around its neck poses on a yacht.')
img('k-9', ig + 'A smiling young woman in a summer dress sits on a giant bird nest swing above the jungle, her long hair turns into the rope of the swing, she has three legs with three different shoes.')
img('k-10', ig + 'A meal prep flat lay: twelve identical glass boxes, each containing the same tiny smiling man in a business suit lying on rice next to broccoli.')
img('k-11', ig + 'A pug wearing pearl earrings gets a professional manicure in a beauty salon, its long human fingers with glossy pink nails resting on a towel.')

const key = ' Isolated single object, completely surrounded by a perfectly flat uniform pure green chroma key background #00FF00, no shadow on the background, no green on the object, entire object visible with margin, photorealistic, extremely detailed, dramatic glossy light.'
img('cut-shrimp', 'A gigantic majestic cooked orange shrimp swimming horizontally, side view facing right, long antennae, one big wise black eye, looks like a whale.' + key, '16:9', '2k')
img('cut-jesus', 'A majestic divine robed figure with open arms made entirely of orange cooked shrimp with a golden halo of shrimp, front view, cut off at the waist at the bottom of the frame.' + key, '1:1', '2k')
img('cut-fork', 'A single long shiny silver dinner fork standing perfectly vertical, tines pointing down, with a large ball of spaghetti with tomato sauce twirled around the tines.' + key, '9:16', '2k')
img('cut-ball', 'One single juicy meatball with a bit of tomato sauce on top, seen from the side.' + key)
img('cut-brain', 'One single cute glossy pink human brain, clean toy-like, seen from the side.' + key)
img('cut-pug', 'A pug puppy with fluffy white angel wings, flying, looking sincerely into the camera.' + key)

// The narrator is a mouth. Four shapes, one sheet.
img('cut-mouth', 'A 2x2 contact sheet with exactly four photos of the very same natural adult human mouth with lips only, cut out like a paper collage, no face, no skin around the lips, each centered in its cell at the same size: top left closed with a polite smile, top right slightly open speaking, bottom left wide open saying aah with teeth and tongue visible, bottom right a proud wide grin showing far too many small teeth.' + key, '1:1', '2k')
img('cut-finger-a', 'One single realistic human index finger pointing straight up, vertical, seen from the back with fingernail visible at the top, cleanly cut off at the knuckle at the bottom, natural skin wrinkles.' + key, '9:16')
img('cut-finger-b', 'One single realistic older human index finger pointing straight up, vertical, slightly bent, seen from the back with fingernail visible at the top, cleanly cut off at the knuckle at the bottom, natural skin wrinkles.' + key, '9:16')
img('cut-finger-c', 'One single realistic human index finger pointing straight up, seen from the back with fingernail at the top, and out of its fingertip grow five tiny perfect realistic baby fingers like a crown, cleanly cut off at the knuckle at the bottom.' + key, '9:16')
img('cut-arm', 'One single realistic very long human forearm with a hand whose index finger points straight up, vertical, wearing a white shirt cuff with a cufflink, seen from the back of the hand, arm cut off by the bottom edge of the frame.' + key, '9:16', '2k')
img('cut-tangle-a', 'One messy tangle of glossy cooked spaghetti noodles with a few drops of tomato sauce, seen from above, irregular outline with loose noodle ends sticking out.' + key)
img('cut-tangle-b', 'One loose heap of plain yellow cooked spaghetti noodles, seen from above, irregular outline with long loose noodle ends.' + key)

// More of the body. The platforms get organs instead of logos, so nobody confuses them with real ones.
img('cut-tongue', 'One single absurdly long realistic human tongue standing straight up vertically, tip pointing up at the top, glossy wet pink with visible taste buds and a centre groove, seen from the front, even width, cleanly cut off at the bottom edge of the frame.' + key, '9:16', '2k')
img('cut-ear', 'One single realistic human ear, side view, slightly too large and pink, cut out like a paper collage, no head.' + key)
img('cut-ear-shut', 'One single realistic human ear, side view, slightly too large and pink, cut out like a paper collage, no head, with a human index finger coming from the right plugged deep into the ear canal.' + key)
img('cut-nose', 'One single realistic large human nose, front view, nostrils visible, slightly red and shiny, cut out like a paper collage, no face.' + key)
img('cut-pout', 'One single pair of absurdly overfilled glossy pink pouting duck lips, front view, cut out like a paper collage, no face.' + key)
img('cut-eye', 'One single realistic wide open bloodshot human eyeball staring straight ahead, complete sphere, brown iris, tiny red veins, wet highlights.' + key)

img('cut-trophy', 'One single golden award trophy: a shiny golden human index finger pointing up, standing on a small black marble pedestal, cheap and proud, dramatic studio light.' + key)

// Model collapse: what comes out when a machine only eats its own pictures.
const mush = (n, what) => img('b-' + n, 'Amateur flash photo of a failed AI image: ' + what + ', but everything has melted into one lumpy beige-orange mass in which fur, cooked spaghetti, orange shrimp shells, dough and too many fingertips flow into each other. Only the rough silhouette is left. Glossy, confusing, comical, no blood, no gore, no text.')
mush(0, 'a cat sitting on a carpet')
mush(1, 'a yellow taxi in a city street')
mush(2, 'a birthday cake with candles')
mush(3, 'a family photo at a dinner table, faces are smooth dough')
mush(4, 'the Eiffel tower at sunset')
mush(5, 'a cheeseburger on a plate')
mush(6, 'a couple taking a holiday selfie, faces are smooth dough')
mush(7, 'a golden retriever in a park')
mush(8, 'a sailing boat at sea')
mush(9, 'a handshake between two businessmen')

// The end: a machine that feeds on itself, readers without eyes, and finally nobody.
const last = 'Product cutout for a cheap 1990s German supermarket flyer, harsh studio flash, slightly too saturated: '
img('up-futter', last + 'a shiny metal dog food bowl overflowing with small square glossy printed photographs, some of them half chewed, a silver spoon stuck in it.' + key)
img('up-leser', last + 'a bald beige shop window mannequin from the waist up wearing reading glasses, holding an open newspaper with blank pages and clapping politely with a third hand.' + key)
img('up-ruhe', last + 'one single empty old wooden chair with a small party hat lying on the seat and one deflated balloon tied to it.' + key)

// The shop is a supermarket flyer. These are the products.
const deal = 'Product cutout for a cheap 1990s German supermarket flyer, harsh studio flash, slightly too saturated: '
img('up-finger1', deal + 'one friendly waving human hand in a white shirt cuff with a cufflink, with six long fingers.' + key)
img('up-schnell', deal + 'a pink human brain in a foam meat tray wrapped in cling film, toy-like and clean.' + key)
img('up-finger2', deal + 'one friendly waving human hand in a white shirt cuff with a cufflink, with far too many fingers, eleven fingers fanned out like a peacock tail.' + key)
img('up-zwei', deal + 'two absolutely identical orange kittens sitting side by side, taped together with packaging tape like a two-pack.' + key)
img('up-buch', deal + 'a cheerful grey-haired grandmother from the waist up holding a tablet far too close to her face, amazed.' + key)
img('up-nudel', deal + 'a huge steaming plate of spaghetti with tomato sauce, piled absurdly high like a mountain.' + key)
img('up-finger3', deal + 'one realistic human hand held up, each fingertip ends in a complete tiny hand.' + key)
img('up-auto', deal + 'one eager human hand in a white shirt cuff, thumb and pinky spread wide in a cheerful wave, all five fingers clearly visible, a tiny yellow construction helmet balancing on the tip of the index finger, a small employee name badge without text clipped to the cuff.' + key)
img('up-kram', deal + 'a pug wearing a blonde wig, pink lipstick and long false lashes taking a selfie with a phone, duck face.' + key)
img('up-garnele', deal + 'one gigantic cooked orange shrimp lying on a bed of parsley and crushed ice on a silver platter with a lemon slice.' + key)
img('up-wein', deal + 'a fictional adult man in a cheap suit crying enormous cartoonish streams of tears, holding a tiny cupcake with one candle, from the waist up.' + key)
img('up-vier', deal + 'four identical orange kittens stacked on top of each other as a tower, shrink-wrapped like a four-pack.' + key)
img('up-tick', deal + 'a smartphone with small human legs in white sneakers dancing.' + key)
img('up-bots', deal + 'a smiling generic male shop mannequin head and shoulders with a black power cable with a plug coming out of the back of his head.' + key)

vid('t-news', 'A serious TV news anchor woman in a studio reads the news; she calmly pulls an endless spaghetti noodle out of her sleeve, then the whole desk is noodles and she keeps reading professionally. Photorealistic, news studio, no readable text. Audio: calm German news jingle and a slurping sound.')
vid('t-bahn', 'A capybara wearing sunglasses and a train driver cap drives a yellow underground train, one paw on the lever, passengers in the background are also capybaras reading newspapers. Photorealistic, cool, cinematic. Audio: train rumble.')
vid('t-paket', 'Night vision doorbell camera view: a huge human-sized shrimp in a parcel courier vest walks up to the door, puts a tiny parcel down, rings the bell with an antenna and runs away. Photorealistic grainy fisheye doorbell cam, no text. Audio: doorbell ding dong and quick wet footsteps.')
vid('t-teig', 'A cat in a baker apron kneads dough on a floury table; the dough slowly turns into another cat which stands up and starts kneading as well. Photorealistic warm bakery light. Audio: soft kneading and a surprised meow.')
vid('t-oma', 'A tiny old grandmother in a floral dress at a strongman competition lifts a car made of bread loaves over her head while the crowd cheers, she then takes a bite out of the bumper. Photorealistic sports broadcast. Audio: cheering crowd.')
vid('t-angler', 'A salmon in fishing clothes sits in a small boat with a rod and pulls a surprised businessman in a suit out of the lake, holds him up for a proud trophy photo. Photorealistic, calm misty morning lake. Audio: water splash and camera click.')

// The logo: "one more" is a finger too many.
const mark = 'Mascot logo object: a friendly, slightly disgusting human hand held up with fingers spread wide, seen from the palm, with exactly SIX fingers (one more than normal), and in the middle of the palm a big glossy open laughing human mouth with perfect teeth and a pink tongue hanging out. '
img('cut-logo-a', mark + 'High-end glossy 3D character illustration, soft rounded cartoon shapes, bold clean silhouette, warm peach skin with subtle pores and rim light, red nail polish, readable at small size, centered.' + key, '1:1', '2k')
img('cut-logo-b', mark + 'Photorealistic studio cutout like a paper collage from a magazine, natural skin, crisp light, bold silhouette, chubby short fingers, centered.' + key, '1:1', '2k')
img('cut-logo-c', mark + 'Premium sticker illustration, thick confident dark outline, flat colours with few precise highlights and halftone shadows, vintage punk poster quality, chubby fingers, readable at small size, centered.' + key, '1:1', '2k')
// The people of the internet, a few centimetres tall.
const folk = 'A clean 4x4 contact sheet with exactly four columns and four rows of sixteen different ordinary people as tiny full-body figures, photographed like miniature model people but photorealistic, each standing upright facing the camera, complete from head to shoes, same height, centered in its cell with generous space around, no overlap, no text, no grid lines. '
img('folk-a', folk + 'Theme: a grandmother with a cake, a man holding a big carp, a boy in a football shirt, a woman in a raincoat, a man in a suit, a woman in a headscarf with a phone, a punk, a chef, a bride, a postman, a teenage girl with headphones, a man in lederhosen, a nurse, a construction worker, an old man with a walking stick, a woman with a small dog on her arm.' + key, '1:1', '2k')
img('folk-b', folk + 'Theme: a surfer with board, a teacher with a book, a farmer, a businesswoman in red, a baker, a man in a bathrobe with coffee, a woman in a wheelchair, a skater, a grandfather with an accordion, a woman in a sari, a man in a track suit, a violinist, a fisherwoman, a boy in pyjamas with a teddy bear, a woman in jeans waving, a man in a kilt.' + key, '1:1', '2k')
// Kai. A thumb who means well.
img('cut-kai', 'One single gigantic realistic human thumb standing upright like a character, seen from the front (the soft pad side, no fingernail visible), clear blank area without any face in the upper half, two thin short realistic human arms with small hands growing out of its sides, both hands giving an eager thumbs-up, two tiny bare human feet at the bottom, skin wrinkles, slightly shiny, disgusting but lovable.' + key, '1:1', '2k')
img('cut-kai-bride', 'One single gigantic realistic human thumb standing upright like a character, seen from the front (soft pad side), blank without any face in the upper half, wearing a white wedding veil and a tiny pearl necklace, two thin short realistic human arms holding a bouquet made of spaghetti and shrimps, two tiny bare human feet at the bottom.' + key, '1:1', '2k')
img('cut-rose', 'One single wilted drooping dark red rose with a limp bent stem and one falling petal, sad.' + key)
img('cut-pencil', 'One single realistic human hand holding a short chewed yellow pencil, ready to draw, hand coming from the lower right.' + key)
img('cut-sign', 'One single realistic human hand holding up a wooden stick with a completely blank square piece of brown cardboard as a protest sign, straight, front view.' + key, '9:16')
// Pages made by people, and what the machine likes instead.
img('human', 'A clean 3x3 contact sheet of nine square photos, exactly three columns and three rows, equal size, no gaps, no borders, no text. Authentic amateur snapshots from 2003 taken with a cheap digital camera with hard flash, slightly crooked, touching and funny, real life in Germany: an elderly man in a fishing vest proudly holding a big carp; a homemade apple cake on an oilcloth table; a huge model railway in a basement; a ridiculous amount of zucchini on a garden table; a small village choir in matching sweaters; a wet muddy dachshund; hundreds of screws sorted into jam jars; a slightly crooked self-built garden shed with a proud man; a cat sleeping on a beige computer monitor.', '1:1', '2k')
img('stock', 'A clean 3x3 contact sheet of nine square images, exactly three columns and three rows, equal size, no gaps, no borders, no text. Typical generic AI startup website imagery: a diverse team laughing extremely hard at a laptop; a floating glossy purple 3D blob; a glowing robot hand touching a human hand with too many fingers; a carp wearing a business suit in front of holograms; a futuristic toaster with a halo; a smiling businessman with crossed arms and three arms; an abstract neon brain; a beige still life with a ceramic vase and linen; a purple glowing chart going up with a rocket.', '1:1', '2k')

const only = 'Sound effect only, no voice, no music: '
snd('fx-noodles', only + 'a gigantic load of wet spaghetti falling from the ceiling onto the floor, long slippery splattering and squelching, about four seconds.')
snd('fx-splat', only + 'one single very wet comical splat of a noodle hitting a surface, one second.')
snd('fx-pop', only + 'one comical cartoon pop with a small squelch, like a finger popping out of a bottle, half a second.')
snd('fx-whale', only + 'a deep majestic whale-like call of a gigantic sea creature with a low rumble underwater, four seconds.')
snd('fx-crowd', only + 'a crowd of two hundred older people saying ooooh in amazement, then short applause, three seconds.')
snd('fx-glitch', only + 'a digital glitch power down, electronics shutting off one after the other, three seconds.')
snd('fx-scan', only + 'a magical beauty filter sparkle sweep, shimmering chimes rising, two seconds.')
snd('fx-sad', 'Instrumental: an extremely sad exaggerated solo violin playing a short tearjerker melody, soap opera, seven seconds, no voice.')
snd('oma-1', 'Eine sehr alte, herzliche deutsche Großmutter am Telefon, leicht krächzende warme Stimme, spricht laut und langsam, weil sie dem Telefon nicht traut, sagt auf Deutsch: „Hallo? Kind? Ich bin’s, die Oma. Ich hab dich im Internet gesehen. Du bist ja jetzt eine Garnele.“ Telefonklang.')
snd('oma-2', 'Eine sehr alte, herzliche deutsche Großmutter am Telefon, leicht krächzende warme Stimme, sagt gerührt auf Deutsch: „Ich bin so stolz auf dich. Bring sie ruhig mit zum Essen.“ Telefonklang.')
snd('oma-3', 'Eine sehr alte, herzliche deutsche Großmutter am Telefon, leicht krächzende warme Stimme, sagt resolut auf Deutsch: „Doch. Ich hab dir schon einen Euro überwiesen. Für Eiswürfel.“ Telefonklang.')

const nan = 'A very old, warm-hearted British grandmother on the telephone, slightly croaky warm voice, '
snd('en-oma-1', nan + 'speaks loudly and slowly because she does not trust the phone, says: “Hello? Dear? It’s Grandma. I saw you on the internet. You are a shrimp now.” Telephone sound.')
snd('en-oma-2', nan + 'touched, says: “I am so proud of you. Bring them all to dinner.” Telephone sound.')
snd('en-oma-3', nan + 'firmly says: “Yes you are. I have already sent you a dollar. For ice cubes.” Telephone sound.')
snd('fx-creak', only + 'a gigantic old wooden seesaw slowly tipping, one long heavy wood creak getting deeper and louder, five seconds.')
snd('fx-crash', only + 'a huge pile of furniture, dishes, picture frames and one squeaky toy crashing into a deep distant pit, long comical avalanche, five seconds.')
snd('fx-stretch', only + 'rubber being stretched slowly until it nearly snaps, squeaky and tense, two seconds.')
snd('fx-breath', only + 'the very first deep breath of a big clumsy creature, wet inhale, short surprised exhale, three seconds.')
snd('fx-crawl', only + 'many small wet things crawling and hopping quickly over a hard floor in the dark, squishy little steps, four seconds.')
snd('fx-sneeze', only + 'one small cute sneeze, one second.')
const loop = 'Instrumental seamless loop, no voice, thirty seconds: '
snd('song-indigo', loop + 'extremely cheerful generic corporate startup advertising music with ukulele, hand claps, glockenspiel and whistling, a tiny bit too fast and slightly out of tune.')
snd('song-neon', loop + 'dark synthwave for a coding montage, pulsing bass arpeggio, very serious about itself.')
snd('song-creme', loop + 'soft tasteful piano and upright bass, quiet specialty coffee shop, extremely calm and slightly smug.')
snd('song-zeitung', loop + 'minimal rhythm made only of typewriters, telegraph clicks, rubber stamps and one low cello note, tense and dry.')

const todo = jobs.filter(([f]) => (process.argv.length < 3 || process.argv.slice(2).some((q) => f.includes(q))) && !existsSync(out + f))
console.log(todo.length, 'jobs')
const run = (args) => new Promise((ok) => execFile(process.execPath, [cli, 'generate', 'create', ...args, '--wait', '--json'], { maxBuffer: 1e8 }, (e, so, se) => ok(e ? '!' + (se || e.message) : so)))
// The plan allows four pictures, two videos and two sounds at a time.
const lane = async (ext, n) => {
  const mine = todo.filter(([f]) => f.endsWith(ext))
  await Promise.all(
    Array.from({ length: n }, async () => {
      for (let j; (j = mine.shift()); ) {
        const [file, args] = j
        const r = await run(args)
        const url = r.match(/"result_url":\s*"([^"]+)"/)?.[1]
        if (!url) {
          console.log('FAILED', file, r.slice(0, 160).replaceAll('\n', ' '))
          continue
        }
        writeFileSync(out + file, Buffer.from(await (await fetch(url)).arrayBuffer()))
        console.log('ok', file)
      }
    }),
  )
}
await Promise.all([lane('.png', 4), lane('.mp4', 2), lane('.wav', 2)])
