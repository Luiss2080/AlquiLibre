# Prompts de imágenes (Codex) — Login e Inicio

Maquetas de referencia para **AlquiLibre** (React Native + Expo + NativeWind/Tailwind). Los prompts toman la estructura de las capturas de referencia (hero con ilustración, tarjeta de formulario flotante, tarjeta de saldo, accesos rápidos, tab bar flotante), pero con la identidad de AlquiLibre: alquileres, cobros y recibos.

Guardar los resultados en `docs/assets/mockups/` con los nombres indicados.

## Paleta (coincide con `logo.svg`)

| Token Tailwind | Hex | Uso |
|---|---|---|
| `brand-500` | `#0EA5E9` | Cielo, inicio del degradado |
| `brand-600` | `#2563EB` | Azul principal, botones |
| `brand-800` | `#1E3A8A` | Azul profundo, header, tab bar |
| `accent-500` | `#10B981` | Pagado / éxito |
| `warn-500` | `#F59E0B` | Por vencer |
| `danger-500` | `#EF4444` | Moroso |
| `surface` | `#F1F5F9` | Fondo de pantalla |
| `ink` | `#0F172A` | Texto principal |

Tipografía: Inter o Roboto. Esquinas 24–28 px en tarjetas, 999 en botones y campos.

## Reglas comunes (pegar al final de cada prompt)

```
Estilo: UI móvil moderna y limpia, mockup dentro de un iPhone moderno con Dynamic Island, fondo oscuro neutro (#222). Textos en español, legibles y sin errores ortográficos. Sin marcas de agua. Proporción vertical 9:19.5, alta resolución.
```

---

## 1. Ilustración hero del login (assets de la app)

Archivo: `login-hero.png` — fondo de cabecera, sin texto.

```
Ilustración vectorial semirrealista para el encabezado de una app móvil de administración de alquileres. Skyline de ciudad moderna al atardecer con edificios de departamentos, una casa pequeña con letrero "Se alquila" y llaves flotando, cielo con degradado de celeste #0EA5E9 a azul #2563EB, líneas curvas de luz verde esmeralda #10B981 en la parte inferior. Composición horizontal, zona izquierda despejada para colocar el logo, sin texto, sin personas, bordes inferiores con curva suave que se funden con blanco. Formato 1080x560, estilo limpio y moderno.
```

## 2. Logo / ícono de la app

Archivo: `app-icon.png`

```
Ícono de app móvil cuadrado con esquinas redondeadas, degradado de celeste #0EA5E9 a azul #2563EB, símbolo central blanco: una llave combinada con el contorno de una casa, trazo grueso y minimalista, ligera sombra interior y brillo suave arriba. Debajo, nada de texto. Estilo moderno tipo iOS, fondo transparente, 1024x1024.
```

## 3. Pantalla de Login (mockup completo)

Archivo: `login.png`

```
Mockup de pantalla de inicio de sesión de la app móvil "AlquiLibre" dentro de un iPhone.

Parte superior (35%): cabecera con ilustración de skyline de ciudad con edificios de departamentos y casa, degradado celeste #0EA5E9 → azul #2563EB, curvas de luz esmeralda abajo. A la izquierda el ícono de la app (llave + casa, esquinas redondeadas) y el logotipo "AlquiLibre" en azul profundo con "Libre" en celeste, y debajo el lema "Tus alquileres, cobros y recibos en un solo lugar".

Parte inferior: tarjeta blanca flotante con esquinas muy redondeadas y sombra suave, borde izquierdo de acento azul junto al título "Iniciar sesión" y subtítulo "Accede a tu cuenta para continuar". Dos campos en forma de píldora gris claro con ícono circular a la izquierda: "Correo o usuario" (ícono de persona) y "Contraseña" (ícono de candado, ícono de ojo a la derecha). Debajo: casilla "Recordarme" a la izquierda y enlace "Recuperar acceso" en azul a la derecha. Botón grande en píldora con degradado azul profundo #1E3A8A → azul #2563EB, texto blanco "Entrar" con ícono de ingreso y flecha ">". Separador "O CONTINÚA CON", dos botones blancos con borde: "Google" y "Apple". Al final texto pequeño "¿No tienes cuenta? Crear cuenta" con "Crear cuenta" en azul. Barra de estado con hora 9:41.

Fondo general #F1F5F9, textos en #0F172A.
```

## 4. Pantalla de Inicio (dashboard completo)

Archivo: `inicio.png`

```
Mockup de la pantalla de Inicio de la app móvil "AlquiLibre" dentro de un iPhone.

Cabecera (25%): ilustración de skyline con degradado azul #1E3A8A → #2563EB → #0EA5E9. Avatar circular con inicial "L", saludo "Buenas noches" y nombre "Luis" con insignia verde de verificado; a la derecha dos botones circulares translúcidos: actualizar y salir.

Tarjeta principal blanca grande con esquina curva decorativa en celeste: ícono de la app, título "Cobrado en diciembre", monto grande "Bs 4.850" y a la derecha un mini gráfico de barras. Debajo dos chips: "Pendiente: Bs 1.200" (ícono de reloj, ámbar) y "Morosos: 2" (ícono de alerta, rojo). Barra de progreso del mes en verde esmeralda al 80%.

Fila de 3 accesos rápidos en tarjetas blancas con ícono en cuadrado de degradado azul: "Registrar pago / cobro del mes", "Nuevo inquilino / agregar contrato", "Ver recibos / PDF y WhatsApp".

Tarjeta de alerta: "Próximos vencimientos" con 2 filas: "Depto 3B · Juan Pérez · vence en 3 días" (chip ámbar) y "Cuarto 5 · Ana Rojas · vencido" (chip rojo), enlace "Ver todos >".

Sección "Últimos pagos" con 2 filas: avatar, nombre, propiedad, monto y chip verde "Pagado".

Barra de navegación inferior flotante, azul profundo #1E3A8A con esquinas redondeadas, 4 pestañas con íconos: Inicio (activa, resaltada en celeste), Propiedades, Inquilinos, Ajustes.

Fondo #F1F5F9, textos #0F172A.
```

## 5. Variante modo oscuro (opcional)

Archivo: `inicio-dark.png`

```
Misma pantalla de Inicio de AlquiLibre descrita arriba pero en modo oscuro: fondo #0B1220, tarjetas #111B2E con borde sutil #1E293B, textos blancos, acentos celeste #38BDF8, verde #34D399, ámbar #FBBF24, rojo #F87171. Tab bar flotante en #1E3A8A. Mismo layout y textos.
```

## 6. Estados vacíos (ilustraciones sueltas)

Archivos: `empty-propiedades.png`, `empty-pagos.png`

```
Ilustración vectorial minimalista para estado vacío de app móvil: una casita con signo "+" y una llave, trazos celeste #0EA5E9 y azul #2563EB sobre fondo transparente, sombra elíptica suave, sin texto, 800x800.
```

```
Ilustración vectorial minimalista para estado vacío: un recibo de pago con check verde #10B981 y una moneda, tonos azul #2563EB y celeste #0EA5E9, fondo transparente, sin texto, 800x800.
```

---

## Notas para la implementación (NativeWind)

Extender `tailwind.config.js`:

```js
theme: {
  extend: {
    colors: {
      brand: { 500: '#0EA5E9', 600: '#2563EB', 800: '#1E3A8A' },
      accent: { 500: '#10B981' },
      warn: { 500: '#F59E0B' },
      danger: { 500: '#EF4444' },
      surface: '#F1F5F9',
      ink: '#0F172A',
    },
    borderRadius: { card: '28px' },
  },
}
```

Degradados con `expo-linear-gradient`; los hero y el ícono se usan como `assets/images/*.png`.

> Decisión: la pantalla de login es un **bloqueo local** (PIN/biometría opcional, RN-09). Al implementarla, quitar de la maqueta los botones Google/Apple, «Crear cuenta» y «Recuperar acceso»; el campo de usuario se reemplaza por el teclado de PIN.
