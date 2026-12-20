/* ==========================================================
   Nuhash Creates — gallery data
   To add a new artwork:
     1. Put the image in assets/gallery/  (jpg, png, webp or svg)
     2. Copy one block below, paste it at the top of the list
     3. Change the fields and save. That is all.

   Fields
     id           unique, lowercase, no spaces
     title        shown on the card and in the viewer
     category     any word you like; filter buttons are built from these
     date         "YYYY-MM" (shown as "Mar 2026"); newest is listed first
     medium       short line shown in the viewer
     description  one or two sentences shown in the viewer
     alt          what the image shows, for screen readers
     src          path to the file
     width,height the image's pixel size (keeps the layout from jumping)
   ========================================================== */
window.NUHASH_GALLERY = [
  {
    id: "almanac-cover", title: "Almanac Cover", category: "Poster", date: "2026-11",
    medium: "Screen-print study, gold and olive",
    description: "A cover for an imagined yearly almanac, with a brass sun rising over two layers of hill.",
    alt: "A poster with a gold sun over green hills inside a double olive border, titled Almanac.",
    src: "assets/gallery/almanac-cover.svg", width: 700, height: 1050
  },
  {
    id: "river-weave", title: "River Weave", category: "Abstract", date: "2026-09",
    medium: "Ink lines on toned paper",
    description: "Forty-odd lines following one current, with a single gold thread crossing them all.",
    alt: "Flowing wavy lines in olive, sage and brown across beige paper, with one thick gold line.",
    src: "assets/gallery/river-weave.svg", width: 1000, height: 750
  },
  {
    id: "fern-lanterns", title: "Fern Lanterns", category: "Botanical", date: "2026-07",
    medium: "Gouache and brass leaf",
    description: "Three ferns reaching up toward gold lanterns that hang from the top edge.",
    alt: "Three green ferns on a beige background with gold round lanterns hanging on thin lines.",
    src: "assets/gallery/fern-lanterns.svg", width: 750, height: 1000
  },
  {
    id: "the-quiet-orchard", title: "The Quiet Orchard", category: "Illustration", date: "2026-05",
    medium: "Digital painting",
    description: "Rows of fruit trees in late light, with the sun low and gold over the far hill.",
    alt: "Rows of round green trees with gold fruit on a hillside under a pale green sky and a gold sun.",
    src: "assets/gallery/the-quiet-orchard.svg", width: 1000, height: 800
  },
  {
    id: "moss-study", title: "Moss Study No. 3", category: "Abstract", date: "2026-03",
    medium: "Ink and watercolour",
    description: "Soft overlapping circles with a drift of tiny moss dots gathering along one hill.",
    alt: "Overlapping translucent circles in sage and gold with many small dark green dots along a curved hill.",
    src: "assets/gallery/moss-study.svg", width: 800, height: 1000
  },
  {
    id: "field-notes", title: "Field Notes in Olive", category: "Botanical", date: "2025-12",
    medium: "Pen and wash",
    description: "A page of nine leaves, each drawn the way a walk-and-sketch notebook would hold it.",
    alt: "A three by three grid of hand-drawn leaves in green and gold with small lines of writing below each.",
    src: "assets/gallery/field-notes-in-olive.svg", width: 900, height: 900
  },
  {
    id: "parchment-moon", title: "Parchment Moon", category: "Poster", date: "2025-10",
    medium: "Print design, two spot colours and gold",
    description: "A cream moon over four ridges of green, framed in thin gold rules.",
    alt: "A large cream moon over layered green hills at night, with gold stars and a gold double border.",
    src: "assets/gallery/parchment-moon.svg", width: 800, height: 1000
  },
  {
    id: "brass-seeds", title: "Brass Seeds", category: "Illustration", date: "2025-08",
    medium: "Gouache on dark brown paper",
    description: "Seeds scattered across the page, as if just shaken out of a pocket.",
    alt: "Many gold, cream and sage seed shapes scattered on a dark brown background.",
    src: "assets/gallery/brass-seeds.svg", width: 750, height: 1000
  },
  {
    id: "low-tide-ledger", title: "Low Tide Ledger", category: "Abstract", date: "2025-06",
    medium: "Layered paper cut-outs",
    description: "Nine bands of colour stacked like the lines of a tide table.",
    alt: "Horizontal wavy bands in sage, olive, gold, brown and cream with small cream dots.",
    src: "assets/gallery/low-tide-ledger.svg", width: 900, height: 900
  }
];
