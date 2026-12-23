export interface Pacco { indizio: string; dentro: string; v: number }

export const PACCHI: Pacco[] = [
  { indizio: 'Pesa pochissimo. Profuma di soldi.', dentro: 'Un biglietto della lotteria vincente', v: 60 },
  { indizio: 'Pesa pochissimo. Profuma di carta.', dentro: 'Una multa per divieto di sosta', v: -30 },
  { indizio: 'Dentro qualcosa fa tic tac.', dentro: 'Un orologio d’oro del bisnonno', v: 50 },
  { indizio: 'Dentro qualcosa ticchetta forte.', dentro: 'Una sveglia che suona alle 4 e non si spegne', v: -25 },
  { indizio: 'Etichetta scritta a mano dalla nonna.', dentro: 'Lasagne per dodici', v: 45 },
  { indizio: 'Etichetta scritta a mano da una zia.', dentro: 'Un maglione con le renne, taglia sbagliata', v: -10 },
  { indizio: 'Si muove da solo. Appena.', dentro: 'Un cucciolo in regalo, già educato', v: 40 },
  { indizio: 'Si muove da solo. Parecchio.', dentro: 'Il gatto del vicino, furioso', v: -35 },
  { indizio: 'È freddo e gocciola.', dentro: 'Due chili di gelato artigianale', v: 30 },
  { indizio: 'È freddo e puzza un po’.', dentro: 'Tartufo bianco d’Alba', v: 70 },
  { indizio: 'Pesa come un mattone.', dentro: 'Un mattone', v: 0 },
  { indizio: 'Pesa come un mattone, ma brilla.', dentro: 'Un lingotto d’oro', v: 80 },
  { indizio: 'C’è scritto “Fragile”.', dentro: 'Cocci. Prima era un vaso Ming.', v: -5 },
  { indizio: 'C’è scritto “Fragile” in cinque lingue.', dentro: 'Un violino antico', v: 55 },
  { indizio: 'Arriva dal comune.', dentro: 'Un rimborso della TARI, incredibile', v: 25 },
  { indizio: 'Arriva dal condominio.', dentro: 'La nomina ad amministratore', v: -45 },
  { indizio: 'Dentro si sente il mare.', dentro: 'Una settimana alle Maldive', v: 65 },
  { indizio: 'Dentro si sente ronzare.', dentro: 'Quaranta zanzare a digiuno', v: -20 },
];
export const ADULTI: Pacco[] = [
  { indizio: 'Vibra. Nessuno dice niente.', dentro: 'Uno spazzolino elettrico. Che cosa pensavi?', v: 15 },
  { indizio: 'Vibra. Tutti si guardano.', dentro: 'Esattamente quello che pensavi, con garanzia di due anni', v: 60 },
  { indizio: 'Pizzo nero e carta velina.', dentro: 'Il centrotavola della nonna', v: -15 },
  { indizio: 'Mittente: il tuo ex.', dentro: 'Tutte le tue lettere d’amore, corrette con la penna rossa', v: -40 },
  { indizio: 'C’è scritto “Solo adulti”.', dentro: 'La dichiarazione dei redditi', v: -30 },
  { indizio: 'Un fiocco rosso e un paio di manette.', dentro: 'Un weekend in un castello con spa', v: 55 },
];
