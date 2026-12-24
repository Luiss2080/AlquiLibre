import { useRouter } from 'expo-router';

import { espacios } from '../../ui/tokens';
import { Aparece, Hoja, OpcionHoja, Separador, TituloSeccion } from '../ui';

/** Herramientas, ayuda y "acerca de" al final de Ajustes. */
export function HerramientasAjustes({ verResumen }: { verResumen: boolean }) {
  const router = useRouter();
  return (
    <>
      <Aparece indice={5}>
        <TituloSeccion titulo="Herramientas" subtitulo="Todo lo de tus alquileres" icono="apps" />
      </Aparece>
      <Aparece indice={6}>
        <Hoja relleno={espacios.m}>
          {verResumen ? (
            <>
              <OpcionHoja
                icono="stats-chart"
                variante="acento"
                texto="Estadísticas"
                detalle="Gráficos de cobranza, ocupación y morosidad"
                onPress={() => router.push('/estadisticas')}
              />
              <Separador />
              <OpcionHoja
                icono="bar-chart"
                variante="acento"
                texto="Resumen mensual"
                detalle="Cobrado vs. esperado y exportar a CSV"
                onPress={() => router.push('/resumen-mensual')}
              />
              <Separador />
            </>
          ) : null}
          <OpcionHoja
            icono="time"
            variante="acento"
            texto="Historial de pagos"
            detalle="Con filtros, orden y búsqueda"
            onPress={() => router.push('/historial')}
          />
          <Separador />
          <OpcionHoja
            icono="document-text"
            variante="acento"
            texto="Recibos"
            detalle="Todos los recibos emitidos"
            onPress={() => router.push('/recibos')}
          />
          <Separador />
          <OpcionHoja
            icono="star"
            variante="acento"
            texto="Favoritos"
            detalle="Propiedades e inquilinos guardados"
            onPress={() => router.push('/favoritos')}
          />
          <Separador />
          <OpcionHoja
            icono="construct"
            variante="acento"
            texto="Reclamos"
            detalle="Pedidos de tus inquilinos y su estado"
            onPress={() => router.push('/reclamos')}
          />
          {verResumen ? (
            <>
              <Separador />
              <OpcionHoja
                icono="cloud-upload"
                variante="acento"
                texto="Respaldo"
                detalle="Guardar o recuperar tus datos"
                onPress={() => router.push('/respaldo')}
              />
            </>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={7}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja
            icono="help-buoy"
            texto="Ayuda"
            detalle="Preguntas frecuentes y soporte"
            onPress={() => router.push('/ayuda')}
          />
          <Separador />
          <OpcionHoja
            icono="information-circle"
            texto="Acerca de AlquiLibre"
            detalle="Versión, términos y privacidad"
            onPress={() => router.push('/acerca')}
          />
        </Hoja>
      </Aparece>
    </>
  );
}
