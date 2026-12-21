const SEARCH_QUERY = `query($search: String) {
  Page(perPage: 1) {
    media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
      id bannerImage
      characters(sort: ROLE, role: MAIN) { edges { node { name { full } image { large } } } }
    }
  }
}`;
const res = await fetch('https://graphql.anilist.co', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: SEARCH_QUERY, variables: { search: 'Shingeki no Kyojin' } }),
});
const data = await res.json();
console.log('typeof data:', typeof data);
console.log('data keys:', Object.keys(data || {}));
console.log('data.Page?', !!data.Page);
console.log('data.Page.media?', !!data.Page.media, Array.isArray(data.Page.media), data.Page.media && data.Page.media.length);
console.log('media[0]?', !!data.Page.media[0]);
const hit = data && data.Page && data.Page.media && data.Page.media[0];
console.log('hit truthy?', !!hit);