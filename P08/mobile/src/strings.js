// P08 mobile — stringhe UI externalizzate (IT first, i18n-ready; carry-forward P06/A3: mai hard-coded nei componenti).
export const it = {
  appTitle: 'Anime MVP',
  tabs: { home: 'Home', explore: 'Esplora', library: 'Libreria', community: 'Community' },
  auth: {
    email: 'Email', password: 'Password', displayName: 'Nome (opzionale)',
    signIn: 'Accedi', register: 'Registrati', toRegister: 'Nuovo account', toLogin: 'Ho già un account',
  },
  onboarding: {
    welcome: 'Benvenuto', pickGenres: 'Scegli fino a 5 generi', continue: 'Continua',
  },
  home: {
    seasonal: 'Stagione corrente', popular: 'Più popolari', emptySeasonal: 'Nessun anime questa stagione',
    forYou: 'Per te', because: 'Perché',
    reasonLabels: {
      preference_genre: 'genere preferito', similar_to_rated: 'simile ai tuoi voti',
      anilist_recommended: 'consigliato dal provider', seasonal_hot: 'stagionale',
    },
  },
  explore: {
    search: 'Cerca un anime…', genres: 'Generi', season: 'Stagione', sort: 'Ordina per',
    sortOptions: { popularity: 'Popolarità', score: 'Valutazione', title: 'Titolo', year: 'Anno' },
    results: 'Risultati', noResults: 'Nessun risultato',
  },
  detail: {
    addToLibrary: 'Aggiungi alla libreria', planned: 'Da vedere', watching: 'In corso', done: 'Visti',
    episodes: 'Episodi', addEpisode: '+1 episodio', recommendations: 'Consigliati', yourRating: 'La tua valutazione',
    inLibrary: 'Nella libreria', episodesWatched: 'Episodi visti', noCover: 'Copertina non disponibile (hotlink in prod)',
  },
  library: {
    planned: 'Da vedere', watching: 'In corso', done: 'Visti', empty: 'Libreria vuota: aggiungi un anime dalla scheda dettaglio',
    episodesWatched: 'Episodi visti', remove: 'Rimuovi',
  },
  community: {
    newThread: 'Nuova discussione', animeId: 'ID anime (dev: es. seed-001)', threadTitle: 'Titolo', body: 'Testo',
    create: 'Crea', open: 'Apri', comments: 'Commenti', postComment: 'Pubblica commento',
    spoiler: 'Spoiler', showSpoiler: 'Tocca per mostra', spoilerOn: 'Spoiler: ON', spoilerOff: 'Spoiler: OFF',
    replyPlaceholder: 'Scrivi un commento…', empty: 'Nessuna discussione: crea la prima!',
  },
  common: { loading: 'Caricamento…', error: 'Errore', retry: 'Riprova', cancel: 'Annulla', confirm: 'Conferma' },
  genreOptions: ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi', 'Slice of Life', 'Thriller', 'Sports', 'Music'],
  seasonOptions: ['winter', 'spring', 'summer', 'fall'],
};

export const s = it; // locale attivo: IT (EN futuro → aggiungere locale 'en' e cambiare export)