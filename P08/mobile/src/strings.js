// P08 mobile — stringhe UI externalizzate (IT first, i18n-ready; carry-forward P06/A3: mai hard-coded nei componenti).
export const it = {
  appTitle: 'Anime MVP',
  tabs: { home: 'Home', explore: 'Esplora', library: 'Libreria' },
  auth: {
    email: 'Email', password: 'Password', displayName: 'Nome (opzionale)',
    signIn: 'Accedi', register: 'Registrati', toRegister: 'Nuovo account', toLogin: 'Ho già un account',
  },
  onboarding: {
    welcome: 'Benvenuto', pickGenres: 'Scegli fino a 5 generi', continue: 'Continua',
  },
  home: {
    seasonal: 'Stagione corrente', popular: 'Più popolari', emptySeasonal: 'Nessun anime questa stagione',
  },
  explore: {
    search: 'Cerca un anime…', genres: 'Generi', season: 'Stagione', sort: 'Ordina per',
    sortOptions: { popularity: 'Popolarità', score: 'Valutazione', title: 'Titolo', year: 'Anno' },
    results: 'Risultati', noResults: 'Nessun risultato',
  },
  detail: {
    addToLibrary: 'Aggiungi alla libreria', planned: 'Da vedere', watching: 'In corso', done: 'Visti',
    episodes: 'Episodi', addEpisode: '+1 episodio', recommendations: 'Consigliati',
    inLibrary: 'Nella libreria', episodesWatched: 'Episodi visti', noCover: 'Copertina non disponibile (hotlink in prod)',
  },
  library: {
    planned: 'Da vedere', watching: 'In corso', done: 'Visti', empty: 'Libreria vuota: aggiungi un anime dalla scheda dettaglio',
    episodesWatched: 'Episodi visti', remove: 'Rimuovi',
  },
  common: { loading: 'Caricamento…', error: 'Errore', retry: 'Riprova', cancel: 'Annulla', confirm: 'Conferma' },
  genreOptions: ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi', 'Slice of Life', 'Thriller', 'Sports', 'Music'],
  seasonOptions: ['winter', 'spring', 'summer', 'fall'],
};

export const s = it; // locale attivo: IT (EN futuro → aggiungere locale 'en' e cambiare export)