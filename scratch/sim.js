const players = [
  { id: 'p_0', hand: [{id: 1}, {id: 2}, {id: 3}, {id: 4}, {id: 5}] },
  { id: 'p_1', hand: [{id: 6}, {id: 7}, {id: 8}, {id: 9}, {id: 10}] }
];

let drawPile = Array.from({length: 80}, (_, i) => ({id: 11 + i}));

// Play round 1
players[0].hand = players[0].hand.filter(c => c.id !== 1);
players[1].hand = players[1].hand.filter(c => c.id !== 6);

// Resolve Turn
const nextPlayers = JSON.parse(JSON.stringify(players));
const hands = nextPlayers.map(p => p.hand);
for (let i = 0; i < nextPlayers.length; i++) {
  const nextIndex = (i + 1) % nextPlayers.length;
  nextPlayers[nextIndex].hand = hands[i];
}

nextPlayers.forEach(p => {
  const newCard = drawPile.pop();
  if (newCard) p.hand.push(newCard);
});

console.log("Bob's hand length:", nextPlayers[1].hand.length);
console.log("Bob's hand:", nextPlayers[1].hand);
