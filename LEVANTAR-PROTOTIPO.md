# Cómo levantar el prototipo web del Corpus Náhuatl–Español

Necesitas Python 3 y un navegador actualizado con JavaScript habilitado. Comprueba la instalación con `python3 --version`. El prototipo se sirve como un sitio estático y funciona sin Node.js, compilación ni base de datos externa. La conexión a internet solo se usa para cargar la tipografía del panel cuando está disponible.

## Iniciar la aplicación

Abre una terminal y ejecuta:

```sh
cd /home/isra/Projects/master/corpus-nahuatl-spansih/prototype
python3 -m http.server 4173 --bind 127.0.0.1
```

Mantén abierta la terminal y abre estas páginas en el mismo navegador:

- [Panel de administración](http://127.0.0.1:4173/web-mockups/prototipo/#/panel-administracion)
- [Vista de colaborador](http://127.0.0.1:4173/mockups/prototipos/colaborador.html)
- [Vista de especialista](http://127.0.0.1:4173/mockups/prototipos/especialista.html)

Si ves **Directory listing for /**, abre el enlace completo del panel. La ruta `/web-mockups/prototipo/` carga la aplicación y `#/panel-administracion` selecciona el panel dentro de ella.

Usa la misma dirección y el mismo puerto en las tres vistas para que compartan el corpus local. Si el puerto está ocupado, cámbialo tanto en el comando como en los enlaces. Presiona **Ctrl+C** en la terminal para detener el servidor.

## Probar el flujo de tres tomas

1. Entra como **Colaborador 1**. Crea una palabra o frase, permite el acceso al micrófono y graba tres tomas independientes. Puedes escuchar o eliminar cada toma. Cuando tengas las tres, pulsa **Registrar las tres tomas**.
2. Guarda el conjunto y pulsa **Sincronizar registro**. En **Registros del corpus** aparece una aportación con el identificador del colaborador, **3/3 tomas** y el progreso de validación. En **Seguimiento de validaciones** se puede consultar el mismo conjunto.
3. Entra como **Especialista**. Abre el registro en la cola, escucha las tres tomas y emite un dictamen para cada una. Comprueba que el audio sea inteligible, corresponda al texto y esté libre de cortes o ruido que impidan revisarlo. Si solicitas una corrección, indica cuál es el problema. El colaborador puede reemplazar esa toma y conservar las otras dos.
4. Consulta de nuevo el panel o exporta el CSV. El conjunto se aprueba al tener tres tomas correctas. Repite la prueba como **Colaborador 2** con la misma expresión para ver dos aportaciones separadas.

Cada aportación pertenece a un colaborador y a una expresión en una variante. Las tomas se conservan individualmente. Los registros de texto y las muestras históricas se identifican en el listado y quedan fuera del conteo de conjuntos de tres. Los archivos se guardan en IndexedDB y los metadatos se comparten entre vistas en el almacenamiento local del navegador. Para esta demostración, usa audios de prueba. El prototipo utiliza cuentas ficticias y comparte datos solo en el navegador y origen donde se capturaron.

Las repeticiones permiten observar variación dentro de un mismo hablante y detectar problemas de una toma concreta. Tres tomas es el criterio del proyecto. La representatividad del corpus también depende de la diversidad de hablantes y variantes y de aplicar criterios de revisión consistentes. [Protocolo de recolección de muestras repetidas](https://pmc.ncbi.nlm.nih.gov/articles/PMC12326161/) · [Estudio de corpus sobre repeticiones y variación intraindividual](https://aclanthology.org/2022.lrec-1.207.pdf)
