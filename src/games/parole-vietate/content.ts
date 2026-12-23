import type { Carta, Mazzo } from '../_shared/parole';

/** Una carta per riga: parola: vietata, vietata, vietata, vietata */
const carte = (s: string): Carta[] =>
  s.trim().split('\n').map((r) => {
    const [w, no] = r.split(':');
    return { w: w.trim(), no: no.split(',').map((x) => x.trim()) };
  });

export const MAZZI: Mazzo[] = [
  { id: 'casa', name: 'Tutti i giorni', icon: '🏠', carte: carte(`
    sveglia: mattina, suonare, orologio, dormire
    ascensore: salire, piano, scale, palazzo
    ombrello: pioggia, bagnare, aprire, sole
    frigorifero: freddo, cucina, cibo, congelatore
    bidet: bagno, lavare, water, Francia
    chiave: porta, aprire, serratura, casa
    specchio: riflesso, guardare, vetro, bagno
    divano: sedersi, salotto, TV, cuscino
    telecomando: TV, canale, pulsante, divano
    condominio: vicini, riunione, palazzo, amministratore
    lavatrice: panni, lavare, detersivo, centrifuga
    trasloco: casa, scatole, cambiare, mobili
    multa: vigile, pagare, parcheggio, auto
    parrucchiere: capelli, tagliare, forbici, piega
    valigia: viaggio, vestiti, aereo, trolley
    raffreddore: naso, starnuto, fazzoletto, malato
    password: segreta, computer, accesso, codice
    semaforo: rosso, verde, strada, auto`) },
  { id: 'cibo', name: 'A tavola', icon: '🍕', carte: carte(`
    pizza: Napoli, forno, mozzarella, pomodoro
    caffè: bere, tazzina, moka, espresso
    tiramisù: mascarpone, savoiardi, dolce, caffè
    carbonara: uova, guanciale, pasta, Roma
    gelato: freddo, cono, gusto, estate
    aglio: vampiro, odore, spicchio, cipolla
    aperitivo: spritz, prima, cena, bere
    sushi: Giappone, pesce, crudo, riso
    panettone: Natale, canditi, uvetta, Milano
    grissino: Torino, pane, sottile, rubatà
    peperoncino: piccante, rosso, Calabria, bruciare
    uovo: gallina, guscio, tuorlo, Pasqua
    gianduiotto: Torino, cioccolato, nocciola, incarto
    lasagne: strati, ragù, besciamella, forno`) },
  { id: 'mondo', name: 'Mondo e personaggi', icon: '🌍', carte: carte(`
    Babbo Natale: regali, renne, barba, rosso
    Mole Antonelliana: Torino, cinema, museo, punta
    Titanic: nave, affondare, iceberg, DiCaprio
    Venezia: gondola, acqua, canali, ponte
    Pinocchio: naso, bugie, legno, Geppetto
    vampiro: sangue, Dracula, denti, notte
    Garibaldi: Mille, camicia, eroe, Italia
    dinosauro: estinto, preistoria, grande, Jurassic Park
    vulcano: lava, eruzione, Etna, montagna
    Cenerentola: scarpetta, mezzanotte, ballo, zucca
    luna di miele: matrimonio, viaggio, sposi, romantico
    Olimpiadi: sport, medaglia, quattro anni, cerchi
    Colosseo: Roma, gladiatori, anfiteatro, antico
    Dante: Commedia, Inferno, Beatrice, poeta
    astronauta: spazio, Luna, tuta, razzo
    zombie: morto, cervello, film, camminare`) },
  { id: 'piccanti', name: 'NSFW', icon: '🔞', adult: true, carte: carte(`
    preservativo: gomma, protezione, sesso, farmacia
    spogliarello: vestiti, togliere, nudo, palo
    Viagra: pillola, blu, duro, uomo
    orgasmo: piacere, sesso, venire, urlare
    Kamasutra: posizioni, India, libro, sesso
    perizoma: mutande, filo, sedere, intimo
    vibratore: pile, giocattolo, piacere, donna
    amante: tradire, marito, moglie, segreto
    ceretta brasiliana: peli, strappo, dolore, intima
    addio al celibato: sposo, amici, spogliarellista, festa
    sveltina: veloce, sesso, tempo, pausa
    succhiotto: collo, livido, baciare, sciarpa
    manette: polizia, legare, letto, polsi
    spiaggia nudista: nudi, mare, costume, sabbia
    amico di letto: sesso, relazione, impegno, benefici
    reggiseno: tette, coppa, gancetto, intimo
    foto osé: nudo, telefono, mandare, chat
    mal di testa: scusa, aspirina, sesso, stasera
    punto G: donna, trovare, piacere, lettera
    camporella: macchina, campagna, coppia, sesso`) },
];
