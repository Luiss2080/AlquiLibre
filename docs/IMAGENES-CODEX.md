# Imágenes para generar con Codex — AlquiLibre

> Objetivo: que AlquiLibre tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva y estados vacíos uniformes.
>
> Este archivo reemplaza a [PROMPTS-IMAGENES.md](PROMPTS-IMAGENES.md) para los recursos de la app. Los mockups de `docs/assets/mockups/` quedan como referencia histórica.

## Cómo usar este archivo

1. Copia cada prompt (bloque de código) tal cual en Codex.
2. Genera con el **tamaño de generación** indicado y recorta o redimensiona al **tamaño final**.
3. Guarda con el nombre exacto en la ruta indicada. Optimiza para que pese menos de 500 KB (PNG con `pngquant`, o WebP con calidad 85).
4. Revisa la lista de control del final antes de hacer commit.

## La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en AlquiLibre |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `app-icon.png`: casa con llave 3D, arco esmeralda |
| `cabecera_login.png` (escena a la derecha, marca a la izquierda, base blanca con curva verde) | 841×535 | `cabecera-login.png` |
| `pie_login.png` (ola petróleo con skyline tenue) | 841×255 | `pie-login.png` |
| `cabecera_estudiante.png` (escena a la derecha, izquierda libre, curva inferior) | 841×375 | `cabecera-inicio.png` |
| Ilustraciones de vacío (planas, una figura, sombra elíptica) | SVG | `vacio-*.png` |

**Diferencia con CrucePass:** CrucePass tiene el nombre y el eslogan dibujados dentro de la imagen. Aquí **las imágenes no llevan texto**. El nombre, el eslogan y el saludo los pone el código, así no hay faltas de ortografía generadas por la IA y el texto se adapta a cada pantalla.

## Paleta (de `tailwind.config.js` y `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `brand-500` | `#0EA5E9` | Cielo, brillos, inicio del degradado |
| `brand-600` | `#2563EB` | Azul principal |
| `brand-800` | `#1E3A8A` | Azul profundo: olas oscuras y sombras |
| `accent-500` | `#10B981` | Arco y curvas de acento (como el verde de CrucePass) |
| `warn-500` | `#F59E0B` | Detalles mínimos (luces cálidas del atardecer) |
| `surface` | `#F1F5F9` | Color al que se funden las curvas inferiores |
| `ink` | `#0F172A` | Siluetas y líneas finas |

**Concepto visual:** edificios de departamentos y casas modernas de una ciudad latinoamericana (inspiración: Santa Cruz de la Sierra o La Paz), llaves, contrato y recibo. La luz es de mañana clara o de atardecer suave.

**Evita en todas las imágenes:** texto, letras o números (salvo donde se indique); logos o marcas reales; rostros realistas identificables; letreros de inmobiliarias reales; marcas de agua; el verde #1E9B47 de CrucePass como color dominante.

---

## Inventario actual y qué hacer

| Archivo actual | Dónde se usa | Acción | Reemplazo |
|---|---|---|---|
| `assets/images/marca/app-icon.png` (1254², glifo plano) | `app.json` (ícono, splash y adaptive), `app/(tabs)/index.tsx:89` y `:119`, `app/bloqueo.tsx:97` | **Reemplazar** | `app-icon.png` nuevo (imagen 1) |
| `assets/images/cabeceras/login-hero.png` (1742×903) | `src/components/Cabecera.tsx` (`FondoIlustrado`, en todas las cabeceras), `app/bloqueo.tsx:94` | **Reemplazar** | `cabecera-login.png` para el bloqueo (imagen 2) y `cabecera-inicio.png` para las cabeceras (imagen 4) |
| `assets/images/vacios/empty-pagos.png` | `app/(tabs)/index.tsx:209` | **Reemplazar** | `vacio-pagos.png` (imagen 8) |
| `assets/images/vacios/empty-propiedades.png` | `app/(tabs)/propiedades.tsx:33` | **Reemplazar** | `vacio-propiedades.png` (imagen 8) |
| — | `app/bloqueo.tsx` (parte de abajo) | **Nueva** | `pie-login.png` (imagen 3) |
| — | `app.json` → `android.adaptiveIcon.foregroundImage` | **Nueva** | `adaptive-icon.png` (imagen 5) |
| — | `app.json` → `splash.image` | **Nueva** | `splash.png` (imagen 6) |
| — | `app.json` → `web.favicon` | **Nueva** | `favicon.png` (imagen 7, se deriva del ícono) |
| — | `inquilinos.tsx:30`, `morosos.tsx:36`, `registrar-pago.tsx:61` y la carga con error en `propiedades.tsx:31` (hoy usan solo un ícono) | **Nueva** | `vacio-inquilinos.png`, `vacio-al-dia.png`, `vacio-sin-asignar.png`, `vacio-error.png` (imagen 8) |
| — | `app/recibo/[id].tsx` (encabezado del PDF y de la vista del recibo) | **Nueva** | `recibo-marca.png` (imagen 9) |
| `docs/assets/mockups/*.png` | Solo documentación | **Mantener** como referencia | Opcional: regenerar con las imágenes 10 y 11 |

Cuando las imágenes estén listas, hay que tocar el código en commits aparte:
- `Cabecera.tsx`: cambiar `ASPECTO` a `1536 / 685` y usar `cabecera-inicio.png`.
- `bloqueo.tsx`: usar `cabecera-login.png` arriba y `pie-login.png` abajo.
- `app.json`: apuntar a `adaptive-icon.png`, `splash.png` y `favicon.png`.
- Borrar `login-hero.png`, `empty-pagos.png` y `empty-propiedades.png`.

---

## 1. Logo e ícono de la app

- **Archivo:** `assets/images/marca/app-icon.png`
- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco, sin transparencia
- **Uso:** ícono de la tienda y del teléfono, logo del bloqueo y de la tarjeta de Inicio

```
Ícono de aplicación móvil para "AlquiLibre", una app para dueños que alquilan departamentos, cuartos y casas, y cobran el alquiler cada mes. Estilo ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. Dentro, de frente y centrada, una casa moderna de dos pisos con techo a dos aguas en blanco y celeste, ventanas con luz cálida suave y puerta azul #2563EB. Delante de la casa, ligeramente inclinada a la derecha, una llave grande dorada-plateada con la cabeza en forma de casa, con reflejos metálicos. Detrás, siluetas de edificios de departamentos en azul más claro y algunas copas de árboles verdes redondeadas en la base.

Fondo del cuadrado: degradado diagonal de celeste #0EA5E9 (arriba a la izquierda) a azul #2563EB (abajo a la derecha), con un brillo suave arriba. Un arco grueso en verde esmeralda #10B981, con brillo, recorre el borde inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass. Abajo, un camino o vereda clara que sale hacia el espectador.

Iluminación de estudio suave desde arriba a la izquierda y sombras suaves dentro del cuadrado. Se tiene que entender bien a 48 px: pocas piezas, siluetas claras y buen contraste.

Sin texto, sin letras, sin números, sin marcas reales, sin personas. Alta definición.
```

---

## 2. Cabecera del login y del bloqueo

- **Archivo:** `assets/images/cabeceras/cabecera-login.png`
- **Generación:** 1536×1024 · **Final:** recortar a 1536×977 (proporción 841:535 de CrucePass) · **Fondo:** opaco
- **Uso:** parte superior de `app/bloqueo.tsx` (pantalla de PIN). El logo y el texto «AlquiLibre» con el eslogan van encima, a la izquierda, desde el código.

```
Ilustración de cabecera horizontal para la pantalla de inicio de una app móvil de administración de alquileres, estilo fotografía semirrealista muy pulida, como un render publicitario.

Mitad derecha: un edificio moderno de departamentos de 5 a 6 pisos con balcones de vidrio y plantas, y a su lado una casa moderna de una planta con jardín y un pequeño cartel colgante en blanco y sin texto. Vista en ligero ángulo desde abajo, árboles tropicales a los lados y cielo despejado de mañana en degradado de celeste #0EA5E9 a azul claro, con algunas nubes blancas suaves. Luz del sol cálida que entra desde la derecha.

Mitad izquierda: casi vacía y despejada. Cielo claro que se aclara hacia blanco, con una leve silueta de ciudad muy tenue al fondo. Esta zona se reserva para el logo, el nombre y el eslogan, que se colocarán encima, así que no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia de blanco #FFFFFF que sube de izquierda a derecha y tapa la base de la escena. Sobre el borde de esa curva, una franja fina en verde esmeralda #10B981 y otra en azul #2563EB, ambas con brillo, como la cinta de color de CrucePass.

Paleta dominante: celestes y azules (#0EA5E9, #2563EB, #1E3A8A), blancos y toques de verde esmeralda. Nítida, luminosa y profesional.

Sin texto, sin letras, sin números, sin logos ni marcas reales, sin personas, sin marca de agua.
```

---

## 3. Pie del login y del bloqueo

- **Archivo:** `assets/images/cabeceras/pie-login.png`
- **Generación:** 1536×1024 · **Final:** recortar a 1536×466 (proporción 841:255) usando la franja inferior · **Fondo:** opaco
- **Uso:** borde inferior de `app/bloqueo.tsx`, debajo del teclado de PIN y de la fila de redes sociales.

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo gráfico vectorial pulido con volumen suave.

Arriba de la banda: blanco puro #FFFFFF. Desde la izquierda nace una ola amplia y elegante que baja y llena la parte inferior con un degradado de azul profundo #1E3A8A (abajo a la izquierda) a azul #2563EB (derecha). Sobre el borde superior de la ola corren dos líneas curvas finas y brillantes: una en verde esmeralda #10B981 y otra en celeste #0EA5E9.

Dentro de la ola, en la parte derecha, una silueta muy tenue y semitransparente de edificios de departamentos y casas con techo a dos aguas, en celeste con un 20% de opacidad, como un skyline lejano.

En el centro de la zona oscura dejar un espacio liso y despejado para un eslogan en blanco que se pondrá desde el código.

Sin texto, sin letras, sin logos, sin personas, sin marca de agua. Proporción final muy panorámica (aprox. 3,3:1), así que mantener todo lo importante en la franja central horizontal.
```

---

## 4. Cabecera de Inicio y de las pestañas

- **Archivo:** `assets/images/cabeceras/cabecera-inicio.png`
- **Generación:** 1536×1024 · **Final:** recortar a 1536×685 (proporción 841:375) · **Fondo:** opaco
- **Uso:** `FondoIlustrado` en `src/components/Cabecera.tsx`, detrás del saludo, el avatar y los botones de Inicio, Propiedades, Inquilinos, Cobrar y Ajustes. El código pone encima un degradado azul que va de opaco a transparente de izquierda a derecha.

```
Banner horizontal para la cabecera de la pantalla principal de una app móvil de alquileres, estilo fotografía semirrealista muy pulida.

Lado derecho (40% del ancho): una calle residencial moderna con un edificio de departamentos de ladrillo claro y vidrio, balcones con plantas y, delante, una casa con fachada blanca y puerta azul, vistos en perspectiva desde la vereda. Árboles con follaje verde, luz de atardecer suave y dorada que pega en las fachadas.

Lado izquierdo y centro (60%): cielo amplio y limpio en degradado de azul profundo #1E3A8A (arriba a la izquierda) a azul #2563EB y celeste #0EA5E9 hacia la derecha, sin objetos, para que quepan el saludo, el nombre y dos botones redondos encima.

Borde inferior: una curva suave y amplia en color #F1F5F9 que sube levemente hacia la derecha, para que una tarjeta blanca se monte encima. Sobre la curva, una línea fina en verde esmeralda #10B981.

Paleta: azules y celestes dominantes, blanco cálido en las fachadas y verde en árboles y acentos.

Sin texto, sin letras, sin números, sin logos ni carteles legibles, sin personas, sin marca de agua.
```

---

## 5. Primer plano del ícono adaptable (Android)

- **Archivo:** `assets/images/marca/adaptive-icon.png`
- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** **transparente** (PNG con alfa)
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage`, con `backgroundColor: "#2563EB"`.

```
El mismo símbolo del ícono de AlquiLibre: casa moderna de dos pisos en blanco y celeste con puerta azul #2563EB y una llave dorada-plateada inclinada delante, estilo 3D semirrealista brillante.

Fondo completamente transparente (PNG con canal alfa): sin cuadrado, sin degradado, sin sombra de fondo. El símbolo centrado ocupa como máximo el 60% central del lienzo (zona segura de los íconos adaptables de Android), con margen amplio y parejo alrededor.

Sin texto, sin letras, sin marcas.
```

---

## 6. Pantalla de carga (splash)

- **Archivo:** `assets/images/marca/splash.png`
- **Generación:** 1024×1536 · **Final:** 1284×2778 (agrandar el fondo; el logo queda centrado) · **Fondo:** opaco
- **Uso:** `app.json` → `splash.image` con `resizeMode: "cover"` y `backgroundColor: "#1E3A8A"`.

```
Pantalla de carga vertical para la app móvil "AlquiLibre". Fondo en degradado vertical de azul profundo #1E3A8A (abajo) a azul #2563EB y celeste #0EA5E9 (arriba), con ondas curvas muy sutiles y un brillo suave en el centro.

En el centro exacto, el ícono de la app: un cuadrado redondeado con una casa moderna blanca y celeste y una llave dorada delante, estilo 3D brillante, con un halo de luz celeste detrás. Debajo del ícono dejar espacio libre (no escribir nada).

En el tercio inferior, una silueta muy tenue y semitransparente de edificios de departamentos y casas, en azul un poco más claro que el fondo, y una línea curva fina en verde esmeralda #10B981 que cruza de lado a lado.

Minimalista y elegante. Sin texto, sin letras, sin logos reales.
```

---

## 7. Favicon (web)

- **Archivo:** `assets/images/marca/favicon.png`
- **No se genera con Codex:** se deriva del ícono nuevo.

```bash
npx sharp-cli -i assets/images/marca/app-icon.png -o assets/images/marca/favicon.png resize 48 48
```

---

## 8. Ilustraciones de estado vacío

- **Archivos:** `assets/images/vacios/vacio-*.png`
- **Generación:** 1024×1024 · **Final:** 640×640 · **Fondo:** **transparente**
- **Uso:** `src/components/EstadoVacio.tsx` (se muestran a 160×160).

Genera una por una cambiando `{ESCENA}` en la plantilla. Todas tienen que verse de la misma familia: mismo grosor, misma sombra y misma paleta.

```
Ilustración de estado vacío para una app móvil, estilo plano moderno con volumen suave (pocos degradados, bordes redondeados, sin texturas), al estilo de las ilustraciones de CrucePass: una figura principal centrada, contorno limpio, y una sombra elíptica gris clara #DCE3E9 debajo.

Paleta estricta: azul #2563EB, celeste #0EA5E9, celeste muy claro #E0F2FE, verde esmeralda #10B981 solo para el detalle positivo, blanco y azul pizarra #0F172A para líneas finas.

Escena: {ESCENA}

Composición centrada con 15% de margen a cada lado, amigable y simple, que se lea bien a 160 px. Fondo completamente transparente (PNG con alfa). Sin texto, sin letras, sin números, sin rostros detallados, sin marcas.
```

| Archivo | Pantalla | `{ESCENA}` |
|---|---|---|
| `vacio-propiedades.png` | Propiedades sin datos (`propiedades.tsx:33`) | una casa moderna pequeña con un círculo verde con signo «+» en la esquina y una llave apoyada al lado |
| `vacio-pagos.png` | Inicio sin pagos (`index.tsx:209`) | un recibo de papel blanco con el borde inferior en zigzag, tres líneas azules y un sello circular con check verde, junto a dos monedas apiladas |
| `vacio-inquilinos.png` | Inquilinos sin datos (`inquilinos.tsx:30`) | dos siluetas simples de personas (sin rostro, solo formas) junto a la puerta abierta de un departamento, con un pequeño signo «+» |
| `vacio-al-dia.png` | Morosos vacío: «Nadie está atrasado» (`morosos.tsx:36`) | un calendario mensual con todas las casillas marcadas con pequeños checks verdes y un escudo con check grande verde delante |
| `vacio-sin-asignar.png` | Registrar pago sin inquilinos (`registrar-pago.tsx:61`) | una llave y una casa unidas por una línea punteada con un hueco en el medio, como si faltara conectar |
| `vacio-error.png` | Error al cargar (`propiedades.tsx:31`) | una nube gris azulada con un pequeño rayo y una flecha circular de reintentar en celeste |
| `vacio-recibos.png` | Recibos sin datos (`app/(app)/recibos.tsx`) | una carpeta abierta celeste con dos recibos de papel con borde en zigzag asomando y un pequeño sello con check verde |
| `vacio-busqueda.png` | Búsqueda sin resultados (listas con buscador) | una lupa azul grande sobre una tarjeta en blanco con líneas tenues, con un pequeño signo de interrogación celeste |
| `vacio-equipo.png` | Ajustes › Equipo sin encargados | una persona simple (sin rostro) con una carpeta y una llave colgada, junto a un círculo verde con signo «+» |

---

## 9. Marca para recibos (PDF)

- **Archivo:** `assets/images/recibo/recibo-marca.png`
- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** **transparente**
- **Uso:** encabezado del recibo en `app/recibo/[id].tsx` y en el PDF que se comparte por WhatsApp.

```
Franja decorativa horizontal muy ancha para el encabezado de un recibo de alquiler impreso o en PDF. Estilo vectorial limpio y elegante.

A la izquierda, un espacio libre para el logo y los datos del dueño. En la mitad derecha, ondas curvas suaves superpuestas que entran desde el borde derecho: una en azul #2563EB, una en celeste #0EA5E9 con transparencia y una línea fina en verde esmeralda #10B981. Detrás de las ondas, el contorno lineal muy tenue de una casa y un edificio en celeste claro #E0F2FE.

Fondo completamente transparente (PNG con alfa). Tiene que verse bien impreso en blanco y negro (contraste suficiente). Sin texto, sin letras, sin números, sin marcas.
```

---

## 10. Mockup del bloqueo con PIN (opcional, para docs)

- **Archivo:** `docs/assets/mockups/bloqueo-v2.png`
- **Generación:** 1024×1536 · **Fondo:** opaco

```
Mockup de una pantalla de app móvil dentro de un iPhone moderno con Dynamic Island, sobre un fondo neutro gris oscuro #222. App "AlquiLibre", pantalla de desbloqueo con PIN.

Arriba (40%): cabecera ilustrada con un edificio de departamentos moderno y una casa a la derecha y cielo celeste #0EA5E9 a azul #2563EB. A la izquierda, un ícono cuadrado redondeado con casa y llave, y el texto "AlquiLibre" en blanco con "Libre" en celeste claro; debajo, en blanco más pequeño, "Tus alquileres, cobros y recibos en un solo lugar". La cabecera termina con una curva diagonal blanca y una cinta fina verde esmeralda #10B981.

Centro: una tarjeta blanca con esquinas de 24 px y sombra suave. Título "Ingresa tu PIN" en azul pizarra #0F172A, cuatro círculos de PIN (dos llenos en azul #2563EB) y un teclado numérico de 3×4 con botones redondos gris muy claro. Debajo, un botón píldora con degradado de #1E3A8A a #2563EB y el texto "Entrar" en blanco.

Abajo: una ola azul profundo #1E3A8A con líneas finas verde y celeste, y una fila de 4 botones redondos blancos de redes sociales con íconos genéricos.

Fondo de la pantalla #F1F5F9. Todos los textos en español y sin faltas. Sin marcas de agua.
```

## 11. Mockup de Inicio (opcional, para docs)

- **Archivo:** `docs/assets/mockups/inicio-v2.png`
- **Generación:** 1024×1536 · **Fondo:** opaco

```
Mockup de una pantalla de app móvil dentro de un iPhone moderno con Dynamic Island, sobre un fondo neutro gris oscuro #222. App "AlquiLibre", pantalla de Inicio.

Cabecera (28%): banner ilustrado con una calle de departamentos y una casa a la derecha, y cielo en degradado azul profundo #1E3A8A a celeste #0EA5E9. A la izquierda, un avatar circular con la inicial "L", el texto "Buenos días" y debajo "Luis" en blanco y negrita. A la derecha, dos botones circulares translúcidos (campana y salir). Termina en una curva #F1F5F9 con una línea fina verde esmeralda.

Encima de la curva, una tarjeta blanca grande con esquinas de 24 px y sombra suave: un ícono de la app pequeño, el título "Cobrado en diciembre", el monto "Bs 4.850" grande en azul pizarra, una barra de progreso verde esmeralda al 80% y dos chips: "Pendiente Bs 1.200" (ámbar) y "Morosos 2" (rojo).

Debajo, el título de sección "Accesos rápidos" con una barra vertical verde a la izquierda y tres tarjetas cuadradas blancas con un ícono blanco dentro de un cuadrado redondeado con degradado azul: "Registrar pago", "Nuevo inquilino" y "Recibos".

Luego, la sección "Próximos vencimientos" con dos filas: "Depto 3B · vence en 3 días" con chip ámbar y "Cuarto 5 · vencido" con chip rojo.

Barra inferior blanca con sombra hacia arriba y 5 pestañas con ícono y texto: Inicio (activa, en azul #2563EB con píldora celeste clara), Propiedades, Cobrar, Inquilinos y Ajustes.

Fondo #F1F5F9. Todos los textos en español y sin faltas. Sin marcas de agua.
```

---

## 12. Catálogo de tipos de propiedad

- **Archivos:** `assets/images/tipos/tipo-*.png`
- **Generación:** 1024×1024 · **Final:** 512×512 · **Fondo:** **transparente**
- **Uso:** catálogo de tipos al crear o editar una propiedad (`propiedad-form`), miniatura de cada propiedad en la lista y cabecera del detalle. Se muestran entre 56 y 140 px.

Todas de la misma familia: misma cámara isométrica, mismo tamaño aparente, misma luz.

```
Ilustración 3D isométrica estilo «clay» pulido (render suave, bordes redondeados, materiales mate con brillos leves), para el catálogo de una app de alquileres. Una sola pieza centrada sobre una pequeña base redonda de césped o vereda clara, con sombra suave debajo.

Objeto: {OBJETO}

Paleta: blancos cálidos, celeste #0EA5E9, azul #2563EB, azul profundo #1E3A8A en techos y detalles, verde esmeralda #10B981 en plantas, y toques mínimos ámbar #F59E0B en luces de ventanas.

Cámara isométrica desde arriba a la izquierda, luz de estudio suave. La pieza ocupa el 75% del lienzo con margen parejo. Fondo completamente transparente (PNG con alfa). Sin texto, sin letras, sin números, sin carteles legibles, sin logos ni marcas, sin personas.
```

| Archivo | Tipo | `{OBJETO}` |
|---|---|---|
| `tipo-departamento.png` | Departamento | un edificio de departamentos moderno de 4 pisos con balcones de vidrio y plantas en los balcones |
| `tipo-casa.png` | Casa | una casa moderna de dos plantas con techo a dos aguas azul, puerta azul y un pequeño jardín con un árbol |
| `tipo-cuarto.png` | Cuarto | una habitación abierta en corte (como una caja sin una pared) con una cama individual, un escritorio pequeño, una ventana y una lámpara |
| `tipo-local.png` | Local comercial | un local comercial a la calle con vidriera grande, toldo azul y celeste a rayas y un cartel colgante en blanco sin texto |
| `tipo-oficina.png` | Oficina | un bloque pequeño de oficinas de vidrio de dos pisos con escritorios visibles a través de las ventanas y una planta en la entrada |
| `tipo-garaje.png` | Garaje o parqueo | un garaje techado con portón levadizo celeste medio abierto y un auto compacto genérico (sin marca) asomando |

---

## 13. Bienvenida guiada y estados vacíos nuevos

### Bienvenida (onboarding de 3 pasos)

- **Archivos:** `assets/images/ilustraciones/onboarding-1.png`, `onboarding-2.png`, `onboarding-3.png`
- **Generación:** 1536×1024 · **Final:** 960×640 · **Fondo:** **transparente**
- **Uso:** `app/bienvenida.tsx` (se muestran a todo el ancho, hasta 420 px de alto).

```
Ilustración 3D isométrica estilo «clay» pulido (render suave, bordes redondeados, materiales mate con brillos leves) para la bienvenida de una app de alquileres. Escena: {ESCENA}

Paleta: blancos cálidos, celeste #0EA5E9, azul #2563EB, azul profundo #1E3A8A, verde esmeralda #10B981 como acento y toques mínimos ámbar #F59E0B. Composición centrada con margen parejo, que se lea bien en un teléfono. Fondo completamente transparente (PNG con alfa). Sin texto, sin letras, sin números, sin logos ni marcas, sin rostros detallados.
```

| Archivo | Paso | `{ESCENA}` |
|---|---|---|
| `onboarding-1.png` | Tus propiedades e inquilinos | un pequeño barrio de tres edificios (departamentos, casa y local) con una llave grande flotando sobre ellos |
| `onboarding-2.png` | Cobra y entrega recibos | una mano estilizada sin rasgos que entrega un recibo de papel con borde en zigzag y un sello con check verde, junto a monedas apiladas y un teléfono |
| `onboarding-3.png` | Avisos y estadísticas | un teléfono con una campana de notificación y un gráfico de barras ascendentes que sale de la pantalla, con un calendario pequeño al lado |

### Estados vacíos nuevos

Misma plantilla de la sección 8 (final 640×640, fondo transparente).

| Archivo | Pantalla | `{ESCENA}` |
|---|---|---|
| `vacio-notificaciones.png` | Notificaciones sin avisos (`app/(app)/notificaciones.tsx`) | una campana azul en reposo con un pequeño check verde y dos ondas suaves a los lados |
| `vacio-favoritos.png` | Favoritos sin elementos (`app/(app)/favoritos.tsx`) | una estrella grande celeste sobre una tarjeta de propiedad en blanco con una pequeña casa dibujada |
| `vacio-ayuda.png` | Ayuda sin reclamos (`app/(app)/ayuda.tsx`) | un globo de conversación azul con un signo de pregunta celeste y un salvavidas pequeño al lado |

---

## Lista de control al recibir las imágenes

- [ ] Los colores coinciden con la paleta: azules, celestes y verde esmeralda solo como acento.
- [ ] Las imágenes de la app no tienen texto, logos reales ni marcas de agua.
- [ ] Las zonas libres (izquierda de las cabeceras, centro del pie) están despejadas.
- [ ] Las curvas inferiores terminan en `#F1F5F9` o en blanco, según la imagen.
- [ ] Los PNG transparentes (adaptive, vacíos, recibo) tienen el fondo realmente transparente.
- [ ] Cada archivo pesa menos de 500 KB.
- [ ] Los 9 estados vacíos se ven de la misma familia, y los 6 tipos de propiedad también.
- [ ] Hay un commit por cada imagen añadida o reemplazada, y otro por cada cambio de código que la use.
