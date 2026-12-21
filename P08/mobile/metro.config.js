// P08 mobile — Metro config Expo (default). Abilita la risoluzione react-native → react-native-web
// per la build web/PWA (Safari/Chrome). Per Android/iOS il default config è invariato.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

module.exports = config;