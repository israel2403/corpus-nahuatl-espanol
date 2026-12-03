(function () {
  'use strict';

  const CNE = (window.CNE = window.CNE || {});

  const NAMES = {
    admin: 'Dr. Emilio Arcos Morales',
    specialist: 'Dra. Xóchitl Morales',
    collaborator: 'COL-ZON-108'
  };

  const variants = [
    { id: 'zongolica', name: 'Sierra de Zongolica', short: 'Zongolica', color: '#064223', target: 849 },
    { id: 'central', name: 'Náhuatl Central', short: 'Central', color: '#70a87e', target: 212 },
    { id: 'huasteca', name: 'Huasteca Veracruzana', short: 'Huasteca', color: '#ffdcc3', target: 137 },
    { id: 'unspecified', name: 'No especificada', short: 'No especificada', color: '#d9e3f6', target: 50 }
  ];

  const categories = [
    'Catálogo Botánico Regional',
    'Pragmática y Cortesía',
    'Gramática Estructural',
    'Ciclo Agrícola Comunitario',
    'Geografía y Nombres de Lugar',
    'Parentesco y Organización Social',
    'Medicina Tradicional',
    'Cosmología y Ritual',
    'Fauna y Territorio',
    'Oficios y Tecnología',
    'Alimentos y Cocina',
    'Variación Dialectal'
  ];

  const labelDefs = [
    ['flora-sierra', 'Catálogo Botánico Regional', 'Nombres de plantas, árboles y usos botánicos de la Sierra de Zongolica.', 'Dra. Xóchitl Morales', 'Activa', 142],
    ['plantas-sierra', 'Catálogo Botánico Regional', 'Variante redundante de nombres botánicos de la sierra.', 'Mtra. Citlali Tlacuilo', 'Activa', 18],
    ['saludos-formales', 'Pragmática y Cortesía', 'Fórmulas de saludo y despedida en contextos comunitarios.', 'Mtro. E. Cuamatzi', 'Activa', 98],
    ['verbos-movimiento', 'Gramática Estructural', 'Verbos de desplazamiento, dirección y trayectoria.', 'Dr. Emilio Arcos Morales', 'Activa', 230],
    ['rituales-agricolas', 'Ciclo Agrícola Comunitario', 'Prácticas, secuencias y nombres del ciclo milpero.', 'Lic. Lucía Tepole', 'Activa', 64],
    ['toponimia-zongolica', 'Geografía y Nombres de Lugar', 'Topónimos de comunidades, cerros, ríos y parcelas.', 'Dr. Emilio Arcos Morales', 'Activa', 115],
    ['saludos', 'Pragmática y Cortesía', 'Etiqueta breve de saludo; candidata a fusión.', 'Mtro. E. Cuamatzi', 'Activa', 7],
    ['toponimos', 'Geografía y Nombres de Lugar', 'Etiqueta genérica sin clasificación dialectal.', 'Sin custodio', 'Activa', 22],
    ['parentesco', 'Parentesco y Organización Social', 'Términos de filiación, alianza y organización doméstica.', 'Dra. Lucía Cuauhtle', 'Activa', 76],
    ['medicina-herbaria', 'Medicina Tradicional', 'Remedios, padecimientos y preparaciones herbolarias.', 'Dra. Xóchitl Morales', 'Activa', 54],
    ['cosmologia', 'Cosmología y Ritual', 'Relatos de origen, entidades y nociones del mundo.', 'Dr. Tizoc Hernández Gómez', 'Activa', 83],
    ['fauna-local', 'Fauna y Territorio', 'Aves, mamíferos, insectos y su hábitat.', 'Mtra. Citlali Tlacuilo', 'Activa', 61],
    ['oficios', 'Oficios y Tecnología', 'Herramientas, técnicas y nombres de oficios.', 'Mtro. Tlacaélel Ramos', 'Activa', 47],
    ['alimentos', 'Alimentos y Cocina', 'Ingredientes, platillos y procesos de preparación.', 'Lic. Yatzil Galeana', 'Activa', 69],
    ['variacion-dialectal', 'Variación Dialectal', 'Marcas de variación y equivalencias entre comunidades.', 'Dra. Elena Morales Solís', 'Activa', 91],
    ['verbos-estado', 'Gramática Estructural', 'Estados, cualidades y cambios de estado.', 'Dr. Carlos Romero Méndez', 'Activa', 52],
    ['particulas', 'Gramática Estructural', 'Partículas discursivas y marcadores evidenciales.', 'Dr. Tizoc Hernández Gómez', 'Activa', 44],
    ['numeracion', 'Gramática Estructural', 'Numerales, clasificadores y conteo tradicional.', 'Mtro. Tlacaélel Ramos', 'Activa', 33],
    ['pronombres', 'Gramática Estructural', 'Pronombres, deícticos y referencia personal.', 'Dra. Lucía Cuauhtle', 'Activa', 38],
    ['posesion', 'Gramática Estructural', 'Marcas de posesión y relaciones de pertenencia.', 'Prof. Marcos Hernández', 'Activa', 41],
    ['color', 'Cosmología y Ritual', 'Términos cromáticos y simbolismo del color.', 'Mtra. Xóchitl Guzmán', 'Activa', 26],
    ['musica', 'Cosmología y Ritual', 'Cantos, instrumentos y prácticas sonoras.', 'Lic. Yatzil Galeana', 'Activa', 29],
    ['tejido', 'Oficios y Tecnología', 'Fibras, telares, diseños y técnicas textiles.', 'Mtra. Citlali Tlacuilo', 'Activa', 57],
    ['ceramica', 'Oficios y Tecnología', 'Alfarería, hornos, arcillas y formas.', 'Mtro. E. Cuamatzi', 'Activa', 31],
    ['milpa', 'Ciclo Agrícola Comunitario', 'Maíz, milpa y labores asociadas.', 'Lic. Lucía Tepole', 'Activa', 88],
    ['cafe', 'Ciclo Agrícola Comunitario', 'Cultivo, beneficio y comercio del café.', 'Dra. Xóchitl Morales', 'Activa', 36],
    ['rio', 'Fauna y Territorio', 'Ríos, manantiales, cuencas y vida acuática.', 'Dra. Elena Morales Solís', 'Activa', 49],
    ['cerro', 'Geografía y Nombres de Lugar', 'Cerros, laderas y accidentes topográficos.', 'Dr. Emilio Arcos Morales', 'Activa', 73],
    ['casa', 'Parentesco y Organización Social', 'Vivienda, patio, cocina y espacios domésticos.', 'Dra. Lucía Cuauhtle', 'Activa', 45],
    ['trabajo-comunal', 'Parentesco y Organización Social', 'Faena, asamblea y reciprocidad comunitaria.', 'Lic. Yatzil Galeana', 'Activa', 39],
    ['enfermedad', 'Medicina Tradicional', 'Nombres de padecimientos y síntomas.', 'Dra. Xóchitl Morales', 'Activa', 42],
    ['ritual-cura', 'Medicina Tradicional', 'Prácticas de curación y especialistas rituales.', 'Dr. Tizoc Hernández Gómez', 'Activa', 28],
    ['muertos', 'Cosmología y Ritual', 'Prácticas, nombres y relatos sobre difuntos.', 'Mtra. Xóchitl Guzmán', 'Activa', 34],
    ['sueños', 'Cosmología y Ritual', 'Relatos oníricos y su interpretación.', 'Dra. Elena Morales Solís', 'Activa', 19],
    ['aves', 'Fauna y Territorio', 'Nombres y conductas de aves locales.', 'Mtra. Citlali Tlacuilo', 'Activa', 63],
    ['mamiferos', 'Fauna y Territorio', 'Mamíferos y sus nombres de uso local.', 'Prof. Marcos Hernández', 'Activa', 27],
    ['insectos', 'Fauna y Territorio', 'Insectos, larvas y nombres de uso cotidiano.', 'Mtro. Tlacaélel Ramos', 'Activa', 25],
    ['pesca', 'Fauna y Territorio', 'Peces, artes y prácticas de pesca.', 'Dr. Carlos Romero Méndez', 'Activa', 23],
    ['lluvia', 'Cosmología y Ritual', 'Lluvia, sequía, vientos y ciclos climáticos.', 'Lic. Yatzil Galeana', 'Activa', 37],
    ['fuego', 'Cosmología y Ritual', 'Fuego, hogueras, humo y prácticas asociadas.', 'Dr. Tizoc Hernández Gómez', 'Activa', 32],
    ['agua', 'Fauna y Territorio', 'Agua, cuerpos de agua y usos comunitarios.', 'Dra. Xóchitl Morales', 'Activa', 58],
    ['tierra', 'Ciclo Agrícola Comunitario', 'Suelos, parcelas y labranza.', 'Lic. Lucía Tepole', 'Activa', 46],
    ['vestimenta', 'Oficios y Tecnología', 'Prendas, materiales y formas de vestir.', 'Mtra. Citlali Tlacuilo', 'Activa', 35],
    ['fiesta', 'Cosmología y Ritual', 'Fiestas, mayordomías y calendario ceremonial.', 'Dr. Emilio Arcos Morales', 'Activa', 54],
    ['comercio', 'Oficios y Tecnología', 'Mercados, trueque y transacciones.', 'Mtro. Tlacaélel Ramos', 'Activa', 40],
    ['camino', 'Geografía y Nombres de Lugar', 'Caminos, veredas y rutas de movilidad.', 'Dr. Carlos Romero Méndez', 'Activa', 43],
    ['limites', 'Geografía y Nombres de Lugar', 'Linderos, mojoneras y disputas territoriales.', 'Dra. Elena Morales Solís', 'Activa', 21],
    ['arboles', 'Catálogo Botánico Regional', 'Árboles maderables y no maderables.', 'Dra. Xóchitl Morales', 'Activa', 67],
    ['semillas', 'Ciclo Agrícola Comunitario', 'Semillas, almacenamiento y selección.', 'Lic. Lucía Tepole', 'Activa', 30],
    ['raices', 'Catálogo Botánico Regional', 'Raíces, tubérculos y usos alimentarios.', 'Mtra. Citlali Tlacuilo', 'Activa', 24],
    ['arhaismo-ritual', 'Cosmología y Ritual', 'Formas rituales en desuso; revisar antes de reactivar.', 'Dr. Tizoc Hernández Gómez', 'En desuso', 12],
    ['variante-mixta', 'Variación Dialectal', 'Etiqueta transitoria de variedades mezcladas.', 'Dra. Elena Morales Solís', 'En desuso', 9],
    ['prestamo-dudoso', 'Variación Dialectal', 'Préstamos cuya adscripción requiere revisión.', 'Sin custodio', 'En desuso', 6]
  ];

  const curatedRecords = [
    {
      id: 'REC-2025-0891', nahuatl: 'Cuauhtla', ipa: '/kʷaːwt͡ɬa/', spanish: 'En el bosque / arboleda',
      type: 'Palabra', variant: 'Sierra de Zongolica', status: 'Aprobado', audio: true, duration: 8,
      tags: ['#flora-sierra', '#toponimia-zongolica'], reviewerId: 'esp-tizoc-0894',
      source: 'Grabación de campo', community: 'Tehuipango', collector: 'Dra. Xóchitl Morales',
      notes: 'Registro validado con hablantes de Tehuipango.'
    },
    {
      id: 'REC-2025-0890', nahuatl: 'Tlazocamati huel miac', ipa: '/t͡ɬasokamati wel miak/', spanish: 'Muchas gracias',
      type: 'Frase', variant: 'Huasteca Veracruzana', status: 'Aprobado', audio: true, duration: 11,
      tags: ['#saludos-formales'], reviewerId: 'esp-guzman',
      source: 'Grabación de campo', community: 'Chicontepec', collector: 'Mtra. Xóchitl Guzmán',
      notes: 'Fórmula de agradecimiento de uso extendido.'
    },
    {
      id: 'REC-2025-0889', nahuatl: 'Xochitl', ipa: '/ʃoːt͡ʃit͡ɬ/', spanish: 'Flor / adorno botánico',
      type: 'Palabra', variant: 'Sierra de Zongolica', status: 'Pendiente', audio: true, duration: 7,
      tags: ['#flora-sierra', '#arboles'], reviewerId: null,
      source: 'Importación INALI', community: 'Astacinga', collector: 'Equipo INALI',
      notes: 'Requiere confirmar la variante de uso ornamental.'
    },
    {
      id: 'REC-2025-0888', nahuatl: 'Ken tinemi?', ipa: '/ken tinemi/', spanish: '¿Cómo estás?',
      type: 'Frase', variant: 'Sierra de Zongolica', status: 'Aprobado', audio: true, duration: 6,
      tags: ['#saludos-formales', '#pronombres'], reviewerId: 'esp-tizoc-0894',
      source: 'Grabación de campo', community: 'Atlahuilco', collector: 'Dra. Xóchitl Morales',
      notes: 'Saludo cotidiano con entonación ascendente.'
    },
    {
      id: 'REC-2025-0887', nahuatl: 'Miac tonalli', ipa: '/miak tonalli/', spanish: 'Mucho sol',
      type: 'Frase', variant: 'No especificada', status: 'Corrección', audio: true, duration: 9,
      tags: ['#lluvia', '#cosmologia'], reviewerId: 'esp-ramos',
      source: 'Grabación de campo', community: 'Mixtla de Altamirano', collector: 'COL-ZON-108',
      notes: 'Se solicita precisar la variante y revisar la transcripción.'
    },
    {
      id: 'REC-2025-0886', nahuatl: 'Popocatepetl', ipa: '/popokaːtepet͡ɬ/', spanish: 'Cerro humeante',
      type: 'Topónimo', variant: 'Náhuatl Central', status: 'Aprobado', audio: true, duration: 10,
      tags: ['#toponimia-zongolica', '#cerro'], reviewerId: 'esp-morales-solis',
      source: 'Archivo CIESAS', community: 'Milpa Alta', collector: 'Dr. Carlos Romero Méndez',
      notes: 'Topónimo documentado en relato de paisaje.'
    },
    {
      id: 'REC-2025-0885', nahuatl: 'Milli', ipa: '/milli/', spanish: 'Milpa',
      type: 'Palabra', variant: 'Huasteca Veracruzana', status: 'Rechazado', audio: false, duration: 0,
      tags: ['#milpa', '#tierra'], reviewerId: 'esp-guzman',
      source: 'Archivo CIESAS', community: 'Huautla', collector: 'Equipo CIESAS',
      notes: 'Muestra corrupta; no cumple criterios de inteligibilidad.'
    },
    {
      id: 'NAH-8402', nahuatl: 'Kualkan titlachixtokej', ipa: '/kwalkan titlat͡ʃiʃtokeh/', spanish: 'Amanecimos despiertos y en plenitud',
      type: 'Frase ritual', variant: 'Huasteca Veracruzana', status: 'Pendiente', audio: true, duration: 14,
      tags: ['#rituales-agricolas', '#saludos-formales'], reviewerId: null,
      source: 'Grabación de campo', community: 'Chicontepec', collector: 'Mtra. Xóchitl Guzmán',
      notes: 'Fórmula ritual de saludo al amanecer; 13 días en cola.'
    },
    {
      id: 'NAH-8395', nahuatl: 'Tletl', ipa: '/tlet͡ɬ/', spanish: 'Fuego sagrado',
      type: 'Palabra', variant: 'Náhuatl Central', status: 'Pendiente', audio: true, duration: 5,
      tags: ['#fuego', '#cosmologia'], reviewerId: null,
      source: 'Grabación de campo', community: 'Milpa Alta', collector: 'COL-HUA-044',
      notes: 'Requiere revisar el valor ritual del término.'
    },
    {
      id: 'NAH-8420', nahuatl: 'Tototl ipan kuahuitl', ipa: '/totot͡ɬ ipan kʷawit͡ɬ/', spanish: 'El pájaro sobre el árbol viejo',
      type: 'Frase', variant: 'Sierra de Zongolica', status: 'Pendiente', audio: true, duration: 12,
      tags: ['#flora-sierra', '#aves'], reviewerId: null,
      source: 'Grabación de campo', community: 'Astacinga', collector: 'Dra. Xóchitl Morales',
      notes: 'Frase elicitada a partir de lámina de aves.'
    },
    {
      id: 'REG-010', nahuatl: 'Kuali tonali', ipa: '/kʷali tonali/', spanish: 'Buenos días',
      type: 'Frase', variant: 'Sierra de Zongolica', status: 'Pendiente', audio: true, duration: 8,
      tags: ['#saludos-formales'], reviewerId: null,
      source: 'App móvil', community: 'Zongolica', collector: 'COL-ZON-108',
      notes: 'Registro proveniente de la app móvil de campo.'
    }
  ];

  const nahuatlWords = [
    'Ameyalli', 'Atlatlacualtiliztli', 'Axolotl', 'Cahuayo', 'Calli', 'Chantli', 'Chilatl', 'Cihuatl',
    'Coatl', 'Cuicatl', 'Cuixtecatl', 'Epatl', 'Iztatl', 'Kuahuitl', 'Kuikatl', 'Mazatl', 'Metztli',
    'Miquiztli', 'Nantli', 'Nemi', 'Nexatl', 'Ocelotl', 'Ohtli', 'Pachtli', 'Papalotl', 'Petlatl',
    'Quetzalli', 'Sacatl', 'Sempoalxochitl', 'Tecolotl', 'Tecomatl', 'Teotl', 'Tepetl', 'Tezcatl',
    'Tlacatl', 'Tlalli', 'Tlaloc', 'Tlapalli', 'Tlatlauhqui', 'Tlaxcalli', 'Tletl', 'Tonali', 'Toptli',
    'Tototl', 'Tzintli', 'Xalli', 'Xihuitl', 'Xochitl', 'Yollotl', 'Yolotl', 'Zacatl', 'Zayolin',
    'Amoxtli', 'Apan', 'Atl', 'Axin', 'Cacamatzin', 'Capulin', 'Cedro', 'Chayotl', 'Chia', 'Copal',
    'Elotl', 'Eztli', 'Huauhtli', 'Ichtli', 'Ixachi', 'Ixtli', 'Jilote', 'Kualli', 'Kuauhtli',
    'Maguey', 'Mecatl', 'Metl', 'Michin', 'Nopal', 'Ocoxal', 'Olotl', 'Pitzotl', 'Quilitl', 'Tecolote',
    'Tejocote', 'Tepozan', 'Tilma', 'Tlacoyo', 'Tlacuache', 'Tlilcoatl', 'Tomatl', 'Xocotl', 'Yoloxochitl'
  ];

  const spanishWords = [
    'Agua de manantial', 'Árbol de sombra', 'Buenos días', 'Camino de la milpa', 'Casa de adobe',
    'Cerro de la cruz', 'Comida ceremonial', 'Corazón de la tierra', 'Cosecha temprana', 'Cuenco de barro',
    'Curación con hierbas', 'El pájaro canta', 'Fuego del hogar', 'Flor de temporada', 'Fuerza comunitaria',
    'Grano de maíz', 'Hermana mayor', 'Hoja de plátano', 'La lluvia llega', 'Luna llena', 'Madre tierra',
    'Mercado del domingo', 'Milpa familiar', 'Montaña alta', 'Niño pequeño', 'Nube de lluvia', 'Olla de barro',
    'Padre anciano', 'Pájaro amarillo', 'Palabra antigua', 'Parcela comunal', 'Piedra del río', 'Planta medicinal',
    'Rama del árbol', 'Raíz comestible', 'Río de la sierra', 'Semilla guardada', 'Sol de mediodía',
    'Tela bordada', 'Tierra fértil', 'Tortilla de maíz', 'Trabajo de la faena', 'Viento del norte',
    'Voz de la abuela', 'Zorro del monte', 'Abeja silvestre', 'Canto de la comunidad', 'Camino viejo'
  ];

  const communities = [
    'Tehuipango', 'Astacinga', 'Atlahuilco', 'Mixtla de Altamirano', 'Chicontepec', 'Huautla',
    'Coxcatlán', 'Milpa Alta', 'Tequila', 'Zongolica', 'San Juan Texhuacán', 'Tlaquilpa'
  ];

  const sources = ['Grabación de campo', 'Importación INALI', 'Donación comunitaria', 'Archivo CIESAS', 'App móvil'];

  const specialistExtras = [
    ['esp-morales-01', 'Dra. Xóchitl Morales', 'INALI', ['Sierra de Zongolica'], 368, 302, 21, 98.1, 2.1, 25],
    ['esp-morales-solis', 'Dra. Elena Morales Solís', 'CIESAS Golfo', ['Náhuatl Central'], 305, 251, 18, 96.2, 4.8, 30],
    ['esp-tlacuilo-8924', 'Mtra. Citlali Tlacuilo', 'Universidad Veracruzana Intercultural', ['Sierra de Zongolica', 'Huasteca Veracruzana'], 420, 351, 27, 97.4, 1.9, 25],
    ['esp-ticotencatl', 'Dr. Témoc Xicoténcatl', 'Escuela Nacional de Antropología', ['Náhuatl Central'], 390, 331, 24, 99.2, 2.6, 30],
    ['esp-galeana', 'Lic. Yatzil Galeana', 'Colectivo Tosepan Titataniske', ['Sierra de Zongolica'], 212, 176, 11, 95.7, 5.2, 15],
    ['esp-cuamatzi', 'Mtro. E. Cuamatzi', 'INALI', ['Náhuatl Central'], 267, 218, 15, 96.8, 3.7, 20],
    ['esp-tepole', 'Lic. Lucía Tepole', 'Unión de Comunidades de Zongolica', ['Sierra de Zongolica'], 188, 151, 12, 94.9, 6.1, 18],
    ['esp-soto', 'Mtra. Malintzin Soto', 'CIESAS Golfo', ['Huasteca Veracruzana'], 301, 246, 20, 97.1, 3.3, 22],
    ['esp-luna', 'Lic. Citlali Luna', 'Museo de Antropología de Xalapa', ['Náhuatl Central'], 142, 116, 9, 95.4, 5.6, 16],
    ['esp-hernandez-c', 'Dr. César Hernández', 'Universidad Veracruzana', ['Sierra de Zongolica'], 221, 181, 14, 96.3, 4.4, 20],
    ['esp-martinez', 'Dra. Aline Martínez', 'INAH Veracruz', ['Huasteca Veracruzana'], 176, 141, 10, 95.1, 4.9, 18],
    ['esp-ramirez', 'Mtro. Óscar Ramírez', 'Instituto de Investigaciones Antropológicas', ['Náhuatl Central'], 258, 211, 16, 97.6, 3.1, 24],
    ['esp-ortega', 'Mtra. Paula Ortega', 'Colectivo de Mujeres Nahuas', ['Sierra de Zongolica'], 149, 121, 9, 96.0, 4.7, 15],
    ['esp-carmona', 'Dr. Julián Carmona', 'UNAM', ['Náhuatl Central'], 311, 259, 19, 98.0, 2.9, 28],
    ['esp-velasco', 'Lic. Ameyalli Velasco', 'INALI', ['Huasteca Veracruzana'], 193, 155, 12, 94.6, 5.8, 18],
    ['esp-chavez', 'Mtro. Néstor Chávez', 'CIESAS Golfo', ['Sierra de Zongolica'], 205, 167, 13, 95.9, 4.2, 20],
    ['esp-tapia', 'Dra. Rosalba Tapia', 'Universidad Veracruzana Intercultural', ['Sierra de Zongolica'], 232, 188, 15, 96.5, 3.9, 22],
    ['esp-bautista', 'Lic. Hugo Bautista', 'Colectivo Tosepan Titataniske', ['Sierra de Zongolica'], 118, 94, 7, 94.1, 6.3, 14],
    ['esp-alvarez', 'Mtra. Ixchel Álvarez', 'Museo de Antropología de Xalapa', ['Huasteca Veracruzana'], 164, 132, 10, 95.2, 5.1, 16],
    ['esp-cruz', 'Dr. Mateo Cruz', 'INAH Veracruz', ['Náhuatl Central'], 283, 235, 17, 97.9, 3.2, 26],
    ['esp-flores', 'Lic. Ximena Flores', 'INPI', ['Huasteca Veracruzana'], 157, 126, 9, 95.6, 5.4, 16],
    ['esp-cordero', 'Mtro. Benito Cordero', 'Unión de Comunidades de Zongolica', ['Sierra de Zongolica'], 134, 107, 8, 94.8, 6.0, 14],
    ['esp-nava', 'Dra. Mariana Nava', 'UNAM', ['Náhuatl Central'], 296, 244, 18, 98.3, 2.7, 28],
    ['esp-cano', 'Lic. Teódulo Cano', 'INPI', ['Huasteca Veracruzana'], 111, 87, 6, 93.9, 6.7, 12],
    ['esp-amezcua', 'Mtra. Nelly Amezcua', 'CIESAS Occidente', ['Náhuatl Central'], 173, 139, 10, 95.3, 5.0, 18],
    ['esp-zarate', 'Dr. Bruno Zárate', 'Instituto de Investigaciones Antropológicas', ['Sierra de Zongolica'], 246, 201, 15, 97.0, 3.8, 24]
  ];

  const fieldSpecialists = [
    {
      id: 'esp-cuauhtle', name: 'Dra. Lucía Cuauhtle', aliases: [], email: 'l.cuauhtle@ciesas.edu.mx',
      affiliation: 'CIESAS Golfo', variants: ['Sierra de Zongolica', 'Náhuatl Central'], status: 'Activo',
      field: true, accredited: true, reviewed: 412, approved: 302, rejected: 38, consensus: 98.4,
      avgResponse: 3.4, limit: 30, pin: '4821', pendingTarget: 34
    },
    {
      id: 'esp-ramos', name: 'Mtro. Tlacaélel Ramos', aliases: [], email: 't.ramos@inali.gob.mx',
      affiliation: 'INALI', variants: ['Sierra de Zongolica'], status: 'Activo',
      field: true, accredited: true, reviewed: 328, approved: 246, rejected: 31, consensus: 97.8,
      avgResponse: 3.8, limit: 25, pin: '7310', pendingTarget: 18
    },
    {
      id: 'esp-guzman', name: 'Mtra. Xóchitl Guzmán', aliases: [], email: 'x.guzman@inali.gob.mx',
      affiliation: 'INALI', variants: ['Huasteca Veracruzana'], status: 'Activo',
      field: true, accredited: true, reviewed: 289, approved: 218, rejected: 28, consensus: 95.2,
      avgResponse: 5.2, limit: 30, pin: '1148', pendingTarget: 22
    },
    {
      id: 'esp-romero', name: 'Dr. Carlos Romero Méndez', aliases: [], email: 'c.romero@ciesas.edu.mx',
      affiliation: 'CIESAS Golfo', variants: ['Náhuatl Central'], status: 'Activo',
      field: true, accredited: true, reviewed: 250, approved: 191, rejected: 24, consensus: 96.1,
      avgResponse: 4.6, limit: 25, pin: '6627', pendingTarget: 12
    },
    {
      id: 'esp-hernandez', name: 'Prof. Marcos Hernández', aliases: [], email: 'm.hernandez@uv.mx',
      affiliation: 'Universidad Veracruzana', variants: ['Sierra de Zongolica'], status: 'Activo',
      field: true, accredited: true, reviewed: 198, approved: 149, rejected: 21, consensus: 94.3,
      avgResponse: 5.3, limit: 30, pin: '9052', pendingTarget: 24
    },
    {
      id: 'esp-tizoc-0894', name: 'Dr. Tizoc Hernández Gómez', aliases: ['Dr. Tizoc Hernández'], email: 'tizoc.hernandez@iia.unam.mx',
      affiliation: 'Instituto de Investigaciones Antropológicas', variants: ['Sierra de Zongolica', 'Náhuatl Central'],
      status: 'Activo', field: true, accredited: true, reviewed: 417, approved: 342, rejected: 29,
      consensus: 96.6, avgResponse: 3.5, limit: 30, pin: '2409', pendingTarget: 28, correctionTarget: 26
    },
    {
      id: 'esp-benitez', name: 'Lic. Joaquín Benítez Toxqui', aliases: [], email: 'j.benitez@corpus.org',
      affiliation: 'Unión de Comunidades de Zongolica', variants: ['Sierra de Zongolica'], status: 'Invitación pendiente',
      field: true, accredited: false, reviewed: 0, approved: 0, rejected: 0, consensus: 0,
      avgResponse: 0, limit: 20, pin: null, pendingTarget: 0
    },
    {
      id: 'esp-anastacio', name: 'Dra. Yolanda Anastacio', aliases: [], email: 'y.anastacio@corpus.org',
      affiliation: 'Colectivo de Mujeres Nahuas', variants: ['Huasteca Veracruzana'], status: 'Invitación pendiente',
      field: true, accredited: false, reviewed: 0, approved: 0, rejected: 0, consensus: 0,
      avgResponse: 0, limit: 20, pin: null, pendingTarget: 0
    }
  ];

  const generatedSpecialists = specialistExtras.map(function (row, index) {
    return {
      id: row[0], name: row[1], aliases: [], email: row[1].toLowerCase().replace(/[^a-záéíóúñ]+/gi, '.').replace(/^\.+|\.+$/g, '') + '@corpus-nahuatl.org',
      affiliation: row[2], variants: row[3], status: index < 22 ? 'Activo' : 'Pausado',
      field: false, accredited: true, reviewed: row[4], approved: row[5], rejected: row[6],
      consensus: row[7], avgResponse: row[8], limit: row[9], pin: String(1000 + index * 137).slice(-4),
      pendingTarget: 0
    };
  });

  const collaborators = [
    ['col-zon-108', 'COL-ZON-108', 'Mixtla de Altamirano, Ver.', 'Sierra de Zongolica', 46, 18, 'Activo', true],
    ['col-hua-044', 'COL-HUA-044', 'Huasteca Veracruzana', 'Huasteca Veracruzana', 22, 9, 'Activo', true],
    ['col-zon-117', 'María de los Ángeles Tepole', 'Atlahuilco, Ver.', 'Sierra de Zongolica', 31, 14, 'Activo', false],
    ['col-zon-121', 'Ana Ximena Ixmatlahua', 'Astacinga, Ver.', 'Sierra de Zongolica', 18, 7, 'Activo', false],
    ['col-hua-052', 'Rufino Martínez Cano', 'Chicontepec, Ver.', 'Huasteca Veracruzana', 27, 12, 'Activo', false],
    ['col-cen-019', 'Elena Sánchez Ruiz', 'Milpa Alta, CDMX', 'Náhuatl Central', 15, 6, 'Activo', false],
    ['col-zon-133', 'Julián Tlaque, hablante de Tehuipango', 'Tehuipango, Ver.', 'Sierra de Zongolica', 12, 4, 'Activo', false],
    ['col-zon-141', 'Rosa Elena Zepahua', 'Tlaquilpa, Ver.', 'Sierra de Zongolica', 24, 10, 'Activo', false],
    ['col-hua-061', 'Ernesto Bautista', 'Coxcatlán, Ver.', 'Huasteca Veracruzana', 9, 3, 'Activo', false],
    ['col-cen-027', 'Mónica Tapia', 'Tequila, Ver.', 'Náhuatl Central', 8, 2, 'Activo', false],
    ['col-zon-152', 'Fidelina Cuauhtle', 'San Juan Texhuacán, Ver.', 'Sierra de Zongolica', 19, 8, 'Activo', false],
    ['col-hua-073', 'Abelardo Nava', 'Huautla, Ver.', 'Huasteca Veracruzana', 7, 3, 'Activo', false]
  ];

  const auditorUsers = [
    ['usr-aud-001', 'Lic. Aurora Medina', 'a.medina@inah.gob.mx', 'Auditor', 'Activo', 'CDMX', [], 0, 0],
    ['usr-aud-002', 'Mtro. Gabino Ríos', 'g.rios@inah.gob.mx', 'Auditor', 'Activo', 'Veracruz', [], 0, 0]
  ];

  function isoDaysAgo(days) {
    return new Date(Date.now() - days * 86400000).toISOString();
  }

  function isoMinutesAgo(minutes) {
    return new Date(Date.now() - minutes * 60000).toISOString();
  }

  function slug(value) {
    return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
  }

  function initials(name) {
    return String(name).replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ ]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map(function (word) { return word[0]; }).join('').toUpperCase();
  }

  function pseudoHash(seed) {
    let h1 = 0x811c9dc5;
    let h2 = 0x1000193;
    const text = String(seed);
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      h1 ^= code;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= code + i;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    let out = '';
    for (let i = 0; i < 4; i += 1) {
      h1 = Math.imul(h1 ^ (h1 >>> 13), 0x5bd1e995);
      h2 = Math.imul(h2 ^ (h2 >>> 15), 0x27d4eb2d);
      out += (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
    }
    return out.slice(0, 64);
  }

  function buildRecords() {
    const active = [];
    const archived = [];
    const statusTotal = { Aprobado: 952, Pendiente: 184, Corrección: 198, Rechazado: 86 };
    const curatedCounts = { Aprobado: 0, Pendiente: 0, Corrección: 0, Rechazado: 0 };
    curatedRecords.forEach(function (record) {
      curatedCounts[record.status] += 1;
      active.push(Object.assign({
        archived: false,
        createdAt: isoDaysAgo(8),
        history: [],
        community: 'Zongolica',
        collector: 'Equipo de campo',
        license: 'CC BY-NC 4.0',
        device: 'Grabadora Zoom H5',
        source: 'Grabación de campo'
      }, record, {
        category: record.tags && record.tags[0] ? labelDefs.find(function (label) { return '#' + label[0] === record.tags[0]; })?.[1] || categories[0] : categories[0],
        archived: false,
        createdAt: isoDaysAgo(record.status === 'Pendiente' ? 7 : 22),
        history: []
      }));
    });
    const remaining = {
      Aprobado: statusTotal.Aprobado - 172 - curatedCounts.Aprobado,
      Pendiente: statusTotal.Pendiente - curatedCounts.Pendiente,
      Corrección: statusTotal.Corrección - curatedCounts.Corrección,
      Rechazado: statusTotal.Rechazado - curatedCounts.Rechazado
    };
    const order = [];
    ['Aprobado', 'Pendiente', 'Corrección', 'Rechazado'].forEach(function (status) {
      for (let i = 0; i < remaining[status]; i += 1) order.push(status);
    });
    const variantPlan = [];
    variants.forEach(function (variant) { for (let i = 0; i < variant.target; i += 1) variantPlan.push(variant.name); });
    order.forEach(function (status, index) {
      const seq = index + curatedRecords.length;
      const word = nahuatlWords[index % nahuatlWords.length];
      const spanish = spanishWords[(index * 7) % spanishWords.length];
      const variant = variantPlan[seq % variantPlan.length] || variants[0].name;
      const audio = index % 5 !== 0;
      const category = categories[(index * 5) % categories.length];
      const reviewerPool = ['esp-tizoc-0894', 'esp-morales-01', 'esp-cuauhtle', 'esp-ramos', 'esp-guzman', 'esp-morales-solis', 'esp-tlacuilo-8924'];
      active.push({
        id: 'REC-2025-' + String(1001 + index),
        nahuatl: word,
        ipa: index % 3 === 0 ? '/' + word.toLowerCase().replace(/[^a-záéíóúñ]/g, '') + '/' : '',
        spanish: spanish + (index % 13 === 0 ? ' (variante ' + (index % 4 + 1) + ')' : ''),
        type: ['Palabra', 'Palabra', 'Frase', 'Frase', 'Frase ritual', 'Topónimo'][index % 6],
        category: category,
        variant: variant,
        status: status,
        audio: audio,
        duration: audio ? 5 + (index % 19) : 0,
        tags: [],
        source: sources[index % sources.length],
        community: communities[index % communities.length],
        collector: index % 4 === 0 ? 'COL-ZON-108' : 'Equipo de documentación',
        device: index % 3 === 0 ? 'Grabadora Zoom H5' : 'Teléfono móvil',
        license: index % 5 === 0 ? 'Custodia comunitaria' : 'CC BY-NC 4.0',
        reviewerId: ['Aprobado', 'Rechazado', 'Corrección'].includes(status) ? reviewerPool[index % reviewerPool.length] : null,
        assignedSpecialistId: null,
        notes: status === 'Rechazado' ? 'Muestra insuficiente para dictamen.' : status === 'Corrección' ? 'Se solicita revisar la transcripción y la variante.' : '',
        createdAt: isoDaysAgo(1 + (index * 13) % 240),
        archived: false,
        history: []
      });
    });
    for (let index = 0; index < 172; index += 1) {
      const word = nahuatlWords[(index + 31) % nahuatlWords.length];
      archived.push({
        id: 'ARC-2024-' + String(3001 + index),
        nahuatl: word,
        ipa: '',
        spanish: spanishWords[(index * 3) % spanishWords.length] + ' (archivado)',
        type: index % 4 === 0 ? 'Frase' : 'Palabra',
        category: categories[index % categories.length],
        variant: variants[index % variants.length].name,
        status: 'Aprobado',
        audio: index % 2 === 0,
        duration: index % 2 === 0 ? 5 + (index % 12) : 0,
        tags: [],
        source: 'Archivo histórico',
        community: communities[index % communities.length],
        collector: 'Equipo de archivo',
        device: 'Archivo digitalizado',
        license: 'Uso interno',
        reviewerId: 'esp-tizoc-0894',
        assignedSpecialistId: null,
        notes: 'Registro conservado por política de preservación.',
        createdAt: isoDaysAgo(180 + index),
        archived: true,
        history: []
      });
    }
    const records = active.concat(archived);
    const flora = new Set();
    for (let i = 0; i < 142; i += 1) flora.add(active[i].id);
    const plantas = new Set();
    for (let i = 142; i < 160; i += 1) plantas.add(active[i].id);
    records.forEach(function (record) {
      if (record.archived) return;
      if (flora.has(record.id)) record.tags.push('#flora-sierra');
      if (plantas.has(record.id)) record.tags.push('#plantas-sierra');
    });
    labelDefs.forEach(function (label, labelIndex) {
      const tag = '#' + label[0];
      if (tag === '#flora-sierra' || tag === '#plantas-sierra') return;
      const target = Math.min(label[5], active.length);
      let inserted = 0;
      let cursor = (labelIndex * 37) % active.length;
      let guard = 0;
      while (inserted < target && guard < active.length * 3) {
        const record = active[cursor % active.length];
        if (!record.tags.includes(tag)) {
          record.tags.push(tag);
          inserted += 1;
        }
        cursor += 7;
        guard += 1;
      }
    });
    return { records: records, active: active, archived: archived };
  }

  function buildSpecialists() {
    return fieldSpecialists.concat(generatedSpecialists).map(function (specialist) {
      const pendingTarget = specialist.pendingTarget || 0;
      const correctionTarget = specialist.correctionTarget || 0;
      return Object.assign({}, specialist, {
        initials: initials(specialist.name),
        avatarTone: (specialist.id.length % 4),
        pending: 0,
        corrections: correctionTarget,
        joined: isoDaysAgo(120 + (specialist.id.length * 11) % 700),
        lastActive: specialist.status === 'Invitación pendiente' ? null : isoDaysAgo((specialist.id.length * 3) % 12),
        credential: 'ESP-ZON-' + String(parseInt(String(specialist.id).replace(/\D/g, '').slice(-4) || '894', 10)).padStart(4, '0'),
        credentialIssued: isoDaysAgo(240 + (specialist.id.length * 9) % 400),
        credentialExpires: isoDaysAgo(-180 - (specialist.id.length * 7) % 240),
        aliases: specialist.aliases.slice(),
        history: []
      });
    });
  }

  function buildUsers(specialists) {
    const users = [];
    users.push({
      id: 'adm-arcos-001', name: 'Dr. Emilio Arcos Morales', aliases: ['Dr. Arcos', 'Dr. Emilio Arcos', 'Dr. Arcos Morales'],
      email: 'admin.arcos@inah.gob.mx', role: 'Administrador', status: 'Activo', community: 'CDMX',
      affiliation: 'INAH', variants: [], contributions: { words: 0, phrases: 0 }, specialistId: null,
      protectedIdentity: false, joined: isoDaysAgo(720), lastActive: isoMinutesAgo(6), activity: []
    });
    users.push({
      id: 'adm-soto-002', name: 'Mtra. Malintzin Soto', aliases: [], email: 'm.soto@inah.gob.mx',
      role: 'Administrador', status: 'Activo', community: 'Veracruz', affiliation: 'INAH',
      variants: [], contributions: { words: 0, phrases: 0 }, specialistId: null,
      protectedIdentity: false, joined: isoDaysAgo(620), lastActive: isoMinutesAgo(48), activity: []
    });
    auditorUsers.forEach(function (row) {
      users.push({
        id: row[0], name: row[1], aliases: [], email: row[2], role: row[3], status: row[4],
        community: row[5], affiliation: 'INAH', variants: [], contributions: { words: 0, phrases: 0 },
        specialistId: null, protectedIdentity: false, joined: isoDaysAgo(410), lastActive: isoDaysAgo(2), activity: []
      });
    });
    specialists.forEach(function (specialist) {
      const userId = 'usr-' + specialist.id.replace(/^esp-/, '');
      const status = specialist.status === 'Invitación pendiente' ? 'Invitación pendiente' : 'Activo';
      users.push({
        id: userId, name: specialist.name, aliases: specialist.aliases, email: specialist.email,
        role: 'Especialista', status: status, community: specialist.variants[0] || 'Nacional',
        affiliation: specialist.affiliation, variants: specialist.variants.slice(), contributions: { words: 0, phrases: 0 },
        specialistId: specialist.id, protectedIdentity: false, joined: specialist.joined,
        lastActive: specialist.lastActive || null, activity: []
      });
    });
    collaborators.forEach(function (row, index) {
      users.push({
        id: row[0], name: row[1], aliases: [], email: slug(row[1]) + '@nahuatl-corpus.org',
        role: 'Colaborador', status: row[6], community: row[2], affiliation: 'Comunidad',
        variants: [row[3]], contributions: { words: row[4], phrases: row[5] },
        specialistId: null, protectedIdentity: row[7], joined: isoDaysAgo(80 + index * 17),
        lastActive: isoDaysAgo(index % 11), activity: []
      });
    });
    const collaboratorNames = [
      'Alejandra Nopal', 'Bernardo Tzontecomatl', 'Cecilia Atolmatl', 'Damián Cuatecontzi', 'Elisa Xochicale',
      'Fabián Tecuapetla', 'Graciela Ahuactzin', 'Héctor Tlahuice', 'Inés Cuamatzin', 'Jorge Acamapichtli',
      'Karla Xilotl', 'Luis Tepalcatl', 'Marta Coatl', 'Nicolás Xicoténcatl', 'Olga Tepox', 'Pablo Itzcoatl',
      'Quetzalli Naranjo', 'Ramiro Cholula', 'Sofía Tlahuel', 'Tomás Xocoyotl', 'Ursula Cuetzpal',
      'Víctor Tlamani', 'Wendy Ocelotl', 'Ximena Tepeyac', 'Yolanda Tlacomulco', 'Zaira Mixcoatl'
    ];
    while (users.length < 142) {
      const index = users.length - 50;
      const name = collaboratorNames[index % collaboratorNames.length] + ' ' + (Math.floor(index / collaboratorNames.length) + 1);
      const active = false;
      users.push({
        id: 'usr-col-' + String(200 + index), name: name, aliases: [], email: slug(name) + '@nahuatl-corpus.org',
        role: 'Colaborador', status: active ? 'Activo' : index % 9 === 0 ? 'Suspendido' : index % 5 === 0 ? 'Invitación pendiente' : 'Inactivo',
        community: communities[index % communities.length], affiliation: 'Comunidad',
        variants: [variants[index % 3].name], contributions: { words: (index * 7) % 38, phrases: (index * 3) % 14 },
        specialistId: null, protectedIdentity: index % 7 === 0, joined: isoDaysAgo(30 + index * 4),
        lastActive: active ? isoDaysAgo(index % 6) : isoDaysAgo(20 + (index % 90)), activity: []
      });
    }
    return users;
  }

  function makeHistoryFor(specialist, records) {
    const decisions = ['Aprobado', 'Aprobado', 'Corrección', 'Aprobado', 'Rechazado'];
    return records.filter(function (record) { return record.reviewerId === specialist.id; }).slice(0, 8).map(function (record, index) {
      return {
        id: 'DIC-' + specialist.credential + '-' + String(index + 1).padStart(3, '0'),
        recordId: record.id,
        nahuatl: record.nahuatl,
        spanish: record.spanish,
        decision: decisions[index % decisions.length],
        date: isoDaysAgo(index + 2),
        variant: record.variant,
        consensus: 90 + (index * 13) % 10
      };
    });
  }

  function buildTasks(records, specialists) {
    const pendingRecords = records.filter(function (record) { return !record.archived && record.status === 'Pendiente'; });
    const correctionRecords = records.filter(function (record) { return !record.archived && record.status === 'Corrección'; });
    const byId = {};
    specialists.forEach(function (specialist) { byId[specialist.id] = specialist; });
    const active = specialists.filter(function (specialist) { return specialist.status === 'Activo'; });
    const tasks = [];
    let taskNo = 1;
    let recordCursor = 0;
    function addTask(record, specialistId, status, ageDays) {
      const task = {
        id: 'VAL-2025-' + String(4000 + taskNo),
        recordId: record.id,
        specialistId: specialistId,
        status: status,
        ageDays: ageDays,
        priority: ageDays >= 10 ? 'Alta' : ageDays >= 6 ? 'Media' : 'Normal',
        requestedAt: isoDaysAgo(ageDays),
        note: status === 'Corrección' ? 'Corrección solicitada por el revisor.' : 'Pendiente de dictamen lingüístico.',
        flag: ageDays >= 10
      };
      taskNo += 1;
      record.assignedSpecialistId = specialistId;
      tasks.push(task);
    }
    const fieldTargets = [
      ['esp-cuauhtle', 34], ['esp-ramos', 18], ['esp-guzman', 22], ['esp-romero', 12],
      ['esp-hernandez', 24], ['esp-tizoc-0894', 28]
    ];
    for (let i = 0; i < 18 && recordCursor < pendingRecords.length; i += 1) {
      addTask(pendingRecords[recordCursor], null, 'Pendiente', 11 + (i % 9));
      recordCursor += 1;
    }
    fieldTargets.forEach(function (row) {
      const specialist = byId[row[0]];
      for (let i = 0; i < row[1] && recordCursor < pendingRecords.length; i += 1) {
        addTask(pendingRecords[recordCursor], specialist.id, 'Pendiente', 2 + ((recordCursor + i) % 15));
        specialist.pending = (specialist.pending || 0) + 1;
        recordCursor += 1;
      }
    });
    const nonField = ['esp-morales-01', 'esp-tlacuilo-8924', 'esp-morales-solis', 'esp-ticotencatl', 'esp-galeana'];
    let extraIndex = 0;
    while (recordCursor < pendingRecords.length) {
      const target = nonField[extraIndex % nonField.length];
      addTask(pendingRecords[recordCursor], target, 'Pendiente', 1 + (recordCursor % 18));
      recordCursor += 1;
      extraIndex += 1;
    }
    correctionRecords.forEach(function (record, index) {
      let specialistId;
      if (index < 26) specialistId = 'esp-tizoc-0894';
      else specialistId = active[(index * 5) % active.length].id;
      addTask(record, specialistId, 'Corrección', index < 58 ? 10 + (index % 10) : 1 + (index % 9));
    });
    return tasks;
  }

  function buildBatches() {
    const rows = [
      ['IMP-2025-001', 'Compendio Lingüístico Zongolica 2018', 'Universidad Veracruzana Intercultural', 'CC BY-NC 4.0', 'Texto sin audio', 'Sierra de Zongolica', 850, 30, 'Completado', '2025-02-24', true],
      ['IMP-2025-002', 'Archivo Fonológico Huasteca Hidalguense', 'CIESAS Golfo', 'Dominio Público (INAH)', 'Mixto texto + WAV', 'Huasteca Veracruzana', 1420, 2, 'Completado', '2025-02-18', true],
      ['IMP-2025-003', 'Vocabulario Botánico de Cuetzalan', 'Colectivo Tosepan Titataniske', 'Custodia Comunitaria', 'Texto sin audio', 'Sierra de Zongolica', 340, 28, 'Completado con advertencias', '2025-02-05', true],
      ['IMP-2024-089', 'Narraciones Orales de Milpa Alta (1975)', 'UNAM', 'CC BY-SA 4.0', 'Mixto texto + WAV', 'Náhuatl Central', 510, 0, 'Completado', '2024-12-12', true],
      ['IMP-2025-004', 'Corpus de saludos comunitarios', 'INALI', 'CC BY-NC 4.0', 'Texto sin audio', 'Sierra de Zongolica', 620, 22, 'Completado', '2025-01-29', true],
      ['IMP-2025-005', 'Narraciones de Chicontepec', 'CIESAS Golfo', 'Dominio Público (INAH)', 'Mixto texto + WAV', 'Huasteca Veracruzana', 480, 8, 'En validación', '2025-01-21', false],
      ['IMP-2025-006', 'Vocabulario agrícola de Astacinga', 'Unión de Comunidades de Zongolica', 'Custodia Comunitaria', 'Texto sin audio', 'Sierra de Zongolica', 390, 31, 'Completado con advertencias', '2024-12-20', false],
      ['IMP-2024-007', 'Toponimia del Valle de Tehuacán', 'BUAP', 'CC BY 4.0', 'Texto sin audio', 'Náhuatl Central', 710, 12, 'Completado', '2024-11-15', false],
      ['IMP-2024-008', 'Cantos rituales de la Huasteca', 'Museo de Antropología de Xalapa', 'CC BY-NC-SA 4.0', 'Mixto texto + WAV', 'Huasteca Veracruzana', 310, 19, 'Completado', '2024-10-09', false],
      ['IMP-2024-009', 'Léxico de oficios de Zongolica', 'Universidad Veracruzana', 'CC BY-NC 4.0', 'Texto sin audio', 'Sierra de Zongolica', 540, 24, 'Completado', '2024-09-23', false],
      ['IMP-2024-010', 'Narraciones de Coxcatlán', 'CIESAS Golfo', 'Dominio Público (INAH)', 'Mixto texto + WAV', 'Huasteca Veracruzana', 460, 10, 'Completado', '2024-08-18', false],
      ['IMP-2024-011', 'Herbario lingüístico de Tehuipango', 'Colectivo de Mujeres Nahuas', 'Custodia Comunitaria', 'Texto sin audio', 'Sierra de Zongolica', 580, 7, 'Completado', '2024-07-02', false],
      ['IMP-2024-012', 'Corpus oral de Milpa Alta', 'UNAM', 'CC BY-SA 4.0', 'Mixto texto + WAV', 'Náhuatl Central', 650, 20, 'Completado', '2024-06-14', false],
      ['IMP-2024-013', 'Voces del norte de Veracruz', 'INPI', 'CC BY-NC 4.0', 'Mixto texto + WAV', 'Huasteca Veracruzana', 552, 107, 'Completado con advertencias', '2024-05-28', false]
    ];
    return rows.map(function (row, index) {
      const omitted = row[7];
      const imported = row[6] - omitted;
      return {
        id: row[0], source: row[1], institution: row[2], license: row[3], content: row[4],
        variant: row[5], records: row[6], omitted: omitted, imported: imported, status: row[8],
        date: row[9], current: row[10], createdOrder: index,
        hash: pseudoHash(row[0] + row[1]), schema: 'https://nahuatl-corpus.org/schema/import-v2.jsonld',
        anomalies: omitted > 20 ? ['28 registros sin campo de variante', '12 encabezados duplicados'] : omitted > 0 ? ['2 registros con audio faltante'] : []
      };
    });
  }

  function buildAudit(users) {
    const events = [];
    const actors = [
      ['adm-arcos-001', 'Dr. Emilio Arcos Morales', 'Administrador General'],
      ['adm-soto-002', 'Mtra. Malintzin Soto', 'Administrador'],
      ['esp-tizoc-0894', 'Dr. Tizoc Hernández Gómez', 'Especialista'],
      ['esp-morales-01', 'Dra. Xóchitl Morales', 'Especialista'],
      ['esp-tlacuilo-8924', 'Mtra. Citlali Tlacuilo', 'Especialista'],
      ['usr-aud-001', 'Lic. Aurora Medina', 'Auditor'],
      ['pipeline-ingesta', 'Pipeline Ingesta', 'Servicio automatizado']
    ];
    const actorMap = {};
    actors.forEach(function (actor) { actorMap[actor[0]] = actor; });
    let parent = '0'.repeat(64);
    function add(event) {
      const eventId = event.id || 'AUD-' + String(98214 - events.length);
      const timestamp = event.timestamp || isoMinutesAgo(events.length * 3 + 5);
      const actor = actorMap[event.actorId] || actorMap['adm-arcos-001'];
      const record = {
        id: eventId,
        timestamp: timestamp,
        actorId: actor[0],
        actorName: event.actorName || actor[1],
        actorRole: event.actorRole || actor[2],
        category: event.category,
        action: event.action,
        entity: event.entity,
        entityType: event.entityType || 'Registro',
        result: event.result || 'Completado',
        justification: event.justification || 'Acción registrada por el flujo de administración.',
        before: event.before || null,
        after: event.after || null,
        hash: '',
        parentHash: parent
      };
      record.hash = pseudoHash(record.id + record.timestamp + record.action + parent);
      parent = record.hash;
      events.push(record);
    }
    add({
      id: 'AUD-98214', timestamp: isoMinutesAgo(5), actorId: 'adm-arcos-001',
      category: 'Revocación de rol', action: 'REVOCAR_ROL_ESPECIALISTA',
      entity: 'Dr. Tizoc Hernández Gómez', entityType: 'Especialista', result: 'Completado',
      justification: 'Migración de la carga pendiente y cierre de la acreditación temporal.',
      before: { rol: 'Especialista', estado: 'Activo', pendientes: 28 },
      after: { rol: 'Colaborador', estado: 'Revocado', pendientes: 0 }
    });
    add({
      id: 'AUD-98213', timestamp: isoMinutesAgo(35), actorId: 'adm-soto-002',
      category: 'Dictamen', action: 'APROBAR_REGISTRO_ORAL',
      entity: 'REC-2025-0891 · Tlakatl', entityType: 'Registro', result: 'Aprobado',
      justification: 'Muestra inteligible, transcripción consistente y variante confirmada.',
      before: { estado: 'Pendiente' }, after: { estado: 'Aprobado', revisor: 'Mtra. Malintzin Soto' }
    });
    add({
      id: 'AUD-98212', timestamp: isoMinutesAgo(70), actorId: 'pipeline-ingesta',
      category: 'Importación', action: 'IMPORTACION_LOTE_AUDIO',
      entity: 'BATCH-CHICONT-09 · 120 FLAC', entityType: 'Lote', result: 'Procesados',
      justification: 'Paquete recibido y verificado con suma SHA-256.',
      before: { estado: 'En cola' }, after: { estado: 'Procesado', registros: 120 }
    });
    add({
      id: 'AUD-98211', timestamp: isoMinutesAgo(125), actorId: 'esp-tlacuilo-8924',
      category: 'Fusión de etiquetas', action: 'FUSIONAR_ETIQUETAS',
      entity: '#yauhtli + #pericon', entityType: 'Etiqueta', result: 'Advertencia de colisión',
      justification: 'Se detectaron registros compartidos; se conserva el criterio botánico.',
      before: { origen: '#yauhtli', destino: '#pericon' }, after: { origen: 'En desuso', registros: 0 }
    });
    add({
      id: 'AUD-98210', timestamp: isoMinutesAgo(190), actorId: 'pipeline-ingesta',
      category: 'Seguridad', action: 'FALLO_AUTENTICACION_MFA',
      entity: 'coord_nahuatl@inah.gob.mx', entityType: 'Cuenta', result: 'Rechazado',
      justification: 'Segundo factor inválido; intento bloqueado por política.',
      before: { sesión: 'Pendiente' }, after: { sesión: 'Rechazada' }
    });
    const generatedCategories = [];
    for (let i = 0; i < 17; i += 1) generatedCategories.push('Revocación de rol');
    for (let i = 0; i < 623; i += 1) generatedCategories.push('Dictamen');
    for (let i = 0; i < 3; i += 1) generatedCategories.push('Seguridad');
    while (generatedCategories.length < 3837) {
      const pool = ['Importación', 'Catálogo', 'Configuración', 'Reasignación', 'Exportación', 'Acceso', 'Corrección', 'Etiquetado'];
      generatedCategories.push(pool[generatedCategories.length % pool.length]);
    }
    const actionsByCategory = {
      'Revocación de rol': 'ACTUALIZAR_ROL',
      Dictamen: 'REGISTRAR_DICTAMEN',
      Seguridad: 'VERIFICAR_ACCESO',
      Importación: 'VERIFICAR_LOTE',
      Catálogo: 'ACTUALIZAR_ETIQUETA',
      Configuración: 'GUARDAR_POLITICA',
      Reasignación: 'REASIGNAR_COLA',
      Exportación: 'EXPORTAR_REPORTE',
      Acceso: 'INICIAR_SESION',
      Corrección: 'SOLICITAR_CORRECCION',
      Etiquetado: 'ASIGNAR_ETIQUETA'
    };
    generatedCategories.forEach(function (category, index) {
      const actor = actors[index % actors.length];
      let result = 'Completado';
      if (category === 'Seguridad') result = 'Alerta';
      else if (index % 31 === 0) result = 'Rechazado';
      else if (index % 17 === 0) result = 'Completado con advertencias';
      add({
        timestamp: isoMinutesAgo(200 + index * 0.32),
        actorId: actor[0],
        category: category,
        action: actionsByCategory[category] || 'ACTUALIZAR_ENTIDAD',
        entity: category === 'Dictamen' ? 'REC-2025-' + String(1001 + (index % 1248)) : category === 'Reasignación' ? 'VAL-2025-' + String(4001 + (index % 382)) : 'Entidad de demostración ' + String(100 + index),
        entityType: category === 'Dictamen' ? 'Registro' : category === 'Reasignación' ? 'Validación' : 'Entidad',
        result: result,
        justification: 'Evento generado por la actividad operativa del corpus.'
      });
    });
    return events;
  }

  function seed() {
    const specialists = buildSpecialists();
    const built = buildRecords();
    const users = buildUsers(specialists);
    const tasks = buildTasks(built.records, specialists);
    tasks.forEach(function (task, index) {
      if (index < 84) {
        task.ageDays = 10 + (index % 11);
        task.priority = 'Alta';
        task.flag = true;
      } else {
        task.ageDays = 1 + (index % 9);
        task.priority = task.ageDays >= 6 ? 'Media' : 'Normal';
        task.flag = false;
      }
    });
    const batches = buildBatches();
    const audit = buildAudit(users);
    specialists.forEach(function (specialist) {
      specialist.history = makeHistoryFor(specialist, built.records);
      if (specialist.pendingTarget) specialist.pending = tasks.filter(function (task) { return task.specialistId === specialist.id && task.status === 'Pendiente'; }).length;
      specialist.corrections = tasks.filter(function (task) { return task.specialistId === specialist.id && task.status === 'Corrección'; }).length;
    });
    const labels = labelDefs.map(function (row) {
      return {
        tag: '#' + row[0],
        category: row[1],
        criterion: row[2],
        owner: row[3],
        status: row[4],
        targetCount: row[5],
        mergedInto: null,
        createdAt: isoDaysAgo(80 + row[5] % 300)
      };
    });
    const config = {
      rbac: [
        { id: 'users.manage', label: 'Gestión de usuarios y asignación de especialistas', admin: 'Total', specialist: '—', collaborator: '—' },
        { id: 'specialists.manage', label: 'Gestión de especialistas y acreditaciones', admin: 'Total', specialist: '—', collaborator: '—' },
        { id: 'validation.decide', label: 'Aprobación y rechazo lingüístico', admin: 'Auditoría', specialist: 'Dictamina', collaborator: '—' },
        { id: 'validation.oversee', label: 'Supervisión y reasignación de cola', admin: 'Total', specialist: 'Solicitud', collaborator: '—' },
        { id: 'catalog.manage', label: 'Creación y fusión de etiquetas dialectales', admin: 'Total', specialist: 'Sugerencia', collaborator: '—' },
        { id: 'tags.assign', label: 'Asignación de etiquetas a registros', admin: 'Total', specialist: 'Total', collaborator: '—' },
        { id: 'audio.capture', label: 'Grabación y sincronización de audio', admin: '—', specialist: 'Total', collaborator: 'Total' },
        { id: 'corpus.read', label: 'Lectura del corpus y dictámenes', admin: 'Total', specialist: 'Total', collaborator: '—' },
        { id: 'audit.read', label: 'Consulta de bitácora', admin: 'Total', specialist: 'Propios', collaborator: '—' },
        { id: 'import.manage', label: 'Importaciones y procedencia', admin: 'Total', specialist: '—', collaborator: '—' },
        { id: 'config.manage', label: 'Configuración de plataforma', admin: 'Total', specialist: 'Lectura', collaborator: '—' },
        { id: 'records.create', label: 'Creación de registros', admin: 'Total', specialist: '—', collaborator: '—' }
      ],
      policies: {
        preserveDictamens: true,
        anonymizeCollaborators: true,
        retentionDays: 3650,
        reviewSlaDays: 7,
        specialistMerges: true,
        dualApprovalRevoke: false,
        exportAudit: true,
        allowCorrections: true
      },
      notifications: {
        emailDigest: true,
        criticalAlerts: true,
        digestFrequency: 'Diario',
        agingThreshold: 10,
        notifyReassignments: true,
        notifyImports: true
      },
      services: [
        { name: 'Sincronización de campo', status: 'OK', latency: 84, detail: '4 nodos conectados' },
        { name: 'Pipeline de importación', status: 'OK', latency: 122, detail: 'Cola vacía' },
        { name: 'Verificación SHA-256', status: 'OK', latency: 41, detail: '100% de firmas' },
        { name: 'Respaldo nocturno', status: 'OK', latency: 302, detail: 'Último respaldo 02:00' }
      ],
      integrations: [
        { name: 'INALI · Catálogo externo', status: 'Conectado', last: isoMinutesAgo(180), detail: 'Sincronización incremental' },
        { name: 'CIESAS · Repositorio fonológico', status: 'Conectado', last: isoMinutesAgo(420), detail: '2 lotes pendientes' },
        { name: 'UNAM · Archivo histórico', status: 'Conectado', last: isoDaysAgo(2), detail: 'Sin cambios' },
        { name: 'Verificación ECDSA', status: 'Conectado', last: isoMinutesAgo(5), detail: 'Firma de bitácora activa' }
      ],
      lastSaved: null,
      matrixVersion: 'v2.4'
    };
    const now = new Date().toISOString();
    return {
      version: 3,
      createdAt: now,
      session: { role: 'admin', actorId: 'adm-arcos-001' },
      ui: { lastHash: '#/panel-administracion', failMode: false, dismissedAlerts: [], lastSyncAt: isoMinutesAgo(42) },
      specialists: specialists,
      users: users,
      records: built.records,
      tasks: tasks,
      labels: labels,
      categories: categories,
      variants: variants,
      batches: batches,
      audit: audit,
      config: config,
      metrics: { avgValidationDays: 3.4, weeklyResolved: 142, validationTrend: [86, 102, 118, 96, 124, 142] },
      nextIds: { record: 2300, user: 400, specialist: 100, label: 100, batch: 20, audit: 100000, task: 5000 },
      runCounters: { imports: 0, merges: 0, reassignments: 0, revocations: 0 }
    };
  }

  CNE.constants = {
    NAMES: NAMES,
    variants: variants,
    categories: categories,
    communities: communities,
    sources: sources,
    labelDefs: labelDefs,
    curatedRecords: curatedRecords
  };
  CNE.seed = seed;
  CNE.helpers = { isoDaysAgo: isoDaysAgo, isoMinutesAgo: isoMinutesAgo, slug: slug, initials: initials, pseudoHash: pseudoHash };
})();
