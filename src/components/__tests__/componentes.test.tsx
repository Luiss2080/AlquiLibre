import { fireEvent, render, screen } from '@testing-library/react-native';

import { Aviso } from '../ui/Aviso';
import { Campo } from '../ui/Campo';
import { Chip } from '../ui/Chip';
import { Chips } from '../ui/Chips';
import { ErrorCarga } from '../ui/ErrorCarga';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, FontAwesome6: () => null }));
jest.mock('nativewind', () => ({ useColorScheme: () => ({ colorScheme: 'light' }) }));
jest.mock('../../lib/almacen', () => ({ leer: jest.fn(async () => null), guardar: jest.fn(), borrar: jest.fn() }));

describe('componentes del kit', () => {
  it('Aviso muestra título, mensaje y ejecuta la acción', async () => {
    const accion = jest.fn();
    await render(<Aviso titulo="Sin pagos" mensaje="Registra el primero" accion="Registrar un pago" onAccion={accion} />);
    expect(screen.getByText('Sin pagos')).toBeTruthy();
    expect(screen.getByText('Registra el primero')).toBeTruthy();
    await fireEvent.press(screen.getByText('Registrar un pago'));
    expect(accion).toHaveBeenCalledTimes(1);
  });

  it('Aviso sin onAccion no muestra un botón que no hace nada', async () => {
    await render(<Aviso mensaje="Nada por aquí" accion="Botón suelto" />);
    expect(screen.queryByText('Botón suelto')).toBeNull();
  });

  it('ErrorCarga ofrece reintentar', async () => {
    const reintentar = jest.fn();
    await render(<ErrorCarga onReintentar={reintentar} />);
    expect(screen.getByText('No se pudo cargar')).toBeTruthy();
    await fireEvent.press(screen.getByText('Reintentar'));
    expect(reintentar).toHaveBeenCalled();
  });

  it('Chips marca la opción elegida y avisa el cambio', async () => {
    const cambiar = jest.fn();
    await render(
      <Chips
        etiqueta="Tema"
        valor="claro"
        onCambiar={cambiar}
        opciones={[
          { valor: 'claro', texto: 'Claro' },
          { valor: 'oscuro', texto: 'Oscuro' },
        ]}
      />,
    );
    expect(screen.getByLabelText('Claro').props.accessibilityState).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByLabelText('Oscuro'));
    expect(cambiar).toHaveBeenCalledWith('oscuro');
  });

  it('Campo muestra la etiqueta y el error junto al campo', async () => {
    const cambiar = jest.fn();
    await render(<Campo etiqueta="Monto" icono="cash-outline" value="" onChangeText={cambiar} error="Ingresa un número válido" placeholder="0" />);
    expect(screen.getByText('Monto')).toBeTruthy();
    expect(screen.getByText('Ingresa un número válido')).toBeTruthy();
    await fireEvent.changeText(screen.getByPlaceholderText('0'), '1500');
    expect(cambiar).toHaveBeenCalledWith('1500');
  });

  it('Chip siempre lleva texto (no depende solo del color)', async () => {
    await render(<Chip tono="peligro" texto="Atrasado" />);
    expect(screen.getByText('Atrasado')).toBeTruthy();
  });
});
