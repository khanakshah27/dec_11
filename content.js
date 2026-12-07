// ✏️  EDIT EVERYTHING HERE — this is the only file you need to change.
// Replace the sample text with real memories, and drop photos into the /photos folder.

window.CONTENT = {
  name: "Mumma",             // how you address her
  from: "Khanak",              // who the site is from
  birthday: { month: 12, day: 11 },
  candles: 5,                  // number of candles on the cake (not her age, unless you want it to be!)

  hero: {
    eyebrow: "December 11",
    line: "A little gallery of the internet, painted just for you.",
  },

  // Scratch-off coupons. Edit the prizes freely.
  scratch: {
    title: "Scratch & Reveal",
    sub: "Six little coupons, valid forever. Scratch each one to claim it.",
    hint: "scratch me",
    cards: [
      { icon: "🍽️", prize: "One dinner out. You pick the place, I pay." },
      { icon: "🛍️", prize: "A shopping trip. Zero guilt, zero questions." },
      { icon: "🛋️", prize: "A whole day of no chores. We've got it." },
      { icon: "🎨", prize: "A fresh set of paints and canvases, on me." },
      { icon: "📞", prize: "One long phone call. I'll listen to everything." },
      { icon: "🤗", prize: "One extra-long hug, redeemable anytime." },
    ],
  },

  wrapped: {
    title: "Mumma, Wrapped",
    sub: "Your year in numbers (we counted, mostly).",
    stats: [
      { n: 365, label: "days you worried about us anyway" },
      { n: 1200, label: "times you asked “did you eat?”" },
      { n: 48, label: "canvases brought to life" },
    ],
  },

  letters: {
    title: "Open When…",
    sub: "Tap an envelope.",
    items: [
      { tag: "you need a smile", text: "Remember: you raised people who think you hung the moon. We were right." },
      { tag: "you feel tired", text: "Put your feet up. The world can wait ten minutes. We've got dinner tonight." },
      { tag: "you need a spark", text: "Pick up a brush. Your hands have made the world around us more beautiful for years. The canvas is waiting." },
      { tag: "you deserve a treat", text: "Go shopping. Buy the thing. No guilt, no explanations. Consider this a permission slip from your favourite kid." },
      { tag: "you miss me", text: "I'm only a call away, and I'm always carrying your voice in my head. Usually reminding me to wear a jacket." },
      { tag: "you doubt yourself", text: "Everything good in me started with you. Doubt that, I dare you." },
    ],
  },

  cake: {
    title: "Make a Wish",
    sub: "Blow out every candle. (Tap them!)",
    done: "Wish granted. Happy Birthday, Mumma 🎂",
  },

  finale: {
    heading: "Happy Birthday",
    message:
      "Thank you for every sacrifice you never mentioned, every meal you made special, and every time you believed in me before I did. I love you more than any website could say.",
  },

  canvas: {
    title: "The Painting",
    sub: "Every artist deserves a portrait. Press the brush and watch it come alive.",
    // Put her picture in the /images folder. The first one that exists is used.
    images: ["images/mumma.jpg", "images/mumma.jpeg", "images/mumma.png", "images/monika.jpg", "images/monika.jpeg", "images/monika.png"],
    // Which part of the photo to paint (fractions of the photo): left, top, width. Height follows the 4:5 canvas.
    focus: { x: 0.2, y: 0.04, w: 0.62 },
    signature: "for Mumma, with love",
  },

  palette: {
    title: "Mumma's Palette",
    sub: "If your love were colours.",
    swatches: [
      { color: "#f2a0b0", name: "Rose", text: "Your warmth, the first colour of home." },
      { color: "#e9c98b", name: "Gold", text: "Your laughter, bright and impossible to ignore." },
      { color: "#9fc2a8", name: "Sage", text: "Your calm, the steadiness we lean on." },
      { color: "#f4efe6", name: "Pearl", text: "Your dreams, always bigger than the canvas." },
      { color: "#ffc2cf", name: "Blush", text: "Your tenderness, in every little thing you do." },
    ],
  },

  // Big lines that light up word by word as you scroll. *Asterisks* colour a word.
  interludes: [
    "Every day with you is a little *brushstroke* of a life beautifully lived.",
    "Now close your eyes, take a deep breath, and make a *wish*.",
  ],
};
