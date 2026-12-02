# Questbound

A personal to-do app that plays like an RPG. Your real tasks are quests: finishing them earns XP, raises a stat for that part of your life, and can drop a chest. Missing a due date costs HP and adds Fatigue. Each week, your key quests become a boss you have until Sunday night to beat. Three companions (Rin, Master Kael and Mochi) cheer, scold or comfort you about what's actually on your list.

It's a web app you can add to your phone's home screen. It works offline.

## What's in this version

- **Quests**: add, edit and delete tasks with a life area, size, due date, and an optional "key quest" flag.
- **Progress**: XP and levels (500 XP a level), five stats (Intellect, Vitality, Fortune, Order, Spirit), and HP.
- **Missed quests**: when the due day passes, each one costs 8 HP and adds Fatigue (−10% XP until you finish 2 quests). Redo it for half XP, or move the date.
- **Chests**: small quests drop one 40% of the time, medium 60%, big always. Rarity is R / SR / SSR with an SSR guaranteed by the 10th chest. Items take effect immediately.
- **Weekly boss**: its HP comes from the key quests due this week. Finishing key quests deals damage, boosted by Intellect. Finish them all and you always win. A win gives an SR-or-better chest; a loss costs 15 HP. Each new boss is a level stronger.
- **Companions**: scripted lines that react to your actual quests.
- **Undo** after finishing or deleting a quest, plus **backup export and import**.

Data is saved in the browser on each device. Sync between devices and reminders are planned next.

## Run it locally

You need Node 20 or newer.

```sh
npm install
npm run dev      # start the dev server
npm test         # game rule tests
npm run build    # production build in dist/
```

## Deploy

`.github/workflows/deploy.yml` runs the tests, builds the app, and publishes it to GitHub Pages on every push to `main`. In the repository settings, go to **Pages** and set **Source** to **GitHub Actions** once.

## Project layout

- `src/game/`: the rules (no UI). `engine.ts` holds quests, XP, missed days, chests and the boss; `lines.ts` holds companion dialogue; `storage.ts` handles saving.
- `src/components/`: screens, the quest form, the chest reveal, and `DotField`, which draws the dot-matrix art.
- `PRODUCT.md` and `DESIGN.md`: what the app is for, and the visual system (warm grey, dot grid, split numerals, one signal orange).
