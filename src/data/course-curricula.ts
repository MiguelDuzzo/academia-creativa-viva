export interface ModuloCurso {
  modulo: string;
  lecciones: string[];
}

export interface ContenidoCurso {
  docente: { nombre: string; iniciales: string; bio: string };
  objetivos: string[];
  modulos: ModuloCurso[];
  materiales: string[];
  requisitos: string;
}

export const contenidos: Record<string, ContenidoCurso> = {
  'identidad-visual': {
    docente: { nombre: 'Irene Robles', iniciales: 'IR', bio: 'Diseñadora de identidad con experiencia en estudios independientes. Perfil ficticio para el prototipo.' },
    objetivos: ['Investigar y traducir un briefing en concepto', 'Construir un símbolo y logotipo con criterio', 'Definir paleta, tipografía y recursos gráficos', 'Aplicar la identidad en soportes reales', 'Montar un manual de marca claro', 'Presentar tu propuesta con seguridad'],
    modulos: [
      { modulo: 'Módulo 1 · Investigación y concepto', lecciones: ['Bienvenida y cómo aprovechar el curso', 'Briefing: escuchar antes de dibujar', 'Moodboards con intención', 'Definir la personalidad de marca'] },
      { modulo: 'Módulo 2 · Símbolo y logotipo', lecciones: ['Bocetos rápidos y exploración', 'Construcción geométrica del símbolo', 'Elegir y ajustar la tipografía', 'Versiones y reducciones'] },
      { modulo: 'Módulo 3 · Sistema visual', lecciones: ['Paleta cromática con criterio', 'Patrones y recursos gráficos', 'Aplicaciones: papelería y digital'] },
      { modulo: 'Módulo 4 · Manual y presentación', lecciones: ['Estructura del manual de marca', 'Presentar la identidad al cliente', 'Proyecto final y portfolio'] },
    ],
    materiales: ['Plantilla de briefing.pdf', 'Retícula de construcción.ai', 'Lecturas recomendadas.pdf', 'Ejercicio práctico.pdf'],
    requisitos: 'Recomendamos conocer lo básico de alguna herramienta vectorial. Todo lo demás lo vemos paso a paso.',
  },
  'ilustracion-personajes': {
    docente: { nombre: 'Clara Montes', iniciales: 'CM', bio: 'Ilustradora especializada en personajes y narrativa visual. Perfil ficticio para el prototipo.' },
    objetivos: ['Explorar un lenguaje de dibujo propio', 'Construir personajes desde formas básicas', 'Expresar emociones con gestos y poses', 'Elegir una paleta para cada personaje', 'Crear vestuario y accesorios narrativos', 'Presentar una hoja de personaje'],
    modulos: [
      { modulo: 'Módulo 1 · Formas y personalidad', lecciones: ['Referentes y cuaderno de exploración', 'Siluetas que cuentan historias', 'Proporciones y construcción'] },
      { modulo: 'Módulo 2 · Expresión y movimiento', lecciones: ['Rostros y emociones', 'Gestos y línea de acción', 'Poses y equilibrio'] },
      { modulo: 'Módulo 3 · Color y acabado', lecciones: ['Paletas para personajes', 'Vestuario y accesorios', 'Texturas y acabado'] },
      { modulo: 'Módulo 4 · Proyecto de personaje', lecciones: ['Hoja de modelo y vistas', 'Escena narrativa', 'Presentación de tu personaje'] },
    ],
    materiales: ['Guía de siluetas.pdf', 'Hoja de expresiones.pdf', 'Paletas de personaje.pdf', 'Proyecto de personaje.pdf'],
    requisitos: 'No necesitas experiencia previa. Trabajaremos con lápiz y papel o con tu herramienta de dibujo habitual.',
  },
  'tipografia-editorial': {
    docente: { nombre: 'Álvaro Vidal', iniciales: 'AV', bio: 'Diseñador editorial especializado en tipografía y publicaciones culturales. Perfil ficticio para el prototipo.' },
    objetivos: ['Reconocer familias y rasgos tipográficos', 'Combinar tipos con una jerarquía clara', 'Construir retículas editoriales', 'Ajustar interlineado y longitud de línea', 'Componer dobles páginas con ritmo', 'Preparar una publicación para impresión'],
    modulos: [
      { modulo: 'Módulo 1 · Leer la tipografía', lecciones: ['Anatomía de la letra', 'Familias y selección tipográfica', 'Jerarquía y combinaciones'] },
      { modulo: 'Módulo 2 · Retícula y lectura', lecciones: ['Márgenes y columnas', 'Interlineado y medida', 'Ritmo entre texto e imagen'] },
      { modulo: 'Módulo 3 · Publicación editorial', lecciones: ['Componer una doble página', 'Estilos y consistencia', 'Exportación y revisión de imprenta'] },
    ],
    materiales: ['Guía tipográfica.pdf', 'Retículas editoriales.pdf', 'Texto de práctica.txt', 'Lista de revisión de imprenta.pdf'],
    requisitos: 'Conviene conocer los controles básicos de una herramienta de maquetación. Repasaremos la composición desde sus fundamentos.',
  },
  'packaging-creativo': {
    docente: { nombre: 'Nora Beltrán', iniciales: 'NB', bio: 'Diseñadora de envases para marcas independientes y proyectos de alimentación. Perfil ficticio para el prototipo.' },
    objetivos: ['Analizar el producto y su contexto de venta', 'Elegir materiales y formatos adecuados', 'Interpretar un troquel', 'Organizar la información del envase', 'Crear una familia de packaging coherente', 'Preparar artes finales y una maqueta'],
    modulos: [
      { modulo: 'Módulo 1 · Producto y contexto', lecciones: ['Briefing de una pequeña marca', 'Análisis del lineal', 'Materiales y decisiones de formato'] },
      { modulo: 'Módulo 2 · Estructura del envase', lecciones: ['Leer un troquel', 'Prototipo en papel', 'Zonas de impresión y seguridad'] },
      { modulo: 'Módulo 3 · Diseño de la familia', lecciones: ['Jerarquía de información', 'Color y variantes de producto', 'Ilustración aplicada al envase'] },
      { modulo: 'Módulo 4 · Producción y presentación', lecciones: ['Artes finales para imprenta', 'Maqueta y fotografía', 'Presentación de la familia de envases'] },
    ],
    materiales: ['Briefing de producto.pdf', 'Troquel de práctica.ai', 'Guía de materiales.pdf', 'Control de artes finales.pdf'],
    requisitos: 'Recomendamos conocimientos básicos de diseño vectorial. No necesitas experiencia previa diseñando envases.',
  },
  'vectores-sin-miedo': {
    docente: { nombre: 'Diego Salas', iniciales: 'DS', bio: 'Diseñador gráfico especializado en ilustración vectorial y flujos de trabajo digitales. Perfil ficticio para el prototipo.' },
    objetivos: ['Comprender nodos y manejadores Bézier', 'Dibujar curvas con pocos puntos', 'Combinar y recortar formas', 'Organizar capas y trazados', 'Vectorizar un boceto con precisión', 'Exportar archivos para distintos soportes'],
    modulos: [
      { modulo: 'Módulo 1 · Fundamentos vectoriales', lecciones: ['Entorno de trabajo y formas', 'Nodos y manejadores', 'Rectas y curvas con la pluma'] },
      { modulo: 'Módulo 2 · Trazados limpios', lecciones: ['Curvas con pocos puntos', 'Operaciones entre formas', 'Capas y organización'] },
      { modulo: 'Módulo 3 · Del boceto al archivo', lecciones: ['Vectorizar un boceto', 'Color y contornos', 'Exportación y revisión final'] },
    ],
    materiales: ['Ejercicios de curvas.pdf', 'Boceto para vectorizar.png', 'Guía de atajos.pdf', 'Lista de exportación.pdf'],
    requisitos: 'No necesitas dominar la pluma. Basta con tener acceso a una herramienta vectorial para practicar.',
  },
  'acuarela-botanica': {
    docente: { nombre: 'Eva Ríos', iniciales: 'ER', bio: 'Ilustradora botánica especializada en acuarela y observación natural. Perfil ficticio para el prototipo.' },
    objetivos: ['Observar formas de hojas y flores', 'Controlar agua y pigmento', 'Mezclar verdes naturales', 'Aplicar capas transparentes', 'Representar volumen y textura vegetal', 'Componer una lámina botánica'],
    modulos: [
      { modulo: 'Módulo 1 · Materiales y observación', lecciones: ['Papel, pinceles y pigmentos', 'Observar y dibujar una planta', 'Agua y primeras mezclas'] },
      { modulo: 'Módulo 2 · Capas y color', lecciones: ['Lavados y transparencias', 'Mezcla de verdes', 'Volumen en hojas y pétalos'] },
      { modulo: 'Módulo 3 · Lámina botánica', lecciones: ['Detalles y texturas', 'Composición de la lámina', 'Digitalización y presentación'] },
    ],
    materiales: ['Lista de materiales.pdf', 'Referencias botánicas.pdf', 'Carta de mezclas.pdf', 'Proyecto de lámina.pdf'],
    requisitos: 'No necesitas experiencia previa. Utilizaremos acuarelas, papel adecuado y pinceles básicos.',
  },
};
