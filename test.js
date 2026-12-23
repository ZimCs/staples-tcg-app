// node test.js
const assert = require('node:assert/strict');
const { categorizar, clasificar, leerLista, sumar, faltantes, leerRespaldo, esPosterior, esEnergiaBasica } = require('./clasificar.js');

const { TEXTOS } = require('./idiomas.js');

const forma = o => Object.entries(o).map(([k, v]) => `${k}:${typeof v === 'object' ? forma(v) : typeof v}`).sort().join();
assert.equal(forma(TEXTOS.en), forma(TEXTOS.es), 'los dos idiomas tienen los mismos textos');

const entrenadores = [
  ['disrupcion', "Switch in 1 of your opponent's Benched Pokémon to the Active Spot. If you do, switch your Active Pokémon with 1 of your Benched Pokémon."],
  ['disrupcion', 'Each player shuffles their hand into their deck and draws 4 cards.'],
  ['cambio', 'The Retreat Cost of the Pokémon this card is attached to is ColorlessColorless less.'],
  ['robo', 'Shuffle your hand into your deck. Then, draw 6 cards. If you have exactly 6 Prize cards remaining, draw 8 cards instead.'],
  ['robo', 'Look at the top 7 cards of your deck. You may reveal a Supporter card you find there and put it into your hand. Shuffle the other cards back into your deck.'],
  ['robo', 'Search your deck for up to 5 Pokémon Tool cards, reveal them, and put them into your hand. Then, shuffle your deck.'],
  ['pokemon', "Search your deck for a Pokémon that doesn't have a Rule Box, reveal it, and put it into your hand. Then, shuffle your deck. (Pokémon ex, Pokémon V, etc. have Rule Boxes.)"],
  ['pokemon', 'Choose 1 of your Basic Pokémon in play. If you have a Stage 2 card in your hand that evolves from that Pokémon, put that card onto the Basic Pokémon to evolve it.'],
  ['energia', 'Search your deck for up to 2 Basic Energy cards of different types, reveal them, and put 1 of them into your hand. Attach the other to 1 of your Pokémon. Then, shuffle your deck.'],
  ['recuperar', 'Put a Pokémon or a Basic Energy card from your discard pile into your hand.'],
  ['otros', 'The Pokémon this card is attached to gets +100 HP.'],
  ['otros', 'Texto desconocido.'],
];
for (const [esperada, texto] of entrenadores)
  assert.equal(categorizar({ supertype: 'Trainer', rules: [texto, 'You may play any number of Item cards during your turn.'] }, [], new Map()), esperada, texto);
assert.deepEqual(clasificar(['Heal 30 damage from your Active Pokémon. For each card, heal 30 more damage.']), ['proteger']);

const p = (name, damage, extra) => ({ supertype: 'Pokémon', name, attacks: [{ damage, text: '' }], ...extra });
const mazo = [p('Dreepy', '10'), p('Dragapult ex', '200', { evolvesFrom: 'Drakloak' }),
  p('Meowth ex', '60', { abilities: [{ text: 'Search your deck for a Supporter card, reveal it, and put it into your hand.' }] })];
const padre = new Map([['Drakloak', 'Dreepy']]);
assert.deepEqual(mazo.map(c => categorizar(c, mazo, padre)), ['atacante', 'atacante', 'apoyo'], 'Dreepy sigue a Dragapult aunque falte Drakloak');

const conTexto = text => categorizar({ supertype: 'Pokémon', name: 'A', attacks: [{ damage: '', text }] }, [], new Map());
assert.equal(conTexto("This attack does 220 damage to 1 of your opponent's Pokémon."), 'atacante');
assert.equal(conTexto('This Pokémon also does 100 damage to itself.'), 'apoyo');

const { cartas, ignoradas } = leerLista(`Pokémon: 4
Entrenador: 8
Energía: 11
4 Pokégear 3.0 SVI 186
2 Night Stretcher ASC 196 PH
1 Boss's Orders MEG 114
1 Boss's Orders MEG 114
Total Cards: 60
11 Basic Fighting Energy
3 Radiant Greninja ASR 046
basura
0 Ultra Ball MEG 131`);
assert.deepEqual(cartas.map(c => [c.cantidad, c.nombre, c.set, c.numero]), [[4, 'Pokégear 3.0', 'SVI', '186'], [2, 'Night Stretcher', 'ASC', '196'],
  [2, "Boss's Orders", 'MEG', '114'], [11, 'Basic Fighting Energy', '', ''], [3, 'Radiant Greninja', 'ASR', '46']]);
assert.deepEqual(ignoradas, ['basura', '0 Ultra Ball MEG 131'], 'una cantidad 0 guardada impediría abrir la colección');
assert.ok(esEnergiaBasica('Basic {P} Energy') && !esEnergiaBasica('Mist Energy'));

const coleccion = [{ cantidad: 3, nombre: 'Ultra Ball', set: 'MEG', numero: '131' }];
const nuevas = sumar(coleccion, leerLista('2 Ultra Ball MEG 131\n1 Ultra Ball SVI 196\n1 Ultra Ball SVI 0196').cartas);
assert.equal(coleccion[0].cantidad, 5);
assert.deepEqual(nuevas, [{ cantidad: 2, nombre: 'Ultra Ball', set: 'SVI', numero: '196' }]);
assert.deepEqual(leerRespaldo(JSON.stringify({ coleccion, manual: { a: 'robo', b: 'nada' } })), { listas: [{ nombre: '', coleccion, manual: { a: 'robo' } }], actual: 0 }, 'lee el formato de una sola lista');
const varias = { listas: [{ nombre: 'A', coleccion, manual: {} }, { nombre: 'B', coleccion: [], manual: { a: 'robo' } }], actual: 1 };
assert.deepEqual(leerRespaldo(JSON.stringify(varias)), varias);
assert.equal(leerRespaldo(JSON.stringify({ ...varias, actual: 7 })).actual, 0);
const uso = { listas: 100, cartas: { 'ultra ball': { listas: 90 }, 'pokegear 3.0': { nombre: 'Pokégear 3.0', listas: 20 }, judge: { nombre: 'Judge', listas: 60 }, 'fire energy': { listas: 50 }, potion: { listas: 19 } } };
assert.deepEqual(faltantes(coleccion, uso).map(c => c.nombre), ['Judge', 'Pokégear 3.0']);
for (const malo of ['{}', 'x', '{"listas":[]}', '{"listas":{}}', '{"listas":[{"coleccion":[]},null]}', '{"coleccion":[{"cantidad":-1,"nombre":"A","set":"","numero":""}]}']) assert.throws(() => leerRespaldo(malo));
assert.deepEqual([['v1.10.0', '1.9.0'], ['v1.5.0', '1.5.0'], ['v1.4.0', '1.5.0']].map(v => esPosterior(...v)), [true, false, false]);
console.log('ok');
