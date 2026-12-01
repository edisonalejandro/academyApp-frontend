# Imágenes de la landing

Estado de cada imagen de la home (`src/app/features/home`) y prompts para
generar reemplazos con Higgsfield.

## Qué hay hoy

| Uso | Archivo | Origen |
|---|---|---|
| Hero (video) | `public/assets/videos/hero-{desktop,mobile}.{av1,hevc,h264}.mp4` | Clase real (master 4K en `media-originals/`, tramo 4,0–35,5 s) |
| Póster del hero | `public/assets/images/landing/hero-poster-{desktop,mobile}.avif` | Primer fotograma de cada versión |
| Camino 01, "Primer paso" | `public/assets/images/clase_salsa.avif` | Foto existente del sitio |
| Camino 02, "El ritmo" | `public/assets/images/salsa.avif` | Foto existente del sitio |
| Camino 03, "En pareja" | `public/assets/images/landing/camino-pareja.avif` | Fotograma del video de clase (t = 31 s) |
| Camino 04, "La pista" | `public/assets/images/landing/camino-pista.avif` | Fotograma del video de clase (t = 12 s) |
| Quién te enseña | `public/assets/images/profesor_AdrianMaturana.avif` | Foto real de Adrián |
| Comunidad | `public/assets/images/instagram/*.avif` | Posts de Instagram |

## Recomendación antes de generar

Es una academia real. Usa IA **solo para ambientes y detalles** (sala, luces,
zapatos, piso, manos). **No generes "alumnos" ni caras**: quien llegue a clases
esperará ver a esas personas. Lo mejor sigue siendo una sesión de fotos de una
clase real. Si la hacen, reemplaza directamente los archivos de la tabla.

Candidatas a reemplazo: **Camino 01 y 02**, porque no está claro si son fotos
de la academia.

## Estilo común (pegar al final de cada prompt)

> Fotografía documental nocturna dentro de un salón de baile con piso de baldosas
> blancas y negras en damero y techo de vidrio con estructura metálica, luces
> cálidas tipo ampolleta y acentos de neón tenues. Paleta dominada por negro
> profundo, verde botella y reflejos dorados. Lente 35 mm, f/1.8, grano fino de
> película, contraste suave, sin texto, sin logos, sin marcas de agua. Formato
> vertical 4:5, 2000 × 2500 px.

## Prompts

### Camino 01, "Primer paso": `public/assets/images/landing/camino-primer-paso.avif`

> Primer plano a la altura del piso: dos pies con zapatillas urbanas dan su primer
> paso de salsa sobre el damero blanco y negro, un pie adelantado y el otro en su
> lugar; detrás, desenfocadas, las piernas de otros alumnos en fila. Sensación de
> comienzo, luz cálida que entra desde arriba. + estilo común

### Camino 02, "El ritmo": `public/assets/images/landing/camino-ritmo.avif`

> Detalle de una mano marcando el tiempo con chasquidos junto a un parlante
> pequeño sobre una banca de madera, al fondo la sala de baile desenfocada con
> ampolletas cálidas formando bokeh. Momento de escuchar antes de bailar. +
> estilo común

### Opcional, OG / redes: `public/og-landing.jpg` (1200 × 630, horizontal)

> Vista amplia del salón de baile vacío al anochecer, piso en damero brillante
> reflejando las luces del techo de vidrio, una sola silueta en contraluz
> ensayando un giro al centro. Espacio libre a la izquierda para el título. +
> estilo común (cambiar a formato horizontal 1200 × 630)

## Cómo conectarlas

1. Exporta en AVIF (o JPG si no tienes AVIF) con el nombre indicado.
2. Cambia la ruta `image` de la escena en
   `src/app/features/home/sections/journey/journey.component.ts` y ajusta su `alt`.
3. Para el OG, actualiza `og:image` y `twitter:image` en `src/index.html`.

## Cómo se generó el video del hero

Desde `media-originals/assets/videos/video-clase-Adrian2.mov` (2160×3840, 60 fps):

- Tramo `-ss 4.0 -to 35.5` (sin el título inicial ni la placa final del logo).
- Filtro común: `hqdn3d=2:1.5:6:4.5`, 30 fps.
- Desktop: `crop=2160:1350:0:1650` → 1600×1000 (zona visible en pantallas horizontales).
- Móvil: cuadro completo → 900×1600.
- AV1: `libsvtav1 -preset 4 -b:v 1700k` (desktop) / `1100k` (móvil) `-svtav1-params rc=1`, audio Opus 64k.
- HEVC: `libx265 -preset slow -b:v 1800k` / `1150k` `-tag:v hvc1`, audio AAC 96k.
- H.264: `libx264 -preset slow -tune film -crf 24 -maxrate 2800k` / `-crf 26 -maxrate 1400k`, audio AAC 96k.
