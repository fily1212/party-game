export interface MazzoOV { id: string; name: string; icon: string; adult?: boolean; obbligo: string[]; verita: string[] }

export const MAZZI: MazzoOV[] = [
  {
    id: 'soft', name: 'Per tutti', icon: '😇',
    obbligo: [
      'Parla in rima fino al tuo prossimo turno.', 'Imita una persona presente finché qualcuno non indovina chi è.', 'Fai la telecronaca di quello che succede in stanza per trenta secondi.',
      'Canta il ritornello che vuoi come se fosse opera lirica.', 'Vendi alla stanza l’oggetto più vicino a te, come in una televendita.', 'Fai dieci squat dicendo un complimento diverso a ognuno.',
      'Balla senza musica per venti secondi, con convinzione.', 'Fai un brindisi solenne in onore del frigorifero.', 'Parla con accento francese fino al tuo prossimo turno.',
      'Racconta una barzelletta. Se nessuno ride, raccontane un’altra.', 'Fai la foto più brutta che riesci e mostrala a tutti.', 'Cammina per la stanza come se il pavimento scottasse.',
      'Recita il menù di stasera come se fosse una tragedia.', 'Fai un selfie con un oggetto che non c’entra niente e spiegalo come un’opera d’arte.',
    ],
    verita: [
      'Qual è la bugia più stupida che hai detto di recente?', 'Che cosa cerchi sul telefono quando nessuno guarda?', 'Qual è il regalo che hai finto di apprezzare?',
      'Chi, in questa stanza, resisterebbe meno su un’isola deserta?', 'Qual è la tua peggiore figuraccia al lavoro o a scuola?', 'Quale canzone ti vergogni di sapere a memoria?',
      'Che cosa hai rotto senza mai confessarlo?', 'Qual è l’abitudine più strana che hai quando sei da solo?', 'Hai mai riciclato un regalo? Quale?',
      'Qual è il soprannome peggiore che ti hanno dato?', 'Quale piatto di famiglia non sopporti, in segreto?', 'Per che cosa hai pianto l’ultima volta davanti a un film?',
      'Qual è l’acquisto più inutile che hai fatto?', 'Quale messaggio non hai mai avuto il coraggio di mandare?',
    ],
  },
  {
    id: 'imbarazzo', name: 'Imbarazzanti', icon: '😳',
    obbligo: [
      'Leggi ad alta voce l’ultimo messaggio che hai mandato, se te la senti.', 'Mostra la quinta foto della tua galleria e racconta la storia.', 'Fai una dichiarazione d’amore a una sedia.',
      'Mostra il tuo passo da discoteca di quando avevi quindici anni.', 'Lascia che il gruppo ti scelga una pettinatura e tienila per tre turni.', 'Fai la sfilata di moda con quello che indossi, commentandola.',
      'Racconta la tua giornata come se fosse il trailer di un film.', 'Fai la voce che usi con gli animali, ma rivolta a chi hai di fronte.', 'Scrivi “ti devo confessare una cosa” a un amico e poi mandagli una ricetta.',
      'Imita il tuo capo o un tuo insegnante.',
    ],
    verita: [
      'Qual è la cosa più infantile che fai ancora?', 'Chi è stata la tua cotta più assurda?', 'Qual è la scusa peggiore che hai usato per non uscire?', 'Quando hai fatto finta di conoscere qualcuno?',
      'Che cosa hai cercato online l’ultima volta che ti sei preoccupato?', 'Qual è stato il tuo appuntamento peggiore?', 'Qual è il profilo che guardi più spesso senza mettere like?', 'Di che cosa ti vanti troppo?',
      'Qual è la cosa più costosa che hai perso?', 'Qual è stata l’ultima volta che hai parlato male di qualcuno e ti ha sentito?',
    ],
  },
  {
    id: 'piccanti', name: 'Piccanti', icon: '🔞', adult: true,
    obbligo: [
      'Leggi la lista della spesa con la voce più sexy che hai.', 'Fai uno spogliarello togliendoti soltanto un calzino. Lentissimamente.', 'Simula il finto orgasmo più teatrale della storia.',
      'Mangia qualcosa nel modo più sensuale possibile.', 'Fai una lap dance a una sedia vuota.', 'Mostra la tua faccia “da camera da letto” e tienila per dieci secondi.',
      'Descrivi la persona alla tua destra come un annuncio erotico di pessimo gusto.', 'Inventa una posizione del Kamasutra, dalle un nome e spiegala con due cuscini.', 'Fai la tua migliore frase da rimorchio al lampadario.',
      'Imita il rumore del letto dei tuoi vicini.', 'Improvvisa la telefonata erotica più imbranata del mondo, senza chiamare nessuno.', 'Sussurra il regolamento di condominio come se fosse proibito.',
    ],
    verita: [
      'Qual è il posto più strano in cui l’hai fatto?', 'Qual è la cosa più ridicola che ti è capitata a letto?', 'Che cosa ti accende e ti vergogni un po’ ad ammettere?', 'Hai mai pensato a qualcun altro sul più bello?',
      'Qual è la tua peggiore frase detta a letto?', 'Qual è il messaggio più piccante che hai mandato, e a chi è arrivato?', 'Meglio la luce accesa o spenta? Motiva.', 'Hai mai finto? Com’è andata la recita?',
      'Qual è il complimento più assurdo che hai ricevuto da nudo?', 'Qual è stata la conquista di cui non parli mai?', 'Che cosa proveresti, ma solo una volta?', 'Che cosa ti fa passare la voglia all’istante?',
    ],
  },
];
