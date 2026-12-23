import {
  BLOQUEO_BASE_MS,
  BLOQUEO_MAX_MS,
  intentosRestantes,
  leerEstado,
  MAX_INTENTOS,
  registrarFallo,
  segundosBloqueo,
  SIN_INTENTOS,
  textoBloqueo,
} from '../intentos';

const fallar = (veces: number, ahora = 0) => {
  let e = SIN_INTENTOS;
  for (let i = 0; i < veces; i++) e = registrarFallo(e, ahora);
  return e;
};

describe('límite de intentos', () => {
  it('no bloquea antes del máximo', () => {
    const e = fallar(MAX_INTENTOS - 1);
    expect(segundosBloqueo(e, 0)).toBe(0);
    expect(intentosRestantes(e)).toBe(1);
  });

  it('bloquea 30 s al llegar al máximo y libera después', () => {
    const e = fallar(MAX_INTENTOS, 1000);
    expect(segundosBloqueo(e, 1000)).toBe(BLOQUEO_BASE_MS / 1000);
    expect(segundosBloqueo(e, 1000 + BLOQUEO_BASE_MS)).toBe(0);
    expect(e.fallos).toBe(0);
  });

  it('cada bloqueo dura el doble, con tope de 5 minutos', () => {
    const segundo = fallar(MAX_INTENTOS * 2);
    expect(segundo.hasta).toBe(BLOQUEO_BASE_MS * 2);
    const muchos = fallar(MAX_INTENTOS * 10);
    expect(muchos.hasta).toBe(BLOQUEO_MAX_MS);
  });

  it('lee estados rotos como vacíos', () => {
    expect(leerEstado(null)).toEqual(SIN_INTENTOS);
    expect(leerEstado('{malo')).toEqual(SIN_INTENTOS);
    expect(leerEstado('{"fallos":-3,"hasta":"x"}')).toEqual(SIN_INTENTOS);
    expect(leerEstado('{"fallos":2,"bloqueos":1,"hasta":50}')).toEqual({ fallos: 2, bloqueos: 1, hasta: 50 });
  });

  it('arma el texto en segundos o minutos', () => {
    expect(textoBloqueo(1)).toContain('1 segundo ');
    expect(textoBloqueo(30)).toContain('30 segundos');
    expect(textoBloqueo(120)).toContain('2 minutos');
  });
});
