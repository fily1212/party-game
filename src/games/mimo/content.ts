import type { Mazzo } from '../_shared/parole';

const lista = (s: string) => s.trim().split(/\s*;\s*/);

export const MAZZI: Mazzo[] = [
  { id: 'azioni', name: 'Azioni', icon: '🏃', carte: lista(`
    lavarsi i denti; cambiare una gomma; montare una tenda; pescare; stirare; fare la pizza; ballare il tango; suonare la batteria; parcheggiare in uno spazio stretto;
    camminare sul ghiaccio; cercare gli occhiali che hai in testa; aprire una bottiglia di spumante; fare la valigia; scivolare su una buccia; prendere una multa;
    mettere le lenti a contatto; fare yoga; scalare una montagna; cambiare un pannolino; mangiare gli spaghetti; nascondere un regalo; svegliarsi in ritardo; portare un cane enorme; perdere il treno`) },
  { id: 'animali', name: 'Animali', icon: '🐒', carte: lista(`
    gorilla; pinguino; gallina; serpente; canguro; granchio; giraffa; zanzara; toro; fenicottero; bradipo; gatto offeso; cavallo; polpo; pavone; lumaca; scoiattolo; leone; medusa; picchio`) },
  { id: 'mestieri', name: 'Mestieri', icon: '👷', carte: lista(`
    dentista; vigile urbano; direttore d’orchestra; parrucchiere; portiere di calcio; pizzaiolo; chirurgo; modella; astronauta; idraulico; bagnino; arbitro; pittore; domatore; fotografo; maestro di sci; muratore; DJ; prestigiatore; cameriere`) },
  { id: 'film', name: 'Film e storie', icon: '🎬', carte: lista(`
    Titanic; Lo squalo; King Kong; Il gladiatore; Pinocchio; Cenerentola; Dracula; Matrix; Harry Potter; Jurassic Park; Biancaneve; Rocky; Il postino; La bella addormentata; Robin Hood; Mission: Impossible; L’esorcista; Mary Poppins; Ghost; Frankenstein`) },
  { id: 'piccanti', name: 'Piccanti', icon: '🌶️', adult: true, carte: lista(`
    slacciare un reggiseno con una mano; spogliarello finito male; uscire di nascosto dopo una notte insieme; ceretta brasiliana; massaggio romantico; amante nell’armadio; letto che si rompe; primo bacio con l’apparecchio;
    infilarsi un perizoma troppo piccolo; sbornia del giorno dopo; doccia in due troppo stretta; fingere di dormire per evitare il sesso; mandare la foto sbagliata alla mamma; comprare preservativi con la nonna in coda;
    bagno nudi con furto dei vestiti; Kamasutra per principianti; spiaggia nudista, primo giorno; lap dance; manette senza chiave; il Viagra ha funzionato troppo`) },
];
