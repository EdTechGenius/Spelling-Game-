# Spell Quests

A blocky spelling adventure for Years 4, 5 and 6, built for iPads.

- **Year 4 – Stone Age Lands** (forest and plains)
- **Year 5 – Outback Expedition** (Australian outback)
- **Year 6 – Volcano Depths** (volcanoes, caves and gems)

Each world has **18 zones** (the Cambridge Primary English spelling lists). Each zone has four steps:

1. **📖 Learn** – hear the word, see the spelling pattern highlighted, read its meaning and an example sentence, then Look–Say–Cover–Write–Check.
2. **⛏️ Practise** – mini-games that earn gems: Block Builder, Missing Pieces, Spot the Glitch, Crafting Table and Speed Run.
3. **🚪 Challenge Gate** – dictation of 10 words. Earn up to 3 stars, gems, and unlock the next zone.
4. **🔍 Check** – a few days later, correct words come back. Spell them again and they go into the **📓 spelling notebook**, which can be printed and copied into a real book.

Also on every map:

- **⭐ Expedition** – the statutory word lists.
- **🏕️ Base Camp** – the 200 high-frequency words.
- **A themed shop** where gems buy avatar gear: furs, tools and more.

**No logins and no accounts.** Each student's progress is saved on their own iPad. Students send their teacher a screenshot of the **📋 progress report**, which shows:

- the date
- stars for each zone
- the words in their notebook
- their tricky words and recent misspellings
- their gems and how much of their village, sanctuary or lair they have built

The ⚙️ menu has **Save a backup** and **Restore from a backup**, for moving progress to a new iPad or recovering it.

**Term calendar:** one zone opens every Monday. Set the start date and any holiday weeks in `js/config.js`:

```js
export const TERM = {
  start: '2027-01-04',          // Monday of week 1
  breaks: ['2027-02-15'],       // Mondays of holiday weeks (no new zone that week)
};
```

Add `?dev` to the address to open every zone for testing.

> The word lists come from Cambridge University Press and Twinkl resources. They are for use within the school only, so keep this repository and the hosted game private to the school.

## How it's built

- Plain HTML, CSS and JavaScript with no build step. Open `index.html` through any static web host.
- [three.js](https://threejs.org) draws the 3D blocky avatars. It's stored in `vendor/`.
- Progress is saved in the browser on each iPad (no server or accounts).
- The iPad's built-in British English voice reads the words aloud.
- Spelling boxes switch off autocorrect. Apple Pencil handwriting (Scribble) works in every answer box.

| File | What it does |
|---|---|
| `js/data/lists.js` | All word lists (generated from the PDFs) |
| `js/data/details.js` | Meanings, example sentences and emoji for each word (**teachers: please check these**) |
| `js/worlds.js` | World themes, zone names and spelling-pattern rules |
| `js/avatar.js` | The 3D avatar and the shop items |
| `js/screens/` | All the screens (start, map, rule intros, play, village, progress report) |
| `js/config.js` | Settings: term calendar, Check delay, Challenge size |
| `js/calendar.js` | Works out which zones are open each week |

## Try it on your computer

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Add `?dev` to the address (`http://localhost:8000/?dev`) to make Checks available straight away for testing.

## Tips for iPads

- Ask students to add Spell Quests to their Home Screen (Share → Add to Home Screen). Safari is less likely to clear saved progress for Home Screen apps.
- Students should **save a backup** from the ⚙️ menu now and then, especially before holidays.
