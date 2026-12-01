/*
  VENUE STOPS — edit this file to add or change spots.

  id       unique name, also used in the link (#entrance)
  title    shown on the info card
  desc     one or two lines about what you see
  image    put the decorated view at images/<id>.jpg and a small copy at images/thumb-<id>.jpg
  before   put the empty-venue photo at images/before-<id>.jpg — or write  before: null  if there isn't one
  x, y     position on the mini-map, 0–100 (x left→right, y top→bottom)
  heading  which way the camera faces on the map, degrees (0 = up/north, 90 = right)
  links    arrows painted on the ground:
             to     id of the stop it walks to
             angle  direction of the arrow on screen: 0 forward, -90 left, 90 right, 180 behind
             label  text shown on hover
*/
window.VENUE = {
  name: "Our Wedding Venue",
  subtitle: "Walk-through of the decor",
  note: "Decor visualised with AI — final setup may differ.",
  start: "entrance",
  stops: [
    { id: "entrance", title: "The Entrance", desc: "Guests arrive on the paved drive — welcome mirror on the left, Ganesh table on the right, the aisle leading to the mandap ahead.",
      x: 50, y: 90, heading: 0,
      links: [ { to: "aisle", angle: 0, label: "Walk to the aisle" },
               { to: "tea", angle: -70, label: "Chai & Snacks cart" },
               { to: "selfie", angle: 70, label: "Selfie spot" } ] },

    { id: "aisle", title: "Start of the Aisle", desc: "Past the stepping stones: petal rangolis, rose and jasmine pots, gold-fringed umbrellas and cane-back seating on both sides.",
      x: 50, y: 70, heading: 0,
      links: [ { to: "frontrow", angle: 0, label: "Walk to the front row" },
               { to: "entrance", angle: 180, label: "Back to the entrance" } ] },

    { id: "frontrow", title: "Front Row", desc: "Close to the mandap, under the big tree — the front rows and the petal path to the steps.",
      x: 44, y: 51, heading: 15,
      links: [ { to: "mandap", angle: 0, label: "Up to the mandap" },
               { to: "side", angle: 75, label: "Side lawn, towards the lake" },
               { to: "aisle", angle: 180, label: "Back down the aisle" } ] },

    { id: "mandap", title: "The Mandap", desc: "Carved dark-wood roof, jasmine-and-rose pillars, kolam platform and rose-petal beds at the steps.",
      x: 50, y: 40, heading: 0,
      links: [ { to: "lookback", angle: 180, label: "Turn around — view from the mandap" },
               { to: "frontrow", angle: -150, label: "Back to the front row" } ] },

    { id: "lookback", title: "View from the Mandap", desc: "What the couple sees: every seat facing you, the aisle running back to the welcome setup at the entrance.",
      x: 50, y: 34, heading: 180, before: null,
      links: [ { to: "entrance", angle: 0, label: "Walk back to the entrance" },
               { to: "mandap", angle: 180, label: "Turn back to the mandap" } ] },

    { id: "side", title: "Side Lawn", desc: "From the stone path by the big tree — the mandap on the left, seating, and the door frame by the lake in the distance.",
      x: 66, y: 47, heading: 40,
      links: [ { to: "lakedoor", angle: 10, label: "Walk to the lakeside door" },
               { to: "frontrow", angle: -110, label: "Back to the front row" } ] },

    { id: "lakedoor", title: "Lakeside Door Frame", desc: "The carved door with jasmine swags, framing the lake — the photo spot by the water.",
      x: 86, y: 22, heading: 70,
      links: [ { to: "side", angle: 180, label: "Back to the side lawn" } ] },

    { id: "selfie", title: "Selfie Spot", desc: "An oversized gold frame and a giant polaroid frame, with garlanded brass Shree Ram idols on either side.",
      x: 70, y: 80, heading: 300,
      links: [ { to: "entrance", angle: -60, label: "Back to the entrance" },
               { to: "aisle", angle: 30, label: "Walk to the aisle" } ] },

    { id: "tea", title: "Chai & Snacks", desc: "A white wooden tea cart under a lace canopy — brass kettles, filter coffee and snacks by the round planter.",
      x: 25, y: 78, heading: 20,
      links: [ { to: "entrance", angle: 120, label: "Back to the entrance" },
               { to: "aisle", angle: 60, label: "Walk to the aisle" } ] }
  ]
};
