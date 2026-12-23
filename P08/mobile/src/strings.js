// P08 mobile — stringhe UI externalizzate (IT first, i18n-ready; carry-forward P06/A3: mai hard-coded nei componenti).
export const it = {
  appTitle: 'animeoo',
  brand: { name: 'animeoo', tagline: 'Il tuo mondo anime' },
  tabs: { home: 'Home', explore: 'Cerca', library: 'Libreria', community: 'Community', profile: 'Profilo' },
  profile: {
    title: 'Profilo', guestTitle: 'Accedi al tuo profilo',
    guestBody: 'Registrati o accedi per gestire la tua libreria, votare e partecipare alle discussioni.',
    logout: 'Esci', signedInAs: 'Connesso come',
    stats: 'Statistiche', preferences: 'Preferenze', quickActions: 'Azioni rapide',
    editPreferences: 'Modifica preferenze', savePreferences: 'Salva preferenze', cancelEdit: 'Annulla',
    noPreferences: 'Nessuna preferenza: scegline fino a 5.',
  },
  auth: {
    email: 'Email', password: 'Password', displayName: 'Nome (opzionale)',
    signIn: 'Accedi', register: 'Registrati', toRegister: 'Nuovo account', toLogin: 'Ho già un account',
  },
  onboarding: {
    welcome: 'Benvenuto', pickGenres: 'Scegli fino a 5 generi', continue: 'Continua',
    skip: 'Esplora senza account',
  },
  home: {
    seasonal: 'Stagione corrente', popular: 'Più popolari', emptySeasonal: 'Nessun anime questa stagione',
    forYou: 'Per te', because: 'Perché',
    hotThreads: 'Discussioni calde', topVoted: 'Più votati', recentReviews: 'Recensioni recenti',
    reasonLabels: {
      preference_genre: 'genere preferito', similar_to_rated: 'simile ai tuoi voti',
      anilist_recommended: 'consigliato dal provider', seasonal_hot: 'stagionale',
    },
  },
  explore: {
    search: 'Cerca un anime…', genres: 'Generi', season: 'Stagione', sort: 'Ordina per', year: 'Anno',
    sortOptions: { popularity: 'Popolarità', score: 'Valutazione', title: 'Titolo', year: 'Anno' },
    results: 'Risultati', noResults: 'Nessun risultato', clearFilters: 'Azzera filtri',
  },
  detail: {
    addToLibrary: 'Aggiungi alla libreria', planned: 'Da vedere', watching: 'In corso', done: 'Visti',
    episodes: 'Episodi', addEpisode: '+1 episodio', recommendations: 'Consigliati', yourRating: 'La tua valutazione',
    inLibrary: 'Nella libreria', episodesWatched: 'Episodi visti', noCover: 'Copertina non disponibile (hotlink in prod)',
    studio: 'Studio', characters: 'Personaggi principali', trailer: 'Guarda il trailer',
    communityReviews: 'Recensioni della community', reviewsCount: 'recensioni', votesLabel: 'voti',
    yourVote: 'Vota questo anime (tocca una stella)', distribution: 'Distribuzione dei voti', communityRating: 'Valutazione community',
    episodesProgress: 'Puntate viste', markEpSeen: 'Segna questa puntata come vista',
    seenTag: '✓ vista', signInToRate: 'Accedi per votare e gestire la tua libreria',
  },
  episodeComments: {
    title: 'Commenti della puntata', episodeLabel: 'Episodio', placeholder: 'Commenta questa puntata…',
    post: 'Pubblica commento', spoiler: 'Segna come spoiler', empty: 'Nessun commento per questa puntata.',
    showSpoilers: 'Mostra spoiler', hideSpoilers: 'Nascondi spoiler', spoilerTag: 'SPOILER',
    spoilerHidden: 'Commento nascosto (spoiler). Tocca per mostra.',
    spoilerFor: 'Spoiler Ep.', tapToReveal: 'Tocca per rivelare', writeTitle: 'Scrivi',
    notWatchedYet: 'Puntata non ancora vista: spoiler nascosti di default.',
  },
  library: {
    planned: 'Da vedere', watching: 'In corso', done: 'Visti', empty: 'Libreria vuota: aggiungi un anime dalla scheda dettaglio',
    episodesWatched: 'Episodi visti', remove: 'Rimuovi', guest: 'Accedi per vedere e gestire la tua libreria.',
    markDone: 'Segna tutto come visto',
  },
  community: {
    title: 'Discussioni',
    newThread: 'Nuova discussione', animeId: 'Collega un anime', threadTitle: 'Titolo', body: 'Testo',
    create: 'Crea', open: 'Apri', comments: 'Commenti', postComment: 'Pubblica commento',
    spoiler: 'Spoiler', showSpoiler: 'Tocca per mostra', spoilerOn: 'Spoiler: ON', spoilerOff: 'Spoiler: OFF',
    replyPlaceholder: 'Scrivi un commento…', empty: 'Nessuna discussione: crea la prima!',
    selectAnime: 'Seleziona anime', searchAnime: 'Cerca anime…', changeAnime: 'Cambia anime',
    selected: 'Anime selezionato', noMatch: 'Nessun anime trovato', close: 'Chiudi', pickAnime: 'Scegli un anime',
  },
  common: { loading: 'Caricamento…', error: 'Errore', retry: 'Riprova', cancel: 'Annulla', confirm: 'Conferma', saving: 'Salvataggio…', back: 'Indietro', version: 'v2.2 · 2026-12-23' },
  feedback: {
    addedToLibrary: 'Aggiunto alla libreria', removedFromLibrary: 'Rimosso dalla libreria',
    episodeAdded: 'Episodio aggiunto', ratingSaved: 'Valutazione salvata', episodesUpdated: 'Puntate aggiornate',
    commentPosted: 'Commento pubblicato', threadCreated: 'Discussione creata',
    signedIn: 'Accesso effettuato', signedOut: 'Uscito dall account',
    preferencesSaved: 'Preferenze salvate', onboardingDone: 'Onboarding completato',
  },
  empty: {
    generic: 'Nessun contenuto qui.', exploreNoResults: 'Nessun anime corrisponde ai filtri.',
    seasonalEmpty: 'Nessun anime questa stagione.', libraryEmpty: 'La tua libreria è vuota.',
    communityEmpty: 'Ancora nessuna discussione.', feedEmpty: 'Segui anime o vota per riempire il tuo feed.',
    searchEmpty: 'Cerca un anime per iniziare.',
  },
  loginRequired: {
    title: 'Accedi per continuare',
    body: 'Questa azione richiede un account. Accedi o registrati per continuare.',
    signIn: 'Accedi', register: 'Registrati', maybeLater: 'Forse dopo',
  },
  genreOptions: ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi', 'Slice of Life', 'Thriller', 'Sports', 'Music'],
  seasonOptions: ['winter', 'spring', 'summer', 'fall'],
};

export const s = it; // locale attivo: IT (EN futuro → aggiungere locale 'en' e cambiare export)