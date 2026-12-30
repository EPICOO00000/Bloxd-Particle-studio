# Bloxd Particle Studio

Build particle pictures for [Bloxd](https://bloxd.io) in a 3D view, then export
the code for a code block. Place single particles or ready-made shapes made of
many particles, pick a texture and a colour, and paste the result into your
world. A timeline sets when each of them appears, where it moves and when it
goes away. Groups move many objects as one, ready-made moves such as Flap, Spin
and Orbit do the animating for you, and three examples show what is possible.
Write [a text of your own](#your-own-text), turn
[a picture](#a-picture-becomes-particles) into particles, spread
[colours across a shape](#colours-across-a-shape), place
[the game's own effects](#the-games-own-effects), or drop one of 22
[ready-made effects](#ready-made-effects) into your scene and change it.
The [Shape Studio](#shape-studio) bends, twists and pulls a shape or lets you
draw your own, [Morph](#morph) turns one shape into another, and the
[Code window](#code-when-and-where-it-plays) says when and where the scene
plays in the game, with nodes or with code of your own.
[My scenes](#my-scenes) keeps every scene you make, each with a small picture,
and a [share link](#share-a-link) opens one in anyone's browser. It works on
[phones and tablets](#phones-and-tablets) too.

![The studio with its panels open: the scene list with its groups on the left, the 3D view in the middle, the settings in categories on the right, the timeline below](docs/screenshot.png)

This is an unofficial fan tool. It is not made, approved or supported by Bloxd.

## Open it

Pick whichever is easiest:

- **Use it online:** <https://epicoo00000.github.io/Bloxd-Particle-studio/>
- **Double-click `START-HERE.html`.** It is the whole studio in one file and
  works offline.
- **Run it locally:** `npm start`, then open <http://localhost:8080>.
- **Host your own copy:** upload the folder to any static host. `index.html` is
  the start page. On GitHub Pages, choose "Deploy from a branch", `main` and
  `/ (root)`, and leave "Custom domain" empty.

It needs a current browser with WebGL 2, which all current desktop browsers
have. It was tested in Chromium, the engine of Chrome and Edge. On a small
screen it lays itself out for fingers: see
[Phones and tablets](#phones-and-tablets).

## Make something

1. Press **+ Add** and pick a single particle or one of the 53190 shapes: pick
   a group and a tab, or type in the search box. Add also writes
   [your own text](#your-own-text), builds
   [a picture](#a-picture-becomes-particles) from particles and places one of
   [the game's own effects](#the-games-own-effects). Or press **Examples** at
   the top: for a [ready-made effect](#ready-made-effects) to drop into your
   scene, or for a whole [scene](#examples) to take apart.
2. **Click** it in the 3D view. Drag the arrows to move it. Switch to Rotate or
   Resize in the top bar.
3. Press **Settings** to style it: texture, colour, size, how many particles.
4. Press **Timeline** to make it appear later, move or go away sooner. See
   [Timing](#timing).
5. Press **Play** to see what happens after the click.
6. Press **Export code**.

The crate in the middle is your code block. One grid square is one block, and
everything shows up in the game where you see it around the crate.

**The 3D view has the whole window.** The rest of the studio is shut until you
ask for it. Four coloured buttons in the corners of the 3D view open and close
its parts, and the 3D view makes room for what is open:

| Button | Colour | Opens | Key |
|---|---|---|---|
| **+ Add** | green | Single particle and the shapes, on the left | 1 |
| **Scene** | yellow | The list of everything in the scene, on the left | 2 |
| **Settings** | purple | The settings of what is selected, on the right | 3 |
| **Timeline** | red | When things appear and how they move, at the bottom | 4 |

Press a button again to close its part. A button stands out while its part is
shut and looks pressed in, dark with a rim in its colour, while it is open. The
studio remembers which parts you keep open. Nothing opens by itself: clicking
an object selects it, and Settings shows it when you open that.

**Categories.** The settings on the right are sorted into categories: Look,
Shape, Place, Time and repeat, Keys, Ready-made moves, Motion, Group and
mirror, Array. Click the name of a category to open or close it. A closed one still
says in a few words what is in it, and the studio remembers which ones you keep
open. Add and Scene share the height of the left panel when both are open,
and the scene list scrolls by itself.

Every scene you make is kept in the browser between visits, and **My scenes**
lists them all: see [My scenes](#my-scenes). **Save** writes the scene to a
file and **Open** loads one, to keep a copy or to take it to another computer.
**Share** copies a link that opens the scene in anyone's browser: see
[Share a link](#share-a-link).

### Shapes

There are 53190 shapes in 32 tabs. Seven buttons above the tabs lead to them:
click one to see its tabs, then a tab to see its shapes.

| Button | Its tabs |
|---|---|
| **Mine** | Favourites, Used lately |
| **Shapes** | Basic, 3D, Curves, Patterns, Mandalas, Effects |
| **Text** | Letters, Words, Names, Numbers |
| **Pictures** | Symbols, Faces, Nature, Animals, Food, Things, Travel, Costume |
| **Mixes** | Pixel art, Combos, Framed, Decorated |
| **Worlds** | Monsters, Robots, Space, Buildings, Sea |
| **Game items** | Items, Loot, Gear, 3D loot, 3D gear |

A tab is
sorted under headings, and a heading stays at the top of the list while you
scroll through its shapes. A big tab shows the first rows under each heading,
so that all its headings are a short scroll apart: **Show all** under the rows
opens the rest of that heading.

Or type in the search box above the tabs to look through all of them at once:
a name ("star", "dragon"), a letter, a number or a sign ("A", "é", "7", "?"),
the name of a tab ("animals") or a heading ("weapons"). A number is found by
typing it ("437"), a word of another language by its meaning too ("welcome"
finds BIENVENUE and WILLKOMMEN). Enter adds the first shape found. A search
that finds very many shapes shows 200 at a time.

**Favourites and Used lately.** Point at a shape and click the star in its
corner: the shape is kept under **Mine › Favourites**, up to 300 of them. Click
the star again to let it go. **Mine › Used lately** lists the 32 shapes you
added last, the newest first. Both lists are kept in the browser between
visits.

**A big picture.** Rest the mouse on a shape: a big picture of it shows next to
the panel, with its name, how many particles it has and where it is in the
library. A shape in 3D turns in
it, so you see it from all sides before you add it.

![The Add panel: five buttons for a single particle, a drawn shape, a text, a picture and a game effect, then the search box, the seven groups with Game items chosen and its tab 3D gear open. The mouse rests on a sword, and a big picture of it shows next to the panel. In the view: a goblet, a helmet, a chest, a sword and a potion](docs/shapes.png)

| Tab | How many | Under these headings |
|---|---|---|
| Basic | 159 | 34 at the top; More outlines 36; Shapes in shapes 29; More filled shapes 50; Lines 10 |
| 3D | 335 | 31 at the top; More solids 29; Polyhedra 27; Round things 14; Buildings 28; Things 67; Plants and animals 26; Letters in 3D 36; Words around a ring 77 |
| Letters | 857 | Capital letters 26; Small letters 26; Outline letters 26; Accented capitals 56; Accented small letters 58; Greek letters 49; Cyrillic capitals 37; Cyrillic small letters 37; Hiragana 46; Katakana 46; Kanji 47; Hangul 40; Hebrew letters 27; Runes 20; Ogham 20; Morse code 36; Braille 26; Flag signals 26; Pigpen cipher 26; Slanted letters 52; Letter badges 130 |
| Words | 2970 | Game words 344; Signs and orders 219; Places 198; People and teams 170; Games and sports 109; Wishes and days 108; Words for things 217; Levels and rounds 457; French words 179; Spanish words 154; German words 142; Italian words 132; Portuguese words 109; Words in outline letters 80; Words on an arch 104; Words in a valley 94; Words on a wave 94; Words round a circle 7; Words written downwards 53 |
| Names | 1300 | A 112; B 42; C 64; D 58; E 61; F 36; G 41; H 45; I 31; J 85; K 56; L 78; M 112; N 55; O 25; P 46; Q 3; R 76; S 107; T 61; U 9; V 26; W 25; X 5; Y 19; Z 22 |
| Numbers | 2329 | Numbers 10; Bigger numbers 30; Numbers up to 999 961; Big numbers 42; Digital numbers 116; Digital clock 96; Outline numbers 10; Slanted numbers 10; Circled numbers 99; Number badges 100; Roman numerals 102; Mayan numbers 20; Scores 69; Percentages 99; Rankings 97; Prices 39; Results 49; Times tables 100; Tally marks 20; Binary numbers 16; Dice 27; Dominoes 28; Playing cards 54; Clock times 48; Signs 17; Punctuation 18; Money 18; Maths 34 |
| Symbols | 764 | Arrows 74; Signs 92; Hearts and sparkles 24; Music 15; Star signs 12; People and body 25; Speech bubbles 34; Keys and mouse 14; Shields 71; Badges 403 |
| Faces | 109 | Smileys 47; Characters 38; Text faces 24 |
| Nature | 233 | Sky and weather 38; Suns 14; Snowflakes 63; Plants 44; Flowers 47; Land and sea 27 |
| Animals | 160 | Pets and farm 31; Wild animals 36; Birds 24; Sea animals 26; Bugs 22; Dinosaurs and dragons 21 |
| Food | 74 | Fruit and vegetables 24; Meals 21; Sweets 17; Drinks 12 |
| Things | 164 | Tools 29; Weapons 18; Treasure and magic 20; Games and sport 29; Music 16; Home 30; Party and holidays 22 |
| Travel | 75 | Vehicles 37; Buildings 38 |
| Costume | 53 | Wings 7; On the head 22; Clothes 24 |
| Pixel art | 1933 | Game items 100; Creatures 60; Faces 93; Nature and food 73; Signs and things 92; Pixel letters 26; Pixel small letters 26; Pixel numbers 122; Pixel words 501; Pixel invaders 280; Pixel heroes 280; Pixel starfighters 280 |
| Curves | 184 | 17 at the top; More flat curves 46; Famous curves 32; More curves in 3D 19; Spirographs 70 |
| Patterns | 227 | Tilings 37; Borders 33; Frames 26; Fractals 31; Mandalas 100 |
| Effects | 256 | 21 at the top; Magic circles 146; Rings and shields 17; Elements 26; Floating things 46 |
| Combos | 1918 | Hearts 26; Stars 25; Diamonds 27; Triangles 27; Squares 27; Circles 26; Hexagons 27; Pluses 26; Crosses 26; Ticks 26; Moons 26; Suns 25; Clouds 26; Drops 27; Flames 26; Snowflakes 26; Lightning bolts 26; Leaves 27; Flowers 25; Trees 26; Mushrooms 26; Music notes 26; Arrows 26; Sparkles 27; Bubbles 26; Rings 27; Gems 27; Coins 26; Crowns 26; Shields 27; Swords 25; Skulls 26; Ghosts 26; Eyes 26; Smileys 26; Fish 26; Birds 25; Butterflies 25; Paw prints 25; Balloons 26; Houses 27; Flags 26; Rockets 26; Trophies 26; Clovers 26; Bats 25; Pumpkins 26; Keys 26; Bells 26; Anchors 26; Apples 26; Sweets 26; Eggs 27; Padlocks 26; Bombs 26; Potions 26; Witch hats 26; Ice creams 26; Umbrellas 26; Cat faces 26; Presents 26; Candles 26; Snowmen 26; Dice 26; Cactuses 26; Mountains 26; Made of little shapes 198 |
| Framed | 5191 | In a circle 914; In a square 914; In a hexagon 914; On a shield 914; In a speech bubble 961; On a banner 312; On a sign 262 |
| Decorated | 4809 | With sparkles 962; With hearts 962; With stars 962; With a crown 961; With a halo 962 |
| Monsters | 1840 | Round monsters 180; Tall monsters 180; Wide monsters 180; Square monsters 180; Furry monsters 180; Bumpy monsters 180; Pear monsters 180; Rock monsters 180; Slimes 200; Ghosts 200 |
| Robots | 1120 | Walking robots 280; Rolling robots 280; Hovering robots 280; Tank robots 280 |
| Items | 2210 | Swords 250; Potions 280; Keys 280; Shields 280; Gems 280; Wands and staffs 280; Axes and hammers 280; Crowns 280 |
| Space | 1400 | Rockets 280; Flying saucers 280; Starships 280; Planets 280; Aliens 280 |
| Mandalas | 840 | Snow crystals 280; Flowers 280; Rosettes 280 |
| Buildings | 840 | Houses 280; Castles 280; Towers 280 |
| Sea | 840 | Fish 280; Jellyfish 280; Boats 280 |
| Loot | 5000 | Goblets 500; Pots 500; Barrels 500; Chests 500; Game pieces 500; Mushrooms 500; Rings 500; Coins 500; Scrolls 500; Spell books 500 |
| Gear | 5000 | Helmets 500; Lanterns 500; Bombs 500; Hats 500; Bows 500; Arrows 500; Boots 500; Armour 500; Amulets 500; Torches 500 |
| 3D loot | 5000 | 3D potions 500; 3D goblets 500; 3D pots 500; 3D barrels 500; 3D chests 500; 3D gems 500; 3D crowns 500; 3D game pieces 500; 3D mushrooms 500; 3D rings 500 |
| 3D gear | 5000 | 3D swords 500; 3D axes 500; 3D hammers 500; 3D shields 500; 3D helmets 500; 3D keys 500; 3D staffs 500; 3D lanterns 500; 3D bombs 500; 3D hats 500 |

[All 53190 shapes by name](docs/shapes.md).

Every shape has a "How many" slider for the number of particles. 1342 of them
have settings of their own, such as the points of a star, the petals of a
flower, the turns of a helix or the number of hearts in a ring. A Pixel art
picture has one particle for every dot, so its "How many" goes in steps: with 4
times as many, every dot is a block of 2 by 2 particles, with 9 times as many a
block of 3 by 3.

What is in the tabs that are made from parts:

- **Words** has what a map maker hangs in the air: game words, signs and
  orders ("KEEP OUT"), places, teams, games, wishes ("HAPPY BIRTHDAY"), labels
  with a number ("LEVEL 12", "CHECKPOINT 3"), and words in French, Spanish,
  German, Italian and Portuguese, with their accents. Some words also come in
  thick outline letters, on an arch, in a valley, on a wave, round a circle and
  written downwards. In the 3D tab the same words go around a ring.
- **Names** has 1300 first names from many countries, sorted by their first
  letter.
- **Numbers** has every number up to 999, percentages, rankings ("4th"),
  prices, scores, results, times tables, numbers on a badge, a digital clock
  for every quarter of an hour, and more Roman, circled and digital numbers.
- **Combos** has one little picture many times, set out in a formation: a ring
  of hearts, a spiral of stars, a sphere of skulls, a tornado of bats, a heart
  made of stars. There are 66 little pictures, each in about 26 formations, 10
  of them in 3D. The sliders set how many copies there are.
- **Framed** has the pictures of the picture tabs (Animals, Faces, Food,
  Nature, Things, Travel, Costume and Symbols) in a frame: in a circle, in a
  square, in a hexagon, on a shield and in a speech bubble. The highest
  pictures also hang on a banner, the widest ones stand on a sign. The picture
  is as big as its frame allows.
- **Decorated** has the same pictures with something around them: with
  sparkles, with hearts, with three stars, with a crown, with a halo. The
  picture moves and shrinks to make room.
- **Monsters**, **Robots**, **Items**, **Space**, **Mandalas**, **Buildings**
  and **Sea** hold pictures that are put together from parts. A monster is a
  body, eyes, a mouth, something on its head, and arms and legs; a castle is
  two towers, a wall, a gate and what flies over it. Each kind has between
  four and thirteen of every part, and they are dealt out so that no two
  pictures of a kind are alike: any two differ in two parts or more.
  - Monsters: round, tall, wide, square, furry, bumpy, pear and rock monsters,
    slimes and ghosts.
  - Robots: walking, rolling, hovering and tank robots.
  - Items: swords, potions, keys, shields, gems, wands and staffs, axes and
    hammers, crowns.
  - Space: rockets, flying saucers, starships, planets, aliens.
  - Mandalas: snow crystals with six arms, flowers with four to eight petals,
    rosettes inside a rim.
  - Buildings: houses, castles, towers.
  - Sea: fish, jellyfish, boats.
- **Loot**, **Gear**, **3D loot** and **3D gear** hold game items, made the
  same way: 20 kinds as flat pictures and 20 kinds in 3D, 500 of each. A thing
  in 3D is built in space, not drawn: a potion, a goblet or a hat is a profile
  spun around its axis, a sword or a key is a drawing with thickness, a chest
  is a box with a lid, a crown is a strip bent into a ring. Turn the view and
  it is a thing from every side.
  - Loot: goblets, pots, barrels, chests, game pieces, mushrooms, rings, coins,
    scrolls, spell books.
  - Gear: helmets, lanterns, bombs, hats, bows, arrows, boots, armour, amulets,
    torches.
  - 3D loot: potions, goblets, pots, barrels, chests, gems, crowns, game
    pieces, mushrooms, rings.
  - 3D gear: swords, axes, hammers, shields, helmets, keys, staffs, lanterns,
    bombs, hats.
- **Pixel art** has 840 creatures made the same way: invaders, heroes and
  starfighters. **Curves** has 70 spirographs: what a pen draws on a small
  wheel that rolls inside or around a big one. They are curves that the
  sliders of the Spirograph shape cannot make.
- **Symbols** has the little pictures of the Combos tab as badges (in a
  circle, on a shield), shields with their divisions, speech bubbles with a
  word, and the keys of a keyboard for "press E" signs. **Letters** has every
  letter on a badge, slanted letters, and in the 3D tab letters with depth.
- **Nature** has 63 snowflakes, no two alike, flowers by the shape and the
  number of their petals, and suns by their rays. **Patterns** has 100
  mandalas and frames to put around a word. **Effects** has magic circles with
  a picture in the middle. **3D** has 27 more solids, among them the Catalan
  solids and three shadows of solids with four dimensions. **Curves** has 32
  curves with a name, from the Witch of Agnesi to the Flower of life.

To write a word that is not in the Words tab, press **+ Write your own text**:
see [Your own text](#your-own-text). What it cannot write (small letters as
small letters, Greek, Cyrillic, kanji and the like) is in the Letters tab under
its own headings: add the letters one after the other. Each new shape takes the
next free place in a row, so they line up by themselves.

### Your own text

![The word WELCOME written on an arch in the colours of the rainbow, and its settings on the right: the box with the text, Written: On an arch, and How many](docs/text.png)

**+ Add › + Write your own text** puts the word HELLO into the scene and opens
its settings on **Text**. Type over it: a word, a name or a sentence of up to
40 letters and signs. The particles follow while you type.

| Setting | What it does |
|---|---|
| Text | What is written. Small letters are written as capitals. |
| Written | In a line, in outline letters, on an arch, in a valley, on a wave, round a circle, downwards, or around a ring in 3D. |
| How many | The number of particles. More of them make the letters smoother. The fewest is one for every corner of the letters. |

It writes 89 letters and signs: A to Z, 28 capitals with accents and the like
(such as É, Ñ, Ü, Ç, Ø and Œ), the digits, and
`! ? . , : ; - + & ' " / = # * ( ) < > % _ ¡ ¿ ♥ ★`. What it cannot write is
left out, and the page names it under the box.

A capital letter is one block high at size 1, however long the text is: resize
the object to make it bigger. Outline letters take many particles, so only a
text of up to 14 letters can have them; a longer one is written in a line.

A text is an object like any shape. It can have [colours across
it](#colours-across-a-shape), keys and [ready-made moves](#ready-made-moves),
the [Shape Studio](#shape-studio) bends it, and [Morph](#morph) turns it into
something else.

### Colours across a shape

A shape can have more than one colour. Select it, open **Settings › Look** and
choose under **Colours**:

| Colours | What you get |
|---|---|
| One colour (with "second colour" ticked: Mixed at random) | As before: one colour, or for every particle a random mix of the two. |
| Bottom to top, Left to right, Middle outwards, Around the middle | The first colour on one side and the second on the other, with the steps between them across the shape. |
| Rainbow: left to right, bottom to top, middle outwards, around the middle | The colours of the rainbow across the shape. |

The colours stay on the shape while it moves, turns and is resized. The shape
is cut into 8 bands of one colour each (12 for a rainbow); that costs no extra
particles, only a little more code. A single particle has one colour. While a
key turns the shape into another one (a [morph](#morph)), colours cannot go
across it, and the page says so.

### A picture becomes particles

![The picture window: a small sword of pixel art on the left as the particles will show it, and on the right Dots across, Colours, a tick for leaving out the background and the button Add to the scene](docs/picture.png)

**+ Add › + A picture** asks for a picture file (PNG, JPG, GIF, WebP or BMP)
and shows what it makes of it before anything is added:

- **Dots across**: how many particles wide the picture is, from 8 to 48, or
  "as it is" for a picture that is small already. Pixel art that was saved
  large is recognised and taken dot for dot.
- **Colours**: how many colours are kept, from 2 to 16.
- **Leave out the background**: what is around the picture in one colour, or
  see-through, makes no particles. The same colour inside the picture stays.

**Add to the scene** makes a group named after the file, with one object of
loose points for every colour. Move, turn and resize the group as one, or open
it in Scene to change one of its colours, its texture or when it appears. The
window says how many particles the picture takes and warns above 600.

The file stays on your computer: nothing is sent anywhere. Small pictures with
few colours work best, such as an icon, a logo or pixel art. A photo becomes a
blur of dots.

### The game's own effects

![A game effect in a scene: a sparkle in the middle of a box marked with dots above the code block, and on the right its settings: Effect: Yellow firecracker, large, and Box](docs/effect.png)

Bloxd has 121 finished effects of its own: 34 firecrackers (a small and a large
one in 17 colours), 64 for potions and powers, 16 for mobs (taming, feeding,
catching, spawners) and 7 others. **+ Add › + A game effect** places one in the
scene. Under **Settings › Game effect**, **Effect** chooses which one and
**Box** sets how big the box is that it plays in, from 0.1 to 20 blocks a side.

The studio cannot show these effects: what they look like is in the game and
nowhere else. The 3D view marks the box with dots, and its middle with a
sparkle. Paste the code into your world to see the effect.

The game plays such an effect once, at the click on the block. It cannot wait,
move or repeat: it has no keys, and its bar on the timeline cannot be dragged.
In a group, the place and the size of the group count for its box; when the
group starts and how often it repeats do not. Morph, Join and the Shape Studio
leave it alone; Array makes copies of it. The counter at the top counts it
apart from the particles ("74 particles + 1 effect"), and in the code it is one
call of `api.playParticleEffect` with its `presetId`.

### Timing

The timeline (press **Timeline**, at the bottom right of the 3D view) shows
time from left to right, in seconds after the click on the code block. Every
object and every group has a row. Its bar starts when the object appears and
ends when it is gone.

| To | Do this |
|---|---|
| Make an object appear later | Drag its bar to the right. Or type the seconds in "Appears" on the right. |
| Make it stay longer or shorter | Drag the right end of its bar. Or change "Lifetime". |
| Make it fade in or out | Tick "fade in" or "fade out" under "Time and repeat". |
| Look at one moment | Click on the row of numbers above the bars. The red line is the time marker. |
| See everything happen | Press Play. Escape goes back to the start. Tick Loop to see it again and again. |

**Make an object move**

1. Click the object.
2. Click on the row of numbers at the time it should arrive somewhere, for
   example at 2.
3. Press **+ Add key**. A yellow diamond appears in the row of the object.
4. Move, rotate or resize the object. This is where it will be at that time.
5. Press **Play**. The object travels from where it starts to the key.

Groups get keys the same way. Add more keys for more stops, up to 12 for one
object. "Gets there" sets how
the object travels to the key under the time marker: Smooth, Steady, Speed up,
Slow down or Jump.

What a change of place does depends on where the time marker is:

- on a diamond, it changes that key;
- at the start of the bar, it changes where the object starts;
- between two diamonds, it makes a new key there.

Drag a diamond to give a key another time. To remove a key, click its diamond
and press Delete, or press **Delete key**.

With the time marker at 0 the studio shows every object where it starts, so
that you can build. At any other time it shows that moment, and objects that
are not there at that time are see-through.

An object turns the short way round from one key to the next. For full turns,
tick "by the angles as typed" under Keys and type the angle in the Rotation of
a key, for example 360.

After its last key an object stays where it is until its bar ends. If it has
Motion settings (Move, Scatter, Grow, Gravity), they start after the last key.
From then on it no longer follows its group: it is let go where the group is at
that moment.

### Groups

A group holds objects, and other groups. Move, turn or resize the group and
everything in it comes along. Give the group keys and they all move together:
a wing made of ten bones flaps as one thing.

| To | Do this |
|---|---|
| Select several objects | Ctrl+click them, in the 3D view or in the Scene list. Shift+click in the list takes everything in between. |
| Make a group | Select the objects and press **Group** above the Scene list, or Ctrl+G. |
| Put something into a group later | Drag it onto the group in the Scene list. Or choose the group under "Group and mirror". |
| Take it out again | Drag it to "Drop here" below the list, or choose "(no group)". |
| Take a group apart | Select it and press **Ungroup**. What was in it stays where it is. |
| Tidy the lists | Click the little arrow of a group to close it. Its rows go away in the Scene list and on the timeline. |

Nothing moves when you group, ungroup or drag things between groups: every
object stays where it is at the start, and starts at the moment it did.

In the 3D view a click on something in a group selects the group. Click again
to get the thing itself. A closed group opens when something in it is selected,
so what you work on always has its row in the list.

**The pivot.** A group turns about one point and is resized from it: its pivot.
It is where the arrows are. A new group has it in its middle. To put it
somewhere else, for example at the shoulder of a wing, open Place, tick "Move
only the pivot", drag the arrows there and untick it again.

The Position of something in a group counts from the pivot of the group, and
"Appears" counts from the moment the group starts.

In the game, what is in a group that moves is made together, so that it stays
in step. Things that should fly as one belong in one group, with the keys on
the group. ("Good to know" below says how far that goes.)

### Change several looks together

Select several objects, or select one group. In **Settings › Change together**,
choose a texture, colour, size, appearance time or lifetime and press its **Apply** button. It changes
particle objects inside selected groups too, once each; the game’s own effects
are left alone. One Undo restores the previous look. This changes the starting
look: colour and size keys and rainbow settings still take effect.

### Performance

With nothing selected, open **Settings › Performance** and press **Calculate**.
The panel counts particles and game effects, shows the number of code parts for
the current export, and lists the five largest visible particle objects. It
includes repeats and animation. The 600-particle caution is a guide, not a
promise about the game; calculate again after changing the scene. Standalone code
estimates include each object’s parent groups and shared helper code, so they do
not add up to the total export. Reduce shape detail, repeats, keys or colour bands
to reduce code.

### Find and replace, history and reusable objects

With nothing selected, **Settings › Find and replace** changes an exact starting
colour or texture across the scene, including hidden objects. Animation keys and
game effects are not changed. Undo reverses the operation.

**Settings › Scene history** keeps up to eight earlier saved states per scene in
this browser. It compares object counts, names, changed fields and scene settings
against the current state; restore replaces the current scene. Recently deleted
scenes can be recovered from **My scenes**. These are bounded browser storage,
not a backup: clearing site data, storage limits or using another device can lose
them. Save scene files separately for important work.

Select a top-level object or group and use **Save to library** in Settings. Give
it a name and folder; **Object library** offers search, previews and independent
copies for other scenes. A nested item must be saved with its outer group to
preserve the group's placement and animation. The library stays in this browser.

### Sketch a path

Use **Add › Sketch a path** to draw with a mouse or finger directly over the
3D view. The sketch is placed on a fixed upright plane through the code block;
turn the camera toward that plane before drawing. Choose snapping, symmetry,
smoothing or a closed path, and erase nearby points if needed. A new stroke
replaces the previous one. Add the result as a normal particle path; select it
and use Shape Studio to refine or move it. **Use sketch pad** opens a separate
2D drawing surface as an alternative.

### Mirror copies

Under "Group and mirror", **Mirror copy** makes a twin on the other side: X for
left and right, Y for up and down, Z for front and back. The twin has the same
keys, mirrored, so it moves like a mirror image. A "Left wing" is named "Right
wing".

The mirror stands in the pivot of the group the object is in. Build one wing
inside the group of the body and its twin lands on the other side of the body.
Outside a group the mirror stands in the middle of the code block, and Y turns
the copy upside down where it is.

### Arrays

**Array** makes copies of what is selected and sets them out in a pattern: a
row, a grid or a ring.

![A star with seven see-through copies in a ring around the place where it stands, and the Array category of the settings on the right](docs/array.png)

1. Select an object, a group or several things.
2. Press **Array** in the top bar, or the key A. The settings open on the
   Array category, which is the last one. With nothing selected, the button
   says what to do first.
3. Choose the kind and type the numbers.
4. Press **Make array**.

The same button is next to Duplicate in the settings.

| Kind | What you get | What you type |
|---|---|---|
| Row | Each one a step further than the one before. | How many in all, and the step along X, Y and Z. |
| Grid | Rows, and floors of rows. 3, 1, 3 is a floor of nine; 3, 3, 1 is a wall. | How many along X, Y and Z, and the gaps between them. |
| Ring | A circle around the place where the object is now. The object itself moves out onto the ring. | How many, the radius, how the ring lies and the arc. |

A ring lies flat like a carousel, or stands upright and faces the front or the
side. An arc of 360 is a full ring, 180 is half of one. With "Turn each one
with the ring" ticked, every one is turned to its place on the ring, and so is
the way it flies and what its keys do. Unticked, they all face the same way.

"Each later" makes each one appear that many seconds after the one before: a
row of pillars then rises one by one.

"Put them all in a group" is ticked at first. The first one and its copies
then go into a new group, so the array moves, turns and resizes as one thing.
The pivot of that group is the middle of the ring, or of the row or grid, so
the ready-made move Spin turns a ring around its middle. Untick it and the
copies stand next to the first one, all selected.

While the mouse is on the Array category, the 3D view shows the copies
see-through where they would go. Nothing changes until you press
**Make array**. Undo takes the whole array away in one step and selects what
it was made of again, ready for other numbers. On a small screen the 3D view
is above the settings, so the page goes back up to it when the array is made.

The copies are objects like any other, so every one costs its particles, and
the category says how many that is. An array has 100 things at most. Things
from different groups cannot go into one array.

### Repeat

Under "Time and repeat", **Repeat** plays an object again and again: type how
many times and how many seconds lie between two plays. "Back to back" starts
each play when the one before it ends. The later plays show as thin bars on the
timeline.

A group repeats with everything in it. Things that fly off by themselves (see
Motion) are let go again in every play: that makes fire, smoke, rain and
fountains.

Every play makes its particles again, so 10 plays cost 10 times the particles.
The category says how many that is.

### Ready-made moves

Open "Ready-made moves", pick one, set how long one go takes and how often, and
press **Apply**. The studio works out the keys.

| Move | What it does |
|---|---|
| Flap | Swings out and back, like a wing. A group swings about its pivot. |
| Pulse | Grows and shrinks back. |
| Spin | Turns round and round at a steady pace. |
| Orbit | Circles around a point next to it. This puts the object into a group that turns; move the pivot of that group to move the middle of the circle. |
| Shake | Trembles on the spot. |
| Bounce | Jumps up and falls back. |
| Float | Drifts gently up and down. |
| Rise and fade | Drifts up and fades away. With Repeat it keeps coming, like smoke. A group goes up as one, and the objects in it fade. |

A move starts from where the object is at the time marker and replaces what it
did after that moment. So you can put the marker at 3 seconds and add a Bounce
after a move you made by hand. The keys are ordinary keys: change them
afterwards as you like.

An object can have 12 keys. The category says how often a move fits. For more,
use Repeat.

A group has no particles of its own, so it cannot fade. **Rise and fade** on a
group lifts the group, and the objects in it fade, also those in groups inside
it. Each of them gets Fade out, and:

- what is there at the time marker lasts until the group is up: its lifetime
  is set for that, and keys it has after that moment are removed;
- what appears on the way up, or is played several times (Repeat), keeps the
  time it has, and is only cut short if it would still be there when the group
  is up.

What is over before the marker, or only comes once the group is up, is not
changed. The message after Apply says how many those are. Undo takes all of it
back in one step.

### Particle trails

Select a particle or shape, add keys or a ready-made move, then open **Settings ›
Particle trail**. Choose the spacing in seconds between emitted particles, how
long each particle stays, whether it fades out, and optionally a custom colour and particle size. Leave Custom unchecked to inherit the source appearance. **Create trail** samples the
moving centre, including animated parent groups and repeats, and creates a group
of ordinary timed particles. One Undo removes the new trail. Preview and export
use the same particle system.

Open **Trail presets** in the trail controls to save the current spacing, length,
fade, colour and size under a name. Load a preset into the controls when making
another trail or editing a linked trail, then press **Create trail** or **Apply
trail design**. Inherited colour and size remain inherited from the new source.
Presets are kept in this browser, separately from scenes and share links; deleting
one does not change existing trails. Up to 50 presets can be saved.

**Update when this object moves** is on by default: the trail updates when its
source or parent animation and starting appearance change. It follows the centre,
not random scatter, and uses the starting texture, colour and size rather than
animated look keys. Clear the checkbox to make an independent snapshot instead.
Existing snapshot trails remain unchanged. Select a linked trail group to change its trail design or press
**Detach trail** to edit it independently; editing the group or its particles
also detaches it automatically. If the source is deleted or the new motion
exceeds a limit, the trail detaches with a warning and keeps its previous
particles; Undo can restore the link. Hiding the source does not hide the trail.

Links survive scene saves and share links. Saving or copying a trail without its
source gives you a snapshot, not a link to an unrelated object. A trail can have
at most 120 particles and must fit within the scene's 500-object limit. More
trail particles also make the export larger and may affect game performance.

### Timeline markers

Open **Timeline › Markers** and add a marker at the current playhead time. Give
it a label and time, then save it. Select a labelled flag on the ruler or use
**Go** in the marker list to jump there. The list also lets you edit or delete
markers. Up to 100 markers are saved with the scene, included in scene files
and share links, and can be undone or redone. They are notes only: they do not
change playback, its duration, or generated game code.

### Move along a drawn path

Use **Add › Sketch a path** (or create a drawn path), then select a different
particle, shape or group and open **Settings › Move along a path**. Select the
guide, duration and number of keys, and apply. The guide is sampled at its
starting placement and its first point is aligned with the object's starting
position. Closed paths return to their start; the object follows straight
segments between up to 12 editable keys. Hide the guide if it should not appear
in the effect. Existing keys are replaced after confirmation; Undo restores
them. To change the guide afterwards, select the moving object, choose its guide in **Move along a path**, and press **Edit guide path**. Drag its corners in Shape Studio (or type their positions and add or remove corners), then press **Update animation**. This replaces the object’s keys after confirmation; undo restores them. Changes to the guide do not update the animation until you apply them.

### Organise scenes

Open **My scenes**, expand **Folder & tags** on a scene, enter a folder and
comma-separated tags, and save the labels. Search matches scene names, folders
and tags; the folder selector narrows the list. Labels are local to the browser
and are copied when duplicating a scene. As with other browser-stored data, save
important work as files too. Labels are not part of share links.

### Colour and size at a key

A key can also change the look. Click a diamond on the timeline, open Keys and
tick "changes here" next to Colour or Size. The object then turns to that
colour on its way to the key, and has that particle size when it gets there.
A key without a tick keeps the look of the key before it.

The colour changes smoothly. A particle keeps its size all its life in the
game, so a change of size is shown in a few steps.

### Shape Studio

Select a shape and press **Shape Studio** in the top bar, or the key **S**.
The settings open on the Shape Studio category. It changes the points a shape
is made of, in three ways.

![A star that is twisted, with one tip pulled out by a white dot in the 3D view, and the Twist and Drag point tools in the settings on the right](docs/studio.png)

**Tools.** Choose one under "Add a tool". A shape can have up to 12, and each
works on what the tools above it have made. Every tool has an on and off tick,
Up and Down to change the order, and its own sliders.

| Tool | What it does |
|---|---|
| Drag point | A point of the shape that you drag: the shape around it comes along, the further away the less. |
| Cage | A box around the shape with eight corners to drag: the whole shape leans, widens and bends with them. |
| Bulge or pinch | Pushes the shape away from a point you place, or pulls it in. |
| Inflate | Blows the shape up like a balloon. Below 0 lets the air out. |
| Make round | Moves every point towards a ball around the middle. |
| Twist | Wrings the shape like a towel. |
| Bend | Bends the shape into an arc. 360 degrees rolls it into a ring. |
| Taper | One end wide, the other narrow, like a cone. |
| Lean | Pushes the top one way and the bottom the other, like italic letters. |
| Squash and stretch | Longer and thinner, or shorter and fatter, like rubber. |
| Flatten | Presses the shape flat. |
| Swirl | Turns the middle more than the edge. |
| Wave | Lays the shape over waves that run along it. |
| Ripple | Rings of waves from the middle. |
| Wobble | Bumps and dents, as if drawn with a shaky hand. |
| Scatter | Moves every point a little, each its own way. |
| Snap to a grid | A blocky, pixel look. |
| Mirror | Adds the mirror image: draw half a butterfly and get the whole one. |
| Repeat | Copies inside the shape itself, in a row or a ring. |
| Thin out | Keeps only some of the points, evenly. |
| Fill in | A new point between every two neighbours. |
| Move, turn, resize inside | Moves the points before the next tool, so a Mirror or a Repeat works from another place. |

**Dots to drag.** Drag point, Cage and Bulge have white dots in the 3D view.
Drag a dot and the shape follows. While the dots are there the arrows of the
object are away: press S again, or Escape, to get them back. With Snap ticked a
dot moves in steps.

**Your own shape.** "+ Draw your own shape" in Add starts a line with four
corners. Drag the corners; "Add" under Shape Studio puts a new one after the
corner you clicked, Delete takes it away. The line can be closed and smooth,
and its particles can run along it, fill its inside, or be spun around into a
3D form, like clay on a wheel.

**Loose points.** "Turn into loose points" makes every particle of a shape a
point of its own: drag them one by one, add some, delete some. The sliders and
tools of the shape are worked in and go away. **Join**, with several shapes
selected, makes one shape of loose points out of all of them.

A shape holds 600 points at most. Everything else (colours, keys, groups,
arrays, the export) works on a shaped object as on any other.

### Morph

Select the shape that should change, Ctrl+click the shape it should turn into,
and press **Morph** in the top bar, or the key **M**. Type how long it keeps
its own shape first and how long the change takes, and press the button.

![A ring and a heart are selected, and the Morph category of the settings offers to morph Ring into Heart: 1 second as it is, then 1.5 seconds to change](docs/morph.png)

The first shape gets keys for it on the timeline. On the way to the last of
them every particle flies straight to a place in the other shape, and the
shape takes over the place, the turn, the size, the colour and the particle
size of the other one. The second shape is taken out of the scene. When the
new shape has more particles, the extra ones come out of the old ones and fade
in; when it has fewer, the ones that are too many fly into others and fade
away. Drag the keys to change when it happens, and morph again for a third
shape.

Any key can change the shape. Click a diamond on the timeline, open Keys and
tick "changes here" next to Shape, then press "Pick a shape" and click one in
Add. With the time marker on such a key, the Shape Studio works on the shape
of that key: give it a Twist there and the object twists on its way.

The picture (texture) stays the one the object has: the game cannot change it
on the way. A single particle can morph into a shape too.

### Copy keys, and stretch time

**Copy keys** (under Keys) remembers what an object does. Select another
object and press **Paste keys**: it makes the same moves, turns and changes of
size, but from where it is. The keys go in at the time marker.

To make something slower or faster, type another number in **Lasts** under
"Time and repeat". Everything it does is stretched to fit, and a group
stretches all that is in it. With nothing selected, "Whole show" on the right
does the same for the whole scene. Keys cannot come closer than 0.1 seconds,
so a stretch stops there.

### Ready-made effects

![The Examples menu: Add to your scene with 22 ready-made effects in two columns, below it Open as a new scene with the Dragon, the Campfire and the Portal. Behind it a healing circle and fireworks play around the code block](docs/ready.png)

The **Examples** button at the top lists 22 finished effects under **Add to
your scene**. Click one: it is in the scene you have open, on the code block,
and plays at once.

| | | | |
|---|---|---|---|
| Explosion | Fireworks | Level up | Healing circle |
| Teleport | Sword slash | Rain | Snow |
| Magic circle | Shield | Shockwave | Fire pillar |
| Lightning | Confetti | Hearts | Pickup +1 |
| Smoke puff | Vortex | Light beam | Ice burst |
| Water splash | Countdown | | |

- **An effect is one closed group.** Move, turn and resize it as one. Open the
  group in Scene to change what is in it: a colour, a texture, how long a part
  lasts, or the words: "LEVEL UP!", "+1" and "3", "2", "1", "GO!" are
  [texts of your own](#your-own-text), so type what you like over them.
- **Several in one scene.** While the place on the code block is taken, the
  next effect stands 4 blocks further along X, and a second Explosion is called
  "Explosion 2". One Undo takes an effect out again.
- **Small.** An effect has 46 to 248 particles and fits one code block. The
  shortest, the Sword slash, is over after half a second; the longest, Snow,
  lasts 6 seconds.
- **Nothing special.** They are made of the shapes, textures and settings
  described on this page. `js/ready.js` is the file that builds them.

They were looked at in the studio's preview, one by one. None was tried in the
game from here: see [Good to know](#good-to-know).

### Examples

![A dragon made of particles breathes fire at the ground in front of the code block](docs/dragon.png)

Under **Open as a new scene**, the **Examples** button opens finished scenes to
play and to take apart. Each one opens as a scene of its own: yours stays in
[My scenes](#my-scenes).

- **Dragon.** A dragon 76 blocks wide glides towards the code block with its
  wings spread, throws its head back, opens its jaws and breathes fire at the
  ground in front of the block. It lasts 10 seconds. It is made of 76 ordinary
  objects in 8 folders (groups that do nothing but keep the list short): arcs
  for the neck, the tail and the wing bones, zigzags for the teeth, claws and
  spikes, a ball of rings for the body and smoke clouds for the fire. Select
  the folder "Dragon" to move or resize the whole animal. The export is 1,211
  particles in 3 stacked code blocks. That is twice what the studio calls a
  lot, so it can lag on slower devices. The dragon appears 70 blocks from the
  code block and 30 blocks up, on the side where Z grows.
- **Campfire (313 particles, 4.7 seconds, one code block).** Flames rise from
  the top of the code block, turn from yellow to red and shrink; sparks and
  smoke fly off. It shows Repeat and keys that set colour and size. Everything
  in it ends after the same 4.7 seconds. World Code starts a scene again when
  it is over, so exported as World Code the fire burns on and on.
- **Portal (311 particles, 6.2 seconds, one code block).** A ring that pulses
  between two pillars, two sparks that circle it and dust that is pulled in.
  It shows groups, a mirror copy (the right pillar and the left spark) and the
  moves Pulse and Orbit.

`examples/build.mjs` is the script that wrote them, and `examples/dragon.mjs`
the one for the dragon. Change the numbers at the top and run
`node examples/build.mjs`. `examples/dragon.json` is the dragon as a scene file
for **Open**.

### My scenes

![The My scenes window: a card for a new scene and seven scenes, each with a small picture, its name, how many objects it has and when it was changed last; the one that is open has a blue rim](docs/scenes.png)

Every scene you make is kept in your browser while you work, by itself: there
is nothing to press. **My scenes** in the top bar shows them all, each with a
small picture, its name and when it was changed last.

- **Click a picture** to open that scene. The one you had stays in the list.
- **Click a name** to type another one. A file you **Save** is called what the
  scene is called.
- **Copy** makes a second scene of one, to try something without risk.
  **Delete** removes one, and the Undo button next to the message brings it
  back while the window is open.
- **Nothing takes the place of anything.** **New**, **Open**, an example and a
  share link each start a scene of their own, and the scene you had stays in
  My scenes. Undo starts anew in every scene you open: its steps belong to one
  scene.
- **The picture** shows the scene where it starts, from the side you look at
  it. It is taken when you leave the scene or open My scenes, so turn the view
  first for another angle.
- **A scene nobody worked on is not kept:** the one a first visit starts with,
  an empty one, an example you only looked at. Change something in it or give
  it a name, and it stays.
- **Two tabs** can each have a scene open. With the same scene in two tabs,
  the tab you come back to shows it as the other tab left it.
- **The scenes are in this browser, on this computer.** Another browser,
  another computer or a phone has a list of its own, and so has a copy of the
  studio opened from a file (`START-HERE.html`). Clearing the browser's data
  for the site removes them. For a scene that matters, press **Save** and keep
  the file. The list holds 200 scenes.
- **A private window** keeps the scenes until the page is closed, and so does
  a browser whose store is full. My scenes says so when that is the case.

### Share a link

![The Share window over the campfire example: a link in a box, a Copy link button, and the line "Link copied: 994 characters. Paste it into a chat or a post."](docs/share.png)

**Share** in the top bar makes a link that holds your scene, and copies it.
Paste it into a chat or a post. Whoever opens it gets the studio with your
scene in it, in any browser: nothing to install, no file to send.

- **Nothing is uploaded.** The scene is written into the link itself, after
  the `#`. That is why it works on a site that only hands out files, such as
  GitHub Pages.
- **The link is a snapshot.** It holds the scene as it is when you press
  Share. Change the scene and you copy a new link.
- **Big scenes make long links.** The Portal example makes a link of about
  870 characters, the Campfire about 990 and the Dragon about 5,400. One
  Discord message holds 2,000, and the Share window says so when a link is
  longer. For a big scene, send the file from **Save** instead.
- **The Code window comes along** when there are nodes or code in it. Untick
  "with what is in the Code window" to leave it out. When a link brings code
  to you, read it before you paste it into your world, as you would with code
  from anywhere.
- **A chat shows a card.** Discord and other chats put a title, a line of
  words and a picture of the studio under a link to it. The card is the same
  for every scene: a chat is not told what follows the `#`, so it cannot know
  which scene a link holds.
- **Nobody loses a scene to a link.** A shared scene opens as one more scene
  in [My scenes](#my-scenes), and the scene that was open stays there. The
  same link opened again brings up the scene it made the first time.
- **A link cannot break the studio.** Anyone can make a link, so the studio
  does not trust one: a damaged link changes nothing, a scene far bigger than
  the game could play is refused, and a scene is only kept in the browser
  once the studio has worked it out without choking on it.

A copy of the studio that was opened from a file (`START-HERE.html`) makes
links that lead to the studio on the web.

### Keyboard and mouse

| Key | Does |
|---|---|
| W, E, R | Move, Rotate, Resize |
| Ctrl+click | Select several. Shift+click in the lists: everything in between |
| Ctrl+A | Select everything |
| Ctrl+G, Ctrl+Shift+G | Group what is selected, take the group apart |
| Ctrl+D | Duplicate, with all that is in it |
| A | Array: copies of what is selected in a row, a grid or a ring |
| S | Shape Studio: bend, twist and pull the selected shape, or move its points |
| M | Morph: the first of two selected shapes turns into the second |
| C | Code: when and where the scene plays in the game |
| Delete or Backspace | Delete what is selected, or the key whose diamond was clicked last |
| Ctrl+Z, Ctrl+Shift+Z (or Ctrl+Y) | Undo, Redo |
| F | Center the view |
| Space | Play or pause |
| K | Add a key at the time marker |
| Left, Right | Move the time marker by 0.05 seconds, with Shift by 1 second |
| Escape or Home | Back to the start. Escape also deselects and closes the export window |
| 1, 2, 3, 4 | Open or close Add, Scene, Settings, Timeline |

Mouse: drag to look around, right-drag to slide, wheel to zoom.

### Phones and tablets

![Three phone screens. Upright with Add open: the top bar in two rows, the 3D view, and the Add part slid up under it. Upright with Scene open and the switch Several on. Sideways: the top bar in one row and Settings at the right of the 3D view](docs/phone.png)

In a window up to 900 pixels wide the studio is one screen that never scrolls:

- **The top bar** is two rows that slide sideways. Play, Undo and Redo come
  first in one; the particle count, Export and Examples in the other.
- **Add, Scene and Settings** slide up under the 3D view, one at a time, and
  each scrolls by itself. The 3D view stays in sight above them. The timeline
  shares the screen with one of them only when the window is 900 pixels high or
  more.
- **A phone held sideways** has the top bar in one row, and the open part
  stands at the right of the 3D view.

With fingers, one finger turns the view, two fingers slide and zoom, and a tap
selects. The arrows that move, turn and resize are bigger. The hints say "tap",
and **With your fingers** in Settings lists the gestures while nothing is
selected.

To select several things without a Ctrl key, switch on **Several** above the
Scene list. Every tap in the list or in the 3D view then adds a thing to the
selection or takes it out. Several goes off after Group, when Scene is shut and
when a mouse is used.

The page follows the pointer that was used last, so a tablet with a mouse gets
the words and the sizes for a mouse.

This layout was tried in Chromium's phone mode. It was not tried on a real
phone or tablet, nor in Safari.

## Put it in your world

1. In Bloxd, place a **Code Block** (search for it in the creative menu).
2. Right-click it, paste the exported code and close the editor.
3. Click the block. The particles appear around it.

Everything then happens as on the timeline: objects appear, move and vanish.
Click again to start it again.

**Big scenes.** A code block holds 16,000 characters and 500 lines. When a
scene needs more, the studio splits the code into several parts and shows a tab
for each. Stack that many code blocks on top of each other and paste part 1
into the bottom block, part 2 into the next one up, and so on. Code blocks that
touch run together, so click one in the middle of the stack. If part of the
scene is missing, click the other blocks too.

**World Code.** Choose "World Code" in the export window to get a version that
redraws the scene on a timer instead of waiting for a click. Type the world
position where the studio's crate should be, then paste the code into World
Code (F8). If your World Code already has a `tick` callback, merge the two by
hand, because a world can only have one.

### Code: when and where it plays

A code block plays the scene where the block stands, when it is clicked. The
**Code** button in the top bar (key **C**) makes World Code that plays it
wherever and whenever something happens in the game: around a player who
joins, where a player looks on a right click, at a mob that is hit.

![The Code window with four nodes joined by wires: When a player clicks (right click), If the player holds a Stick, Not too often, Play the particles in front of the player's eyes](docs/code.png)

**Nodes.** Press **+ Add Node** and pick an event, then add "Play the
particles". A new node is wired to the one that is picked. Pull a wire from a
red square on the right of a node onto the node that runs next; click a wire
to cut it. Drag the background to slide the picture, the wheel zooms. The
**Examples** are pictures to start from.

| Kind | Nodes |
|---|---|
| Events | When a player joins, clicks, uses something, says (chat), jumps, hits a mob, kills a mob, hits a player, kills a player, stands on a block, lets a charged item go; when a mob hits a player; when something thrown lands; Every (at once, and then again every so many seconds); When the world starts |
| Loops | For each player, Repeat, Wait |
| Logic | If (luck, crouching, holds an item, is near a place, the kind of mob), Not too often |
| Particles | Play the particles: at the player, in front of the player's eyes, on the block the player looks at, at the mob or player the event is about, on the block it is about, or at a fixed place. Turned as built, the way the player looks, from the player to the mob, or a random way round |
| Actions | Send a message, Play a sound, Push, Change health, Run your own code |

A run knows what its event knows: which player, which mob, which block. A node
that needs a player in a run without one (after "Every", for example) says so
on its card: put "For each player" before it.

The place a scene is played at is where the middle of the floor of the
studio's crate goes: build an aura around the crate and it plays around the
player. When the scene is turned, what points along +Z (the blue arrow) in the
studio points the way the player looks.

**Your own code.** The second tab takes code you write yourself. It goes into
the World Code as it is. `psPlay(pos, facing)` plays the particles from there
too. Set the language to **TypeScript** to write types, which the game checks;
the World Code then belongs in a file called `index.ts`. What the studio itself
writes asks the game through `psApi`, a name without types, so that no type of
the game's holds it up. Your own code uses `api`.

When your own code sets a callback that the nodes use too (`onPlayerJump`, for
example), both run: the nodes first, then yours.

**World Code** is the third tab: copy it, press F8 in a world of your own and
paste it in place of what is there. With TypeScript, rename `index.js` to
`index.ts` first.

**Export options**

| Option | Meaning |
|---|---|
| Positions | How finely positions are stored. 0.01 block is exact. 0.05 and 0.1 give shorter code. |
| Hide beyond | Players further away than this many blocks do not see the particles. 0 means always shown. |

## What the settings mean

| Setting | Meaning |
|---|---|
| Texture | One of the 15 particle pictures the game offers. |
| Colour | Tints the picture. "Second colour" gives every particle a random mix of the two. |
| Colours | Shapes only. How the two colours, or a rainbow, go across the shape. See [Colours across a shape](#colours-across-a-shape). |
| Text, Written | A text of your own only. What it says, and how it is written. See [Your own text](#your-own-text). |
| Effect, Box | A game effect only. Which of the game's effects it is, and the sides of the box it plays in. See [The game's own effects](#the-games-own-effects). |
| Size | Particle size in blocks. "Sizes up to" makes them vary. |
| Appears | Seconds after the click until the object shows up. The same as dragging its bar on the timeline. |
| Lifetime | How long the particles stay. The studio shows the time in seconds. An object with keys stays at least until its last key. |
| Fade in | The particles get visible over the first fifth of the time the object is there. |
| Fade out | The particles fade away over the last fifth of that time. |
| Blend | How particles mix with what is behind them. Normal is the usual choice. Glow adds light. |
| Move | Speed along X, Y and Z. With Move Y = 1 and Lifetime 6, the particles rise 6 blocks before they vanish. |
| Scatter | Adds a random extra speed to each particle, in any direction. |
| Grow | Shapes only. Particles fly away from the middle of the shape, or towards it below 0. |
| Gravity | Below 0 the particles fall, above 0 they float up, faster and faster. |
| Turning | Objects with keys only. Unticked, the object turns the short way round to the next key. Ticked, it turns by the Rotation numbers as typed, so 360 is a full turn. |
| Repeat, Every | How many times it is played, and the seconds from one play to the next. |
| Lasts | Seconds one play takes. Type another number to stretch everything it does. |
| In group | The group it belongs to. Its Position then counts from the pivot of that group. |
| Move only the pivot | Groups only. While ticked, moving the group moves the point it turns about and leaves what is in it where it is. |

## Good to know

- **The Code window was not tried in the game from here.** Its World Code uses
  callbacks and functions as the Bloxd documentation describes them, and the
  tests run it against a stand-in for the game and check the TypeScript with
  the TypeScript compiler. Which way round a turned scene comes out, and how
  the game takes a long World Code, has to be seen in a world. Try one of the
  Examples first.
- **A morph costs particles.** A game particle flies one straight line, so the
  change needs particles of its own, and the shape that stays afterwards needs
  new ones again. The particle count at the top says how many the scene makes
  in all.
- **The game's own effects were not tried in the game from here.** Their 121
  names are the ones the Bloxd documentation lists, and the code calls
  `api.playParticleEffect` as it describes. What each looks like, how long it
  lasts and how it fills its box has to be seen in a world. On the timeline an
  effect counts for the length of the scene like a single particle, which is
  only a guess at how long the game shows it.
- **The ready-made effects were not tried in the game either.** They are
  ordinary scenes, so what holds for every export holds for them. They were
  tuned by eye in the preview, which is an estimate.
- **The card of a link was not seen in a real chat from here.** Its tags are
  the ones Discord and other chats read, and the picture is where they point.
  How each chat lays it out is up to the chat.
- **A picture can cost many particles.** One particle for every dot: a picture
  32 dots across can need a thousand. Take fewer dots or leave out the
  background.

- **Not tested inside Bloxd.** The exported code is checked by automated tests
  against the documented API and against how the game's own code reads its
  options. It has not been run in the game from here. If something looks
  different in your world, the game is right and the studio is wrong.
- **The preview is an estimate.** Timing, movement and blend modes are copied
  from how the game's code works, not measured in the game. In particular, the
  seconds shown for a lifetime assume the game's usual particle speed.
- **Many particles cost speed.** The code makes one particle effect per
  particle. A few hundred is a sensible size. The studio warns above 600, and
  very large scenes may lag or be cut short by the game's limit on how long a
  script may run.
- **Timing was not tried in the game from here either.** Bloxd code cannot
  wait. So the studio gives every particle its whole plan at the click: when
  to show up, where to fly and when to go. It writes that plan with options
  the game documents (`colorGradients`, `velocityGradients`) and the tests
  play it in a copy of the particle engine. Scenes without timing export
  exactly the code they did before the timeline existed. Groups that move,
  repeats and colours at keys are written with the same options. Users have
  since played scenes with keys in the game: they play, and what was wrong
  with them is the next point. Still, try a small timed scene in your world
  first.
- **Fast groups can be out of step in the game.** A particle counts its time
  from the moment the game makes it, and Bloxd makes the particles of a click
  one after the other. With hundreds of them that seems to take the game a few
  frames, so what is made last does everything a little late. Users saw it as
  things in a group that flew off at different moments. The code now makes
  together what has to be in step: what is in a group that moves, and objects
  that were given the very same keys. Their particles are made in the order of
  time, so that what is seen at the same moment is made at the same moment,
  whichever object it belongs to. What comes after something in the show (a
  splash where a group lands) is made next to the last particles of it, so it
  comes when the group does. In the copy of the particle engine, with the
  particles of a click made over a tenth to a quarter of a second, eight arcs
  that fly as one stay 7 to 30 times closer together that way. It is not
  perfect: the faster things move and the more particles move at once, the
  more is left, and where one stretch of the way takes over from the next a
  point can be seen twice for a moment. The export window says so when a
  scene is fast and big. What is in different code blocks is not made
  together at all. If things that should move as one drift apart, put them in
  one group and give the keys to the group. This is concluded from what users
  saw and from the copy of the engine: nobody here has seen how the game
  makes its particles.
- **Keys cost particles.** A particle can only fly along a straight line. So
  every stretch between two keys gets particles of its own, and a turn gets
  several sets of them. An object with three keys needs about four times its
  particles. The counter at the top and the Keys box on the right show the
  real number.
- **Big, quick turns.** A turn is flown as short straight stretches. A large
  shape that turns far in a short time can look angular, and the Keys box then
  says so. Give the turn more time or add a key halfway.
- **Groups that move cost particles too.** What is in a group that turns flies
  the same kind of short straight stretches: from 8 for a full turn on a small
  circle to about 20 on a big one. So one round of Orbit or Spin makes that
  many particles for every point. Far from the pivot the path may be off by up
  to 1% of that distance. A group that only slides at a steady pace is cheap.
- **Repeats cost particles and code.** Every play is written out in the code.
  A scene with many plays can need more than one code block.
- **Colours that change.** A piece that changes colour while it is seen is
  switched on over 75 milliseconds. On a device that draws fewer than 20
  frames a second, a point can be faint for one frame at such a moment.
- **Mirror copies and stretched groups.** A mirror copy has one size the other
  way round (a negative Stretch). That is intended. Taking apart a group that
  is stretched more along one side than another, with turned things in it, can
  bend them slightly: a shape can be turned and stretched, but not slanted.
- **A flash with Glow.** At a key, two sets of particles can show at once for
  a frame or two. With a Glow blend that moment is brighter.
- **Long waits.** An object that appears after 30 seconds is made at the click
  and waits unseen. Whether the game keeps unseen particles that long, for
  example when the player walks away, is not known.
- **Stacked code blocks.** The game's documentation says touching code blocks
  run together but not how far that reaches along a stack, so a tall stack may
  need more than one click.
- **Three preview pictures are stand-ins.** The real pictures for
  `fishingFishSilhouette`, `snowflake` and `pixel_puff_6` could not be obtained,
  so the studio shows its own drawings, marked `~`. The game uses its real
  pictures. See [textures/README.md](textures/README.md).

## For developers

No build step is needed to run it: plain HTML, CSS and ES modules, with
three.js included in `vendor/`.

```
npm start        # serve the folder on http://localhost:8080
npm test         # all tests, one run for every processor of the computer
npm test -- "own text"   # only the tests with these words in their name
npm install      # once, before the next command
npm run build    # rebuild START-HERE.html and the versions in index.html
```

`npm test` deals the tests out to as many runs as the computer has processors
(8 at most) and prints what failed at the end. `node --test tests/*.test.mjs`
is the same in one run. Most of the time goes into the shape library: every one
of its 53190 shapes is worked out and compared with its fingerprint.

`tools/tests-workflow.yml` lets GitHub run the tests on every pull request and
on every change to `main`. It is kept outside `.github/` because the account
that pushes here may not add workflows: copy it to
`.github/workflows/tests.yml` on github.com to switch it on.

**The shapes are worked out when they are asked for.** The page opens with the
names of the shapes and no points. A shape file exports `unpack`, which builds
its lists the first time one of its shapes is shown, searched or added
(`whenAsked` in `js/shape-kit.js`). That is why the page is ready in about a
quarter of a second where it took three times as long.

`START-HERE.html` is built from the other files. After changing anything in
`index.html`, `js/`, `css/`, `vendor/` or `textures/`, run `npm run build`;
`npm test` fails while the file is out of date. After changing an example, run
`node examples/build.mjs` first.

The same command writes versions into `index.html`. A web server lets a
browser keep files for some minutes (GitHub Pages: ten), so after an update a
reload used to run the new page with the old scripts: a new button that did
nothing. Now the address of every script and of the style sheet ends in a
version made from what is in the file (`js/app.js?v=1a2b3c4d`), so a file that
changed is fetched and the others are not. The scripts name each other plainly;
the list at the top of `index.html` adds the versions. `version.txt` holds the
version of the whole site: a page asks for it when it opens, and loads itself
again, once, when it is not the newest. `npm test` fails while the versions are
out of date. `START-HERE.html` has none of this.

A scene is a flat list of objects. A group is an entry with the shape `group`,
and what is in it names the group as its `parent`. `sceneTree()` in
`js/scene.js` answers who is in what and when everything happens.

| Path | What it is |
|---|---|
| `index.html`, `css/style.css` | The page and its looks |
| `version.txt` | The version of the site. A page that the browser kept asks for it to know whether it is the newest. Written by `npm run build` |
| `js/shapes.js` | The shape library: the first 24 shapes, the tabs and the search. Each shape returns a list of points |
| `js/shape-kit.js` | The geometry tools the shapes are built from, and the small drawing language used for letters and pictures |
| `js/shapes-geo.js` | Shapes made from formulas: more basic outlines, 3D shapes, curves and effects |
| `js/shapes-flat.js`, `js/shapes-curves.js`, `js/shapes-solid.js`, `js/shapes-effects.js` | More of the same: flat shapes and patterns, curves, 3D shapes, effects |
| `js/shapes-text.js` | Letters (capital, small, with accents, Greek, runes), numbers, Roman numerals, dice, punctuation and signs |
| `js/shapes-icons.js`, `js/shapes-signs.js`, `js/shapes-living.js`, `js/shapes-stuff.js` | Pictures: symbols and faces, nature and animals, food, things, travel and costume |
| `js/shapes-marks.js`, `js/shapes-wild.js`, `js/shapes-goods.js` | More pictures for the same tabs, in the same order |
| `js/shapes-extra.js` | More shapes made from formulas, for the Basic, 3D, Curves, Patterns and Effects tabs |
| `js/shapes-pixel.js`, `js/shapes-pixel2.js` | Pixel art: pictures written as rows of dots |
| `js/shapes-scripts.js` | More letters: with accents, Greek, Cyrillic, hiragana, katakana, kanji, Hangul and Hebrew |
| `js/shapes-words.js` | Words, outline letters and numbers, Morse code, Braille, flag signals, Pigpen, Ogham, typed faces |
| `js/shapes-count.js` | Bigger numbers, circled numbers, scores, dominoes, playing cards, clock times, Mayan numbers, more signs |
| `js/shapes-forms.js`, `js/shapes-space.js`, `js/shapes-models.js`, `js/shapes-magic.js` | Still more shapes made from formulas: basic shapes, curves and patterns; 3D solids and buildings; 3D things; effects |
| `js/shapes-emblems.js`, `js/shapes-outdoors.js` | Still more pictures: symbols and faces, nature and animals |
| `js/shapes-numbers.js` | Two thousand more numbers: every number up to 999, percentages, rankings, prices, badges, results, times tables, a digital clock |
| `js/shapes-vocab.js`, `js/shapes-names.js` | The Words tab and the Names tab: lists of words (also in five other languages) and of first names, written with the stroke letters |
| `js/shapes-bent.js`, `js/shapes-labels.js` | Words on an arch, on a wave, round a circle and around a ring in 3D; words in outline letters, speech bubbles, keys, arrows for every direction, slanted letters |
| `js/shapes-combos.js`, `js/shapes-badges.js` | The Combos tab: little pictures and the formations they are set out in. And the same pictures, and the letters, inside a frame |
| `js/shapes-framed.js` | The Framed tab and the Decorated tab: every picture of the picture tabs in a frame, and with little things around it |
| `js/shapes-ornaments.js` | Snowflakes, flowers, suns, mandalas, shields, frames and magic circles, each kind put together from a few parts |
| `js/shapes-solids2.js`, `js/shapes-famous.js` | More solids, found from their corners, and letters with depth; curves with a name |
| `js/shapes-pixel3.js` | More pixel art put together from parts: words in one or two lines, numbers, faces |
| `js/shape-mix.js` | For the pictures that are put together by rule: short ways to write strokes, where a stroke meets an outline, and `family()`, which deals the parts out so that no two pictures are alike |
| `js/shapes-monsters.js`, `js/shapes-robots.js`, `js/shapes-items.js`, `js/shapes-cosmos.js` | The Monsters, Robots, Items and Space tabs: each kind is a few lists of parts |
| `js/shapes-mandalas.js`, `js/shapes-buildings.js`, `js/shapes-sea.js` | The Mandalas, Buildings and Sea tabs, made the same way |
| `js/shapes-sprites.js`, `js/shapes-spiro.js` | Pixel invaders, heroes and starfighters, put together from rows of dots; spirographs, each from four numbers |
| `js/shape-build.js` | For things in 3D that are put together by rule: `turned()` spins a profile around an axis, `thick()` gives a drawing depth, `plate()` lays a drawing in space; `solidFamily()` and `flatFamily()` deal the parts out |
| `js/shapes-loot3d.js`, `js/shapes-gear3d.js` | The 3D loot and 3D gear tabs: each kind is a few lists of parts, built in space |
| `js/shapes-loot.js`, `js/shapes-gear.js` | The Loot and Gear tabs: flat pictures; the turned things are the profiles of the 3D files seen from the front |
| `js/scene.js` | Scene data, groups and repeats, checks for loaded files, the preview maths |
| `js/motion.js` | Timing: where an object is at a time, and the plan each particle gets for the game. The top of the file explains how |
| `js/codegen.js` | Turns a scene into Bloxd code, split to fit code blocks |
| `js/viewport.js` | The 3D view (three.js) |
| `js/timeline.js` | The timeline: bars, diamonds, the time marker |
| `js/deform.js` | The tools of the Shape Studio: every deformer, its sliders and its dots |
| `js/forms.js` | The form of an object: a shape of the library, a drawn line, loose points or a text, with its deformers on top |
| `js/writing.js` | A text of one's own: which letters and signs can be written, the ways of writing, and the points of a text |
| `js/shades.js` | Colours across a shape: the ways, which particle gets which colour, and the bands of one colour a shape is cut into |
| `js/picture.js` | A picture becomes particles: made smaller, its colours brought down to a few, its background left out. Works on numbers, without the page |
| `js/presets.js` | The game's own effects: their 121 names, the groups and the names the page lists them by, and the box one plays in |
| `js/ready.js` | The 22 ready-made effects behind the Examples button, each built from ordinary objects |
| `js/morph.js` | Morphing: which particle of one shape becomes which particle of the other |
| `js/nodes.js` | The Code window without the page: the kinds of node, and the World Code a picture of nodes makes |
| `js/code-ui.js` | The Code window: cards, wires, dragging, the list of nodes |
| `js/edits.js` | Changes that involve several objects: group, ungroup, mirror copy, duplicate, array, stretch time, copy and paste keys, move a pivot, morph, join |
| `js/share.js` | Share links: how a scene is packed into a link and read out of one. The top of the file says what must never change, so that old links keep working |
| `js/share-ui.js` | The Share window, and what reads the share link in the address of the page |
| `js/library.js` | My scenes without the page: every scene in an entry of its own in the browser's store. The top of the file says where everything is kept |
| `js/library-ui.js` | The My scenes window: the cards with their pictures |
| `js/moves.js` | The ready-made moves |
| `js/examples-data.js` | The scenes behind the Examples button. Written by `examples/build.mjs` |
| `js/app.js` | Buttons, panels, the categories of settings, the shape picker, undo, saving, the export window, and which scene is open |
| `js/ui.js` | Small helpers for building the page, and the categories that open and close |
| `js/assets.js` | Finds the pictures, as files or inside the single-file build |
| `tests/core.test.mjs` | Tests. They run the exported code against a stand-in for the game's `api` |
| `tests/edits.test.mjs` | Tests for `js/edits.js` and `js/moves.js` |
| `tests/studio.test.mjs` | Tests for the Shape Studio, Morph and the Code window. The one that checks the TypeScript needs `npm install` and is skipped without it |
| `tests/share.test.mjs` | Tests for share links: every scene comes back as it was, old links keep working, and no link can harm the studio |
| `tests/library.test.mjs` | Tests for My scenes: what is kept comes back, whatever the browser's store does; the scene from before there was a list is not lost; nothing read from the store is trusted |
| `tests/extras.test.mjs` | Tests for a text of one's own, colours across a shape, pictures, the game's own effects, the ready-made effects, the page on a phone and the card of a link |
| `tests/shard.mjs`, `tools/test.mjs` | What deals the tests out to several runs, so that `npm test` uses every processor |
| `tests/shapes.test.mjs`, `tests/shape-digests.json` | Tests for the shapes that are made from parts, and a fingerprint of every heading of the library: a shape must go on giving the points it gave |
| `tests/babylon-sim.mjs` | A copy of how Babylon.js, the 3D engine behind the game, updates a particle each frame. The tests play timed exports in it at 12 to 144 frames per second, and with the particles of a click made one after the other instead of all at once |
| `tools/` | Local server, the single-file build, the versions of the files (`sources.mjs`), `shape-list.mjs`, which writes the list of shapes, and `shape-digests.mjs`, which writes their fingerprints |
| `textures/` | Particle pictures used for the preview |
| `vendor/` | three.js, the 3D library |
| `examples/` | The scripts that write the examples, and the dragon as a scene file |
| `docs/` | The pictures on this page, the list of all shapes, and `card.png`, the picture a chat shows for a link to the studio |

### Add a shape of your own

A picture is one line in a list of one of the picture files, for example
`FRUIT` in `js/shapes-stuff.js`: an id, a name and a drawing. The list it is in
decides its tab and its heading.

```js
['arrow', 'Arrow', 'M0,0 L0,10 M-3.5,6.5 L0,10 L3.5,6.5'],
```

`M` moves the pen and `L` draws a line to a point. The other commands (curves,
arcs, circles, single dots, mirroring) are listed in `js/shape-kit.js` under
"drawings". Use whatever size suits the picture: it is centred and scaled to
fit, and particles are spread evenly along the strokes with one on every
corner. Search words go in a fourth place: `{ tags: 'fruit red' }`.

A pixel art picture is one line in `js/shapes-pixel.js`: its rows from top to
bottom with `/` between them, `#` for a dot and `.` for none.

A picture in the Animals, Faces, Food, Nature, Things, Travel, Costume or
Symbols tab also gets its shapes in the Framed tab and the Decorated tab by
itself: `js/shapes-framed.js` puts every picture in every frame. A new frame is
one line in `FRAMES` there, a new thing to put around a picture one line in
`AROUND`.

A word is one more word in a list of `js/shapes-vocab.js`, a name one more name
in `js/shapes-names.js`. A little picture for the Combos tab is one line in
`MINIS` in `js/shapes-combos.js`, and gives a whole row of shapes: every
formation is made for it.

A picture of the Monsters, Robots, Items, Space, Mandalas, Buildings, Sea,
Loot, Gear, 3D loot or 3D gear tab
is not written down anywhere: its kind has a few lists of parts, and `family()`
in `js/shape-mix.js` (`solidFamily()` and `flatFamily()` in `js/shape-build.js`
for the last four) gives member 1 the first part of every list, member 2 the
second, and so on round each list. The lists of a kind have lengths that share
no divisor (such as 5, 7, 8 and 9), which is why no two members are alike. So a list
cannot get one more part later: every member after the first few would change,
and with it the scenes that use it. More pictures are a new kind, with lists of
its own, under a new heading.

A new heading is a name in the `subs` of its tab, in `CATEGORIES` in
`js/shapes.js`. The headings show in that order. A new tab is a new entry in
`CATEGORIES`; the page measures how much room the rows of tabs take, so the
panel needs no other change. A name with a word of nine
letters or more also needs a place where that word may break under its picture:
add it to `BREAKS` in the same file ("screw|driver").

Then run `node tools/shape-list.mjs`, which writes `docs/shapes.md` again and
prints the table above, `node tools/shape-digests.mjs`, which notes the
fingerprints of the new shapes, `npm test`, which checks every shape, and
`npm run build`. The tests know how many shapes there are, so update the number
there and in the three places in this file.

## Credits and licence

- Code: Apache License 2.0, see [LICENSE](LICENSE).
- [three.js](https://threejs.org) 0.170: MIT, see `vendor/LICENSE-three.txt`.
- Particle pictures and the code block picture: Bloxd artwork, not covered by
  the licence above. Where each file came from is listed in
  [textures/README.md](textures/README.md).
- The Bloxd Code API is documented at <https://bloxd.io/docs>.
