/** Frasi vere con un buco (___), la risposta e tre bugie di riserva. */
export interface Fatto { q: string; a: string; finte: [string, string, string] }

export const FATTI: Fatto[] = [
  { q: 'L’animale nazionale della Scozia è ___.', a: 'l’unicorno', finte: ['la pecora', 'il salmone', 'il mostro di Loch Ness'] },
  { q: 'Nel 1932 l’esercito australiano combatté, e in pratica perse, una “guerra” contro ___.', a: 'gli emù', finte: ['i conigli', 'i canguri', 'le meduse'] },
  { q: 'La cacca del vombato ha la forma di ___.', a: 'un cubo', finte: ['una spirale', 'una stella', 'una ciambella'] },
  { q: 'In Svizzera è vietato tenere da solo, senza compagnia, ___.', a: 'un porcellino d’India', finte: ['un pesce gatto', 'un suocero', 'uno gnomo da giardino'] },
  { q: 'Il primo oggetto venduto su eBay fu ___ rotto.', a: 'un puntatore laser', finte: ['un tostapane', 'un ombrello', 'un fax'] },
  { q: 'Quando nacque, nel 1889, la Nintendo produceva ___.', a: 'carte da gioco', finte: ['ventagli', 'risciò', 'bacchette per il riso'] },
  { q: 'Nel 1518, a Strasburgo, centinaia di persone non riuscivano a smettere di ___.', a: 'ballare', finte: ['ridere', 'starnutire', 'miagolare'] },
  { q: 'Parte delle ceneri dell’inventore del tubo delle Pringles riposa in ___.', a: 'un tubo di Pringles', finte: ['una friggitrice', 'un campo di patate', 'una racchetta da tennis'] },
  { q: 'Negli Stati Uniti, negli anni Trenta dell’Ottocento, il ketchup era venduto come ___.', a: 'medicina', finte: ['vernice', 'rossetto', 'lucido da scarpe'] },
  { q: 'Le lontre marine a volte dormono tenendosi per ___.', a: 'la zampa', finte: ['la coda', 'i baffi', 'le orecchie'] },
  { q: 'Ogni anno, a Cooper’s Hill in Inghilterra, ci si butta giù da una collina per rincorrere ___.', a: 'una forma di formaggio', finte: ['un maiale unto', 'un sindaco', 'una botte di birra'] },
  { q: 'In Finlandia si disputa il campionato mondiale di trasporto della ___.', a: 'moglie', finte: ['suocera', 'renna', 'sauna'] },
  { q: 'Nils Olav, generale onorario della Guardia reale norvegese, è ___.', a: 'un pinguino', finte: ['un merluzzo', 'un troll di pietra', 'un cane da slitta'] },
  { q: 'Per circa vent’anni il sindaco onorario di Talkeetna, in Alaska, fu ___.', a: 'un gatto', finte: ['un alce', 'un pupazzo di neve', 'un barbiere cieco'] },
  { q: 'In Giappone, a Natale, è tradizione mangiare ___.', a: 'pollo fritto', finte: ['polpo al cioccolato', 'panettone di riso', 'zuppa di alghe'] },
  { q: 'Nel presepe catalano non manca mai un personaggio che sta ___.', a: 'facendo la cacca', finte: ['rubando una gallina', 'russando', 'litigando con un re magio'] },
  { q: 'Nel 1919 una zona di Boston fu travolta da un’onda di ___.', a: 'melassa', finte: ['senape', 'schiuma da barba', 'zuppa di vongole'] },
  { q: 'Nel 1814 a Londra una strada fu allagata da centinaia di migliaia di litri di ___.', a: 'birra', finte: ['tè', 'inchiostro', 'aceto'] },
  { q: 'A Cambridge Lord Byron non poteva tenere un cane, così si portò ___.', a: 'un orso', finte: ['un lupo', 'uno scheletro', 'un maggiordomo travestito'] },
  { q: 'L’astronomo Tycho Brahe perse in duello un pezzo di ___.', a: 'naso', finte: ['orecchio', 'telescopio', 'baffo'] },
  { q: 'Gli antichi Romani lavavano i vestiti usando anche ___.', a: 'urina', finte: ['vino', 'latte d’asina', 'garum di pesce'] },
  { q: 'Secondo Svetonio, Caligola voleva nominare console ___.', a: 'il suo cavallo', finte: ['il suo barbiere', 'una statua', 'il suo pappagallo'] },
  { q: 'A Boryeong, in Corea del Sud, ogni estate si tiene un festival dedicato ___.', a: 'al fango', finte: ['ai calzini', 'al silenzio', 'alle zanzare'] },
  { q: 'Quando morì, nella stanza del compositore Erik Satie trovarono decine di ___.', a: 'ombrelli', finte: ['pianoforti giocattolo', 'uova sode', 'parrucche'] },
];

export const ADULTI: Fatto[] = [
  { q: 'A Kawasaki, in Giappone, ogni primavera si porta in processione un enorme ___.', a: 'pene', finte: ['reggiseno', 'materasso', 'sedere di legno'] },
  { q: 'Durante il corteggiamento molte chiocciole si trafiggono con ___.', a: 'dardi d’amore', finte: ['spine di rosa', 'la lingua', 'pezzi di guscio'] },
  { q: 'Dopo l’accoppiamento il maschio dell’ape perde ___.', a: 'il pene', finte: ['la memoria', 'le ali', 'le strisce'] },
  { q: 'I pinguini di Adelia corteggiano la femmina offrendole ___.', a: 'un sasso', finte: ['un pesce già masticato', 'una danza del ventre', 'una piuma del rivale'] },
  { q: 'Il porcospino maschio, prima di accoppiarsi, corteggia la femmina ___.', a: 'facendole la pipì addosso', finte: ['pettinandole gli aculei', 'fingendosi morto', 'portandola su un ramo alto'] },
  { q: 'Il pene del cirripede, in proporzione al corpo, può essere lungo ___.', a: 'otto volte l’animale', finte: ['quanto un capello', 'la metà dell’animale', 'cento volte l’animale'] },
  { q: 'Il principio attivo del Viagra, sciolto in acqua, aiuta anche ___.', a: 'i fiori recisi a stare dritti', finte: ['i pesci a dormire', 'il pane a lievitare', 'la neve a sciogliersi'] },
  { q: 'Gli ippopotami maschi conquistano le femmine ___.', a: 'spargendo cacca con la coda', finte: ['cantando sott’acqua', 'regalando ninfee', 'facendo gare di sbadigli'] },
];
