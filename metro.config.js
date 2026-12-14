const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// SQLite no corre en el navegador: en la web (solo vista previa) se usan datos de ejemplo.
const resolverBase = config.resolver.resolveRequest;
config.resolver.resolveRequest = (contexto, nombre, plataforma) => {
  if (plataforma === 'web' && nombre === 'expo-sqlite') {
    return { type: 'sourceFile', filePath: path.resolve(__dirname, 'src/dev/sqlite-web.tsx') };
  }
  return (resolverBase ?? contexto.resolveRequest)(contexto, nombre, plataforma);
};

module.exports = withNativeWind(config, { input: './global.css' });
