import { aCanales, PALETA_CLARA, PALETA_OSCURA, paletaJS } from '../../ui/tema';

jest.mock('nativewind', () => ({ useColorScheme: () => ({ colorScheme: 'light' }) }));

declare const __dirname: string;
const { readFileSync } = jest.requireActual<{ readFileSync: (ruta: string, cod: 'utf8') => string }>('fs');
const css = readFileSync(`${__dirname}/../../../global.css`, 'utf8');

/** Lee las variables de un bloque `selector { --x: ...; }` de global.css. */
function variables(selector: string): Record<string, string> {
  const inicio = css.indexOf(`${selector} {`);
  const bloque = css.slice(inicio, css.indexOf('}', inicio));
  return Object.fromEntries([...bloque.matchAll(/--([\w-]+): ([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

describe('tema claro y oscuro', () => {
  it('convierte hex a canales para las variables CSS', () => {
    expect(aCanales('#0F172A')).toBe('15 23 42');
    expect(aCanales('#FFFFFF')).toBe('255 255 255');
  });

  it('global.css tiene los mismos colores que src/ui/tema.ts', () => {
    const claro = variables(':root');
    const oscuro = variables('.dark:root');
    const soloClaro = variables('.tema-claro');
    for (const [clave, hex] of Object.entries(PALETA_CLARA)) {
      expect([clave, claro[clave]]).toEqual([clave, aCanales(hex)]);
      expect([clave, soloClaro[clave]]).toEqual([clave, aCanales(hex)]);
    }
    for (const [clave, hex] of Object.entries(PALETA_OSCURA)) expect([clave, oscuro[clave]]).toEqual([clave, aCanales(hex)]);
    expect(claro['escala-texto']).toBe('1');
  });

  it('las dos paletas tienen las mismas claves', () => {
    expect(Object.keys(PALETA_OSCURA).sort()).toEqual(Object.keys(PALETA_CLARA).sort());
  });

  it('la paleta de JS cambia superficies y textos pero no los colores de marca', () => {
    const claro = paletaJS(false);
    const oscuro = paletaJS(true);
    expect(claro.superficie).toBe('#FFFFFF');
    expect(oscuro.superficie).toBe(PALETA_OSCURA.superficie);
    expect(oscuro.tinta).not.toBe(claro.tinta);
    expect(oscuro.secundario).toBe(claro.secundario);
    expect(oscuro.blanco).toBe('#FFFFFF');
  });
});
