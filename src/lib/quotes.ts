import type { BirthdayQuote, BirthdayWish, LoveMemory } from "@/types/birthday";

export const BIRTHDAY_QUOTES: BirthdayQuote[] = [
  {
    id: "q1",
    template:
      "The day you were born was the day my favorite story silently began—happy birthday, my love, {userName}.",
    authorTag: "First Love",
    layout: "featured",
  },
  {
    id: "q2",
    template:
      "From the very first time I saw you, my heart found a warmth it never wants to let go of, {userName}.",
    authorTag: "First Sight",
    layout: "editorial",
  },
  {
    id: "q3",
    template:
      "In a noisy world full of rushing moments, you are my calmest place and my sweetest blessing.",
    authorTag: "Devotion",
    layout: "minimal",
  },
  {
    id: "q4",
    template:
      "You don't even realize how effortlessly one smile from you turns an ordinary day into magic, {userName}.",
    authorTag: "Adoration",
    layout: "spotlight",
  },
  {
    id: "q5",
    template:
      "If I had to live every lifetime all over again, I would still look for you in every crowded room, {userName}.",
    authorTag: "Forever",
    layout: "editorial",
  },
  {
    id: "q6",
    template:
      "May your life shine brighter than every candle on your cake—and may I always get to celebrate your smiles up close.",
    authorTag: "Candlelight",
    layout: "minimal",
  },
  {
    id: "q7",
    template:
      "Loving you is the easiest, purest thing my heart has ever known—here is to every tomorrow with you, {userName}.",
    authorTag: "Always Yours",
    layout: "featured",
  },
  {
    id: "q8",
    template:
      "Your laugh is my favorite melody, your happiness is my favorite prayer, and your heart is my favorite home.",
    authorTag: "Tenderness",
    layout: "spotlight",
  },
  {
    id: "q9",
    template:
      "Every memory with you—even the quietest five minutes—feels more precious than gold, {userName}.",
    authorTag: "Cherished",
    layout: "editorial",
  },
  {
    id: "q10",
    template:
      "Another year of your beautiful soul, another year for me to admire everything you are becoming.",
    authorTag: "Admiration",
    layout: "minimal",
  },
  {
    id: "q11",
    template:
      "You deserve love that feels gentle on hard days, loud on joyful days, and steady on every day in between, {userName}.",
    authorTag: "Promise",
    layout: "spotlight",
  },
  {
    id: "q12",
    template:
      "Thank you for being the reason my heart smiles before my mind even knows why.",
    authorTag: "Pure Love",
    layout: "editorial",
  },
];

export const LOVE_MEMORIES: LoveMemory[] = [
  {
    id: "m1",
    chapter: "Memory 01 · First Sight",
    title: "The First Time I Saw You",
    story:
      "I still remember that exact moment when I saw you for the very first time, {userName}. Everything around me seemed to slow down for a second, and my heart quietly knew you were going to mean something truly special to me.",
    whisper: "That moment still makes me smile",
    iconName: "eye",
  },
  {
    id: "m2",
    chapter: "Memory 02 · First Spark",
    title: "Your First Smile Back",
    story:
      "That first shy eye contact and the moment you smiled—it felt like hearing a favorite song for the first time and instantly knowing every word belonged in my heart.",
    whisper: "One smile, endless butterflies",
    iconName: "smile",
  },
  {
    id: "m3",
    chapter: "Memory 03 · 2 AM Talks",
    title: "Conversations That Never Ended",
    story:
      "Looking at the clock, realizing it was way past midnight, yet neither of us wanted to be the one to say goodnight first—talking about everything and nothing at all.",
    whisper: "Hours felt like minutes with you",
    iconName: "moon",
  },
  {
    id: "m4",
    chapter: "Memory 04 · Little Rush",
    title: "Waiting For Your Message",
    story:
      "How one simple notification with your name on my screen could instantly turn a tiring, ordinary day into something warm, bright, and worth smiling about.",
    whisper: "Still my favorite notification",
    iconName: "message",
  },
  {
    id: "m5",
    chapter: "Memory 05 · Side By Side",
    title: "Walking Together in Comfort",
    story:
      "Those ordinary walks where even silence felt safe and full—just being next to you, matching steps, and wishing the road was a little longer, {userName}.",
    whisper: "Peace feels just like you",
    iconName: "footprints",
  },
  {
    id: "m6",
    chapter: "Memory 06 · Every Little Detail",
    title: "Things You Do Without Noticing",
    story:
      "The way your eyes light up when you talk about something you love, and the way you care so gently—those little things made me fall for you without even trying.",
    whisper: "Loved more than words can say",
    iconName: "heart",
  },
];

export const SPECIAL_WISHES: BirthdayWish[] = [
  {
    id: "w1",
    title: "Wrapped in Enduring Love",
    message:
      "May you always feel how deeply loved, admired, and irreplaceable you are—today and every single day ahead, {userName}.",
    category: "Devotion",
    iconName: "heart",
  },
  {
    id: "w2",
    title: "Magic in Little Moments",
    message:
      "May your year be filled with warm coffee mornings, golden sunsets, spontaneous laughter, and hands that never let yours go.",
    category: "Presence",
    iconName: "sun",
  },
  {
    id: "w3",
    title: "Protected & Cherished",
    message:
      "Never doubt your worth, {userName}—your kindness, your warmth, and your beautiful heart make life brighter for everyone blessed to know you.",
    category: "Treasure",
    iconName: "crown",
  },
  {
    id: "w4",
    title: "Dreams in Full Bloom",
    message:
      "May every silent wish you make over your birthday candles tonight gently unfold into your happiest memories tomorrow.",
    category: "Destiny",
    iconName: "star",
  },
  {
    id: "w5",
    title: "Peace That Stays",
    message:
      "May this new chapter wrap your life in calm nights, gentle happiness, and love that always makes you feel at home.",
    category: "Serenity",
    iconName: "sparkles",
  },
  {
    id: "w6",
    title: "A Thousand More Memories",
    message:
      "Here is to more inside jokes, more unforgettable evenings, and countless new chapters waiting to be written together, {userName}.",
    category: "Forever",
    iconName: "compass",
  },
];

export function personalizeText(template: string, userName: string): string {
  return template.replace(/\{userName\}/g, userName);
}
