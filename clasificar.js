// Los 9 separadores de la Deck Crafter's Collection (Meowth ex, 2026).
const CATEGORIAS = [
  { id: 'atacante', color: '#c8202f', nombre: 'Pokémon atacantes', original: 'Attacking Pokémon', ayuda: 'Noquean a los Pokémon rivales para ganar', help: 'Knock out the opponent’s Pokémon to win' },
  { id: 'apoyo', color: '#bd5215', nombre: 'Pokémon de apoyo', original: 'Assist Pokémon', ayuda: 'Ayudan desde la Banca a que el mazo funcione', help: 'Help the deck run from the Bench' },
  { id: 'robo', color: '#8f6a00', nombre: 'Robo de cartas', original: 'Card Draw', ayuda: 'Llenan la mano: roban o buscan Entrenadores', help: 'Fill your hand: draw or search for Trainers' },
  { id: 'pokemon', color: '#47800f', nombre: 'Buscar y preparar Pokémon', original: 'Pokémon Search & Setup', ayuda: 'Encuentran y evolucionan a tus Pokémon', help: 'Find and evolve your Pokémon' },
  { id: 'energia', color: '#0b7a62', nombre: 'Buscar y unir Energía', original: 'Energy Search & Attach', ayuda: 'Dan a tus Pokémon la Energía para atacar', help: 'Give your Pokémon the Energy to attack' },
  { id: 'disrupcion', color: '#2b78b8', nombre: 'Disrupción y presión', original: 'Disruption & Pressure', ayuda: 'Controlan la partida: arrastran o estorban al rival', help: 'Control the game: drag up or hinder the opponent' },
  { id: 'cambio', color: '#5a3696', nombre: 'Cambio y retirada', original: 'Switch & Retreat', ayuda: 'Mueven a tus Pokémon dentro y fuera del Activo', help: 'Move your Pokémon in and out of the Active Spot' },
  { id: 'recuperar', color: '#ad2f8c', nombre: 'Recuperación', original: 'Recovery', ayuda: 'Recuperan cartas usadas o descartadas', help: 'Get back used or discarded cards' },
  { id: 'otros', color: '#6d7278', nombre: 'Otras', original: 'Other', ayuda: 'Estrategia propia del mazo: daño, curación, protección…', help: 'Deck-specific strategy: damage, healing, protection…' },
];

// Función: [separador, nombre, nombre en inglés]. Manda la primera que cumpla la carta.
const FUNCIONES = {
  arrastrar: ['disrupcion', 'Arrastra al rival', 'Gusts the opponent'],
  cambio: ['cambio', 'Cambia tu Activo', 'Switches your Active'],
  evolucion: ['pokemon', 'Evolución', 'Evolution'],
  disrupcion: ['disrupcion', 'Estorba al rival', 'Hinders the opponent'],
  recuperar: ['recuperar', 'Recupera del descarte', 'Recovers from discard'],
  pokemon: ['pokemon', 'Busca Pokémon', 'Finds Pokémon'],
  entrenador: ['robo', 'Busca Entrenadores u otras', 'Finds Trainers or others'],
  energia: ['energia', 'Energía', 'Energy'],
  robar: ['robo', 'Roba', 'Draws'],
  dano: ['otros', 'Daño', 'Damage'],
  proteger: ['otros', 'Cura o protege', 'Heals or protects'],
};

const REGLAS = {
  arrastrar: /switch (in )?1 of your opponent's benched|^your opponent switches their active|[.] your opponent switches their active|switch out your opponent's active/,
  cambio: /switch your active|may switch their active|retreat cost[^.]* less|no retreat cost|put 1 of your pokémon[^.]* into your hand/,
  evolucion: /to evolve it|counts as evolving|stage 2 card in your hand|can evolve into|devolve 1/,
  disrupcion: new RegExp([
    'your opponent (discards|shuffles their hand|counts the cards)', 'reveals their hand, and you (discard|choose)',
    'each player (discards|shuffles their hand)', "discard [^.]*from (1|all) of your opponent's", "(discard|put) an?( special)? energy[^.]*attached to 1 of your opponent's",
    'choose a random card from your opponent', 'tools? (cards )?attached to (pokémon|any)', 'have no (abilities|effect)', '(cost|is) \\S+ more',
    "their [^.]*can't retreat", 'move an energy from the attacking', "(opponent's|both|new|attacking) [^.]*(now|is) (asleep|confused|burned|paralyzed|poisoned)",
  ].join('|')),
  recuperar: /from your discard pile into your (hand|deck)|from their discard pile into their hand|in your discard pile[^.]* switch it/,
  energia: /attach [^.]*energy|attach (it|the other|them) to|move [^.]*energy/,
  robar: /(^|[.,:;] |you (may )?|then |and |to |they may )draw|put (up to )?[2-9] of them into your hand|look at the top \d+ cards of your deck and put 1 of them into your hand/,
  dano: /(?<!heal )\b\d+ more damage|damage counters on|cost \S+( energy)? less|costs? 1 energy less|\d+ more prize|gets? -\d+ hp|use the attack on this card|ignore all results/,
  proteger: /\bheal|\d+ less damage|\+\d+ hp|prevent all|takes? \d+ fewer prize|not knocked out|recovers from/,
};

const REGLAMENTO = /^(you may attach any number of pokémon tools|you may play (any number|only 1)|you can('t| have)|attach a pokémon tool to|this stadium|this card stays|ace spec)/i;

function limpiar(texto) {
  return texto.replace(/\([^)]*\)/g, ' ').replace(/’/g, "'").replace(/([.:])(?=[A-Z•])/g, '$1 ')
    .replace(/•/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim().toLowerCase();
}

// Tipos de carta que busca un texto.
function loQueBusca(t) {
  const tipos = new Set();
  const re = /(?:search (?:your|their) deck for|you may reveal|reveal any number of|choose(?= 1 pokémon you find)|look at the top \d+ cards of your deck and (?:put|attach)) ([^.]*)/g;
  for (const [, frase] of t.matchAll(re)) {
    const objeto = frase.split(/, (?:reveal|show|shuffle)| and (?:put|attach|discard)|you find there| onto | and switch|, and put/)[0].replace(/pokémon tool/g, 'tool');
    if (/supporter|item|stadium|\btool|trainer/.test(objeto)) tipos.add('entrenador');
    if (/pokémon/.test(objeto.replace(/(^| )of your( \w+)* pokémon/g, ''))) tipos.add('pokemon');
    if (/energy/.test(objeto)) tipos.add('energia');
    if (/^(up to )?\d+ cards?$/.test(objeto.trim())) tipos.add('entrenador');
  }
  return tipos;
}

// Funciones de una carta, la principal primero.
function clasificar(textos) {
  const t = limpiar(textos.filter(x => !REGLAMENTO.test(x)).join(' '));
  const busca = loQueBusca(t);
  return Object.keys(FUNCIONES).filter(id => busca.has(id) || REGLAS[id]?.test(t));
}

const normalizar = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toLowerCase()
  .replace(/^basic /, '').replace(/\{(\w)\}/g, (_, l) => ({ g: 'grass', r: 'fire', w: 'water', l: 'lightning', p: 'psychic', f: 'fighting', d: 'darkness', m: 'metal' })[l] ?? l).trim();
const esEnergiaBasica = n => /^(grass|fire|water|lightning|psychic|fighting|darkness|metal) energy$/.test(normalizar(n));

function ataca(carta) {
  const ataques = carta.attacks ?? [];
  if (ataques.some(a => /[×x+]/.test(a.damage ?? '') || /for each/i.test(a.text ?? ''))) return true;
  // Algunos ataques solo dicen el daño en el texto.
  const maximo = Math.max(0, ...ataques.map(a => parseInt(a.damage) || +(a.text ?? '').match(/does (\d+) damage to (?!itself)/)?.[1] || 0));
  const habilidades = (carta.abilities ?? []).map(a => a.text ?? '');
  // Umbrales ajustados a mano con listas de torneo.
  return maximo > (clasificar(habilidades).length ? 150 : habilidades.length ? 90 : 30);
}

// Separador de una carta; las preevoluciones van con su evolución final. padre: nombre -> evolvesFrom.
function categorizar(carta, mazo, padre) {
  if (carta.supertype === 'Energy') return 'energia';
  if (carta.supertype === 'Pokémon') {
    const desciende = c => { for (let n = c.evolvesFrom, i = 0; n && i < 4; n = padre.get(n), i++) if (n === carta.name) return true; return false; };
    const evoluciones = mazo.filter(c => c.supertype === 'Pokémon' && desciende(c));
    const finales = evoluciones.filter(c => !mazo.some(d => d.evolvesFrom === c.name));
    return (finales.length ? finales : [carta]).some(ataca) ? 'atacante' : 'apoyo';
  }
  const [principal] = clasificar(carta.rules ?? []);
  return principal ? FUNCIONES[principal][0] : 'otros';
}

// Formatos de Limitless y TCG Live.
function leerLista(texto) {
  const cartas = new Map(), ignoradas = [];
  for (const linea of texto.split('\n').map(l => l.trim().replace(/^\* /, '')).filter(Boolean)) {
    if (/^(pok[eé]mon|trainers?|energy|total cards|entrenador(?:es)?|energ[ií]as?)\b[^:]*:?\s*\d*$/i.test(linea)) continue;
    const m = linea.match(/^0*([1-9]\d{0,3})x?\s+(.+?)(?:\s+([A-Z][A-Z0-9-]{1,6}|\d+[A-Z]+)\s+([A-Z]*\d+[a-z]?))?(?:\s+PH)?$/);
    if (!m) { ignoradas.push(linea); continue; }
    const [, n, nombre, set = '', numero = ''] = m;
    const clave = `${normalizar(nombre)}|${set}|${numero}`;
    const previa = cartas.get(clave);
    if (previa) previa.cantidad += +n;
    else cartas.set(clave, { cantidad: +n, nombre, set, numero: numero.replace(/^0+(?=\d)/, '') });
  }
  return { cartas: [...cartas.values()], ignoradas };
}

const claveCarta = c => `${normalizar(c.nombre)}|${c.set}|${c.numero}`;

// Suma las cartas que ya están y devuelve las nuevas.
function sumar(coleccion, cartas) {
  const porClave = new Map(coleccion.map(c => [claveCarta(c), c])), nuevas = [];
  for (const c of cartas) {
    const previa = porClave.get(claveCarta(c));
    if (previa) previa.cantidad += c.cantidad;
    else { porClave.set(claveCarta(c), c); nuevas.push(c); }
  }
  return nuevas;
}

// % mínimo de mazos de torneo para contar como staple.
const STAPLE = 20;

function faltantes(coleccion, uso) {
  const tengo = new Set(coleccion.map(c => normalizar(c.nombre)));
  return Object.entries(uso.cartas)
    .filter(([n, u]) => 100 * u.listas / uso.listas >= STAPLE && !tengo.has(n) && !esEnergiaBasica(n))
    .sort(([, a], [, b]) => b.listas - a.listas)
    .map(([n, u]) => ({ nombre: n, ...u }));
}

// Acepta también el formato de una sola lista, { coleccion, manual }.
function leerRespaldo(texto) {
  const datos = JSON.parse(texto), listas = datos.listas ?? [datos];
  const valida = c => Number.isInteger(c?.cantidad) && c.cantidad > 0 && [c.nombre, c.set, c.numero].every(x => typeof x === 'string') && c.nombre;
  if (!Array.isArray(listas) || !listas.length || !listas.every(l => Array.isArray(l?.coleccion) && l.coleccion.every(valida))) throw new Error('respaldoInvalido');
  const ids = CATEGORIAS.map(c => c.id);
  return {
    listas: listas.map(({ nombre, coleccion, manual }) => ({
      nombre: typeof nombre === 'string' ? nombre : '', coleccion,
      manual: Object.fromEntries(Object.entries(manual ?? {}).filter(([, v]) => ids.includes(v))),
    })),
    actual: Math.max(0, listas.findIndex((_, i) => i === datos.actual)),
  };
}

// ¿La etiqueta publicada (v1.10.0) es posterior a la versión instalada (1.9.0)?
const esPosterior = (etiqueta, version) => etiqueta.replace(/^v/, '').localeCompare(version, 'en', { numeric: true }) > 0;

if (typeof module !== 'undefined') module.exports = { CATEGORIAS, FUNCIONES, clasificar, categorizar, leerLista, sumar, faltantes, leerRespaldo, esPosterior, normalizar, esEnergiaBasica };
