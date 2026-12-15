// scenes-morning.js — Chapter 1, MORNING: four places, one minute apart.
// Each difference is [x, y, radius, label, kind, before, after] in panel
// coordinates (600x560). Big, kind story beats: things arrive, leave, swap.

export const MORNING_SCENES = [
  {
    id: 'harbour-dawn', name: 'Harbour at Dawn', chapter: 'MORNING', kind: 'harbour',
    seed: 1101, time: 150, sky: ['#7fb2d9', '#f7c98b'], ground: '#2e6b8a', far: '#5d7a9a',
    accent: '#e4572e', dark: false, bunting: true, buntingY: 108, sign: 'HARBOUR',
    intro: 'The ferry bell rang. What moved before it sailed?',
    diffs: [
      [92, 150, 36, 'The red flag turned gold', 'flag', '#e4572e', '#f2b134'],
      [300, 128, 34, 'A balloon escaped', 'balloon', '#e76f9a', 0],
      [488, 168, 34, 'The gull flew off', 'bird', '#f4ead8', 0],
      [168, 300, 36, 'The harbour cat arrived', 'cat', 0, '#3a3a4a'],
      [398, 316, 34, 'The sign flipped to SAIL', 'sign', 'WAIT', 'SAIL'],
      [252, 452, 34, 'A fish jumped', 'fish', 0, '#f2b134'],
      [516, 468, 34, 'The lantern lit early', 'lantern', 0, '#ffcd6e'],
    ],
  },
  {
    id: 'bakery-street', name: 'Bakery Street', chapter: 'MORNING', kind: 'bakery',
    seed: 2202, time: 145, sky: ['#8ec9e8', '#fde3b8'], ground: '#9a7a5c', far: '#7a8ab0',
    accent: '#b8523a', dark: false, bunting: false, sign: 'BOULANGERIE',
    intro: 'Croissants out, shutters up — and one minute of small thefts.',
    diffs: [
      [84, 176, 34, 'The awning flag changed', 'flag', '#2a9d8f', '#e4572e'],
      [300, 150, 33, 'The clock gained a minute', 'clock', 1, 2],
      [508, 188, 34, 'A hat swapped colour', 'hat', '#f2b134', '#4a7fc9'],
      [150, 330, 34, 'The sign now says OPEN', 'sign', 'SHUT', 'OPEN'],
      [446, 338, 33, 'Coffee appeared', 'cup', '#e4572e', '#2a9d8f'],
      [256, 452, 34, 'The bakery cat left', 'cat', '#c97b3a', 0],
      [388, 470, 32, 'A sunflower opened', 'flower', 0, '#f2b134'],
      [96, 478, 32, 'The crate lid opened', 'box', 0, '#a9714b'],
    ],
  },
  {
    id: 'train-platform', name: 'The 7:01 Platform', chapter: 'MORNING', kind: 'train',
    seed: 3303, time: 140, sky: ['#a8c8e0', '#f2d8a8'], ground: '#6a6a7a', far: '#6a7a9a',
    accent: '#c0392b', dark: false, bunting: false, sign: 'PLATFORM 2',
    intro: 'One minute to departure. Luggage has a mind of its own.',
    diffs: [
      [110, 142, 33, 'The departure board ticked', 'sign', '7:01', '7:02'],
      [300, 120, 32, 'A kite rose over the roof', 'kite', 0, '#e76f9a'],
      [492, 156, 33, 'The lamp went out', 'lamp', 1, 0],
      [176, 276, 33, 'A red umbrella opened', 'umbrella', 0, '#e4572e'],
      [420, 286, 32, 'The suitcase star appeared', 'star', 0, '#f2b134'],
      [92, 452, 32, 'The wheel hub turned red', 'wheel', 0, 1],
      [282, 478, 33, 'A key was dropped', 'key', 0, '#d9a41f'],
      [470, 466, 32, 'The pigeon arrived', 'bird', 0, '#8a93ad'],
    ],
  },
  {
    id: 'market-square', name: 'Market Square', chapter: 'MORNING', kind: 'market',
    seed: 4404, time: 135, sky: ['#7fc4e8', '#ffe0ae'], ground: '#a8895e', far: '#7a8ab0',
    accent: '#e4572e', dark: false, bunting: true, buntingY: 100, sign: 'MARKET',
    intro: 'Stalls open, bells ring, somebody swaps the apples.',
    diffs: [
      [76, 168, 33, 'The market flag swapped', 'flag', '#4a7fc9', '#e76f9a'],
      [232, 138, 32, 'A balloon changed hands', 'balloon', '#2a9d8f', '#f2b134'],
      [420, 142, 32, 'The bell started ringing', 'bell', 0, '#d9a41f'],
      [532, 210, 31, 'An apple ripened red', 'apple', '#7fc97f', '#e4572e'],
      [150, 306, 32, 'The price sign changed', 'sign', '2 FOR 1', '3 FOR 1'],
      [330, 300, 31, 'A flower stall bloomed', 'flower', 0, '#e76f9a'],
      [492, 330, 32, 'The cat stole a fish', 'cat', 0, '#5a5a6e'],
      [210, 472, 32, 'A book was left behind', 'book', '#4a7fc9', '#e4572e'],
      [404, 484, 31, 'The lantern colour changed', 'lantern', '#ffcd6e', '#e76f9a'],
    ],
  },
];
