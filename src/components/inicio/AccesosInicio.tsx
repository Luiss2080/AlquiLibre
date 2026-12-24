import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { espacios } from '../../ui/tokens';
import { AccesoRapido, Aparece } from '../ui';

/** Las dos filas de accesos rápidos del inicio; cambian según los permisos del rol. */
export function AccesosInicio({
  gestiona,
  verResumen,
}: {
  gestiona: boolean;
  verResumen: boolean;
}) {
  const router = useRouter();
  return (
    <>
      <Aparece indice={1} style={estilos.accesos}>
        <AccesoRapido
          icono="cash"
          titulo="Cobrar"
          subtitulo="un alquiler"
          onPress={() => router.push('/registrar-pago')}
        />
        {gestiona ? (
          <AccesoRapido
            icono="person-add"
            titulo="Inquilino"
            subtitulo="nuevo contrato"
            onPress={() => router.push('/inquilino-form')}
          />
        ) : (
          <AccesoRapido
            icono="warning"
            titulo="Morosos"
            subtitulo="por cobrar"
            onPress={() => router.push('/morosos')}
          />
        )}
        <AccesoRapido
          icono="document-text"
          titulo="Recibos"
          subtitulo="PDF y WhatsApp"
          onPress={() => router.push('/recibos')}
        />
      </Aparece>
      <Aparece indice={1} style={estilos.accesos}>
        <AccesoRapido
          icono="time"
          titulo="Historial"
          subtitulo="con filtros"
          onPress={() => router.push('/historial')}
        />
        <AccesoRapido
          icono="construct"
          titulo="Reclamos"
          subtitulo="de inquilinos"
          onPress={() => router.push('/reclamos')}
        />
        {verResumen ? (
          <AccesoRapido
            icono="stats-chart"
            titulo="Estadísticas"
            subtitulo="con gráficos"
            onPress={() => router.push('/estadisticas')}
          />
        ) : (
          <AccesoRapido
            icono="star"
            titulo="Favoritos"
            subtitulo="guardados"
            onPress={() => router.push('/favoritos')}
          />
        )}
      </Aparece>
    </>
  );
}

const estilos = StyleSheet.create({
  accesos: { flexDirection: 'row', gap: espacios.m },
});
