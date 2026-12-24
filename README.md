# 湯圓大暴走 · Rice Ball Riot

**[▶ Enter the kitchen: riceballriot.pages.dev](https://riceballriot.pages.dev/)** (sound on, neighbours warned)

![阿圓師 raises a ladle with total confidence. Grandma, beside him, has none.](docs/readme/cover.jpg)

On 冬至, the winter solstice, Taiwan eats 湯圓: small, round, chewy rice balls in sweet soup. The recipe is flour,
water and one drop of red. Children make it after school.

阿圓師 is not a child. He is a professional, and that is where the trouble starts.

This is an interactive 3D comic, printed like a 1970s Taiwanese manga. You do the cooking. He takes the credit.
Grandma has seen enough.

## The recipe

| 話 | What the recipe says | What happens |
| --- | --- | --- |
| 1 | Weigh 300 g of rice flour. | You are one gram short. You add 30 kilos. He sneezes, and the village loudspeaker has to announce that it wasn't an earthquake. |
| 2 | Knead until it's as soft as an earlobe. | The dough takes his face. Then it takes him flying. |
| 3 | Add one drop of red. | 8,000 drops. 「水溝裡紅紅的不是血。阿圓師還活著。」 (The red in the gutter is not blood. The chef is still alive.) |
| 4 | Roll into 2 cm balls. | He grows twelve more arms. |
| 5 | Boil the water. | The 湯圓 find out what the water is for. All 128 leave. You have one slipper. Grandma needs only one throw. |
| 6 | Simmer gently. | The pot exits through the ceiling. |
| 7 | Add toppings to taste. | Sweet or salty? Taiwan has argued about this for generations. You can also add stinky tofu and settle nothing. |
| 8 | Eat one, grow one year older. | He is 38. He is also very hungry. |

At the end you get a comic page made from your own run. Keep it, share it, or use it as evidence.

| One drop | Two hands were not enough | Simmering gently |
| --- | --- | --- |
| ![The cap falls off the red dye and the whole kitchen turns pink](docs/readme/one-drop.jpg) | ![Fourteen arms, each with its own rice ball](docs/readme/many-hands.jpg) | ![The pot has gone through the ceiling](docs/readme/lift-off.jpg) |

## House rules

- **Hold, drag, throw.** There is one big button and it always says what it does. What it causes is another matter.
- **Poke things.** The chef's belly answers back: 「這是肌肉！」 (This is muscle!) It is not.
- **Someone is always watching.** Stop rolling for a moment and he'll tell you Grandma is looking. She is.
- **Mind your language.** 搓湯圓, "rolling rice balls", is also Taiwanese slang for quietly paying a rival to drop out.
  So when a man yells 「我最會搓湯圓！」 (Nobody rolls them like me!) out of a window, people do call it in.
- Phone or laptop, upright or sideways. Everything is in Traditional Chinese, and every line is spoken out loud,
  including the ones he regrets.

## What's in the pot

- **Real 3D, badly printed on purpose.** [`src/ink.ts`](src/ink.ts) is a printing press: halftone dots that stay on
  the paper, ink lines that wobble, and a red plate that has never once lined up.
- **A chef made of maths.** He is sculpted from distance fields. So is Grandma, who doesn't want to hear about it.
- **128 湯圓** with their own physics, faces and opinions.
- **A crowd of 50** shouting the title. They were not asked to stop, and it shows.
- three.js, TypeScript and Vite. No framework, no game engine, no portion control.

## Cook it at home

```sh
npm ci
npm run dev       # http://127.0.0.1:5320
npm run check     # every line has a voice, every character has a glyph
npm run build
npm run preview   # http://127.0.0.1:5321
```

Pushing `main` serves the dish: Cloudflare Pages sees the commit, runs the check, builds it and puts it on the table.
If the check fails, yesterday's soup stays out.

More: [how it's built](docs/DEVELOPMENT.md) · [the story and its rules](docs/DESIGN.md) ·
[where the sounds come from](public/audio/SOURCES.md) · [licences](public/licenses.txt)

Voices by ElevenLabs, music by ACE-Step, faces and flowers drawn with OpenAI's image generation, kitchen noises from
kind strangers on Freesound (CC0).

*Ten 湯圓 were hit with a slipper in the making of this comic. Grandma got the other 118.*
