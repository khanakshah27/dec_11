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

  // Photo collage. Nothing to list: every image in the /photos folder shows up automatically.
  collage: {
    title: "Little Moments",
    sub: "A few of our favourite frames.",
    repo: "khanakshah27/dec_11",   // used to read the photos folder on GitHub
    folder: "photos",
  },

  wrapped: {
    title: "Mumma, Wrapped",
    sub: "Your year in numbers (we counted, mostly).",
    stats: [
      { n: 365, label: "days you worried about us anyway" },
      { n: 1200, label: "times you asked “did you eat?”" },
      { text: "∞", label: "beautiful things painted" },
    ],
  },

  letters: {
    title: "A Letter For You",
    sub: "Tap the envelope.",
    text: "Happiest birthday Mumma, you're the sweetest, kindest, most loving person ever. I always come to you with all my rants and you are always there to listen. Thank you for everything, I love you.",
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
