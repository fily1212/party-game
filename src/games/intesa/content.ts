import type { Mazzo } from '../_shared/parole';

const lista = (s: string) => s.trim().split(/\s*,\s*/);

/** Il primo mazzo è quello già selezionato all'inizio. */
export const MAZZI: Mazzo[] = [
  { id: 'facili', name: 'Facili', icon: '🙂', carte: lista(`
    sole, letto, scarpa, telefono, scuola, bacio, pioggia, chiave, specchio, orologio, finestra, compleanno, bicicletta, cuscino, regalo,
    ombrello, libro, notte, sorriso, valigia, forbici, candela, ponte, palla, fuoco, neve, musica, sedia, soldi, vacanza, sveglia, porta,
    occhiali, capelli, treno, luna, cane, cuore, bandiera, fantasma`) },
  { id: 'cibo', name: 'A tavola', icon: '🍝', carte: lista(`
    lasagne, caffè, tiramisù, arancino, parmigiano, vino, gelato, panettone, uovo, cipolla, nutella, pizza, brodo, grissino, tartufo,
    aperitivo, polenta, cozze, zucchero, peperoncino, frittata, insalata, brindisi, scarpetta, digestivo, carciofo, burro, mozzarella, conto, pesto`) },
  { id: 'luoghi', name: 'Luoghi', icon: '🗺️', carte: lista(`
    aeroporto, spiaggia, cimitero, stadio, farmacia, Venezia, montagna, autogrill, museo, ascensore, bagno, discoteca, deserto, castello, ospedale,
    cantina, zoo, tribunale, cinema, palestra, Parigi, isola, mercato, prigione, biblioteca, circo, stazione, piscina, balcone, Vaticano`) },
  { id: 'animali', name: 'Animali', icon: '🦒', carte: lista(`
    zanzara, elefante, gallina, squalo, pinguino, pipistrello, asino, farfalla, lumaca, coccodrillo, scimmia, riccio, cigno, topo, balena,
    ragno, pavone, cammello, lupo, pappagallo, formica, tartaruga, maiale, leone, medusa, canguro, civetta, bradipo, rana, unicorno`) },
  { id: 'gente', name: 'Persone', icon: '🧑‍🚀', carte: lista(`
    nonna, dentista, pirata, suocera, astronauta, arbitro, cameriere, sposa, ladro, mago, vampiro, idraulico, prete, neonato, Babbo Natale,
    Cleopatra, Dante, Einstein, Napoleone, Pinocchio, vigile, turista, gemelli, vicino, chef, clown, spia, regina, parrucchiere, bagnino`) },
  { id: 'natale', name: 'Natale', icon: '🎄', carte: lista(`
    renna, presepe, tombola, camino, pandoro, slitta, calza, stella cometa, tacchino, vischio, elfo, spumante, lenticchie, albero, pacchetto,
    capitone, letterina, torrone, zampogna, Befana, cenone, scontrino di cortesia, canditi, maglione, palline, parenti, mandarino, bue, fuochi d’artificio, Re Magi`) },
  { id: 'tech', name: 'Tecnologia', icon: '💻', carte: lista(`
    password, stampante, virus, nuvola, tastiera, aggiornamento, batteria, selfie, robot, mouse, cookie, schermo, wifi, backup, rete,
    videochiamata, spam, algoritmo, drone, intelligenza artificiale, cestino, emoji, bug, cuffie, satellite, antenna, telecomando, browser, chiocciola, silenzioso`) },
  { id: 'astratte', name: 'Difficili', icon: '🧠', carte: lista(`
    gelosia, coincidenza, destino, nostalgia, silenzio, equilibrio, vergogna, abitudine, pazienza, segreto, fortuna, libertà, malinteso, ritardo, noia,
    ispirazione, vendetta, promessa, infinito, imbarazzo, eredità, illusione, coraggio, tentazione, rimpianto, compromesso, ironia, curiosità, orgoglio, alibi`) },
  { id: 'piccanti', name: 'Piccanti', icon: '🌶️', adult: true, carte: lista(`
    perizoma, succhiotto, amante, manette, massaggio, reggiseno, preliminari, spogliarello, sbornia, tradimento, giarrettiera, motel, strip poker, sexy shop, camporella,
    vasca idromassaggio, baby doll, ex, bacio alla francese, mal di testa, doccia in due, divorzio, sedere, lingerie, Casanova, Tinder, spiaggia nudista, addio al celibato, letto matrimoniale, cotta`) },
  { id: 'nsfw', name: 'NSFW', icon: '🔞', adult: true, carte: lista(`
    preservativo, orgasmo, vibratore, Kamasutra, Viagra, sesso in macchina, threesome, tette, erezione, chiappe, sessantanove, sveltina, porno, frustino, nudo integrale,
    lubrificante, scambio di coppia, foto osé, sculacciata, pillola, masturbazione, fetish, depilazione intima, punto G, telefono erotico, doppio senso, pecorina, eiaculazione precoce, amico di letto, ceretta brasiliana`) },
];
