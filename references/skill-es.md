# Español · KeyTatou Studio

> Usa $keytatou para diseñar el reverso de una llave para «Íñigo», sin número. Quiero dos colmillos por encima del orificio de la anilla y letras blancas sobre terciopelo rojo. Envíame el proyecto del estudio.

**[Abrir el estudio en español](https://firasenax.github.io/keytatou/?lang=es)**

## Elegir la herramienta de imagen

Pide a Claude que use KeyTatou. Empieza con `/keytatou` en Claude Code o `$keytatou` en Codex. Comprueba si el chat puede generar archivos de imagen. Si hay una referencia, usa una herramienta de edición. Sin generador, ofrece un borrador del catálogo y una instrucción aparte para GPT Image, un modelo Gemini que genere imágenes o una herramienta equivalente. En el estudio elige **Diseñar con IA → Modelo de imagen**. Deja que la persona elija el servicio. Omite los nombres de los ajustes al describir el fondo. Revisa el texto libre antes de compartirlo. Explica cómo se creó la imagen. [Herramientas y entrega](image-tools.md).

## De la idea al motivo

Respeta los nombres, la cara, el modelo y el proceso que pida la persona. Si no se especifican, prepara el reverso de una YubiKey 5C NFC con el perfil scan-v2 para impresión UV. Numera solo si te lo piden. Conserva «Íñigo #2» tal cual. Para una serie, repite la secuencia acordada con cada nombre. Deja el campo del nombre vacío en el estudio para crear un motivo sin texto.

Busca en el catálogo con `node scripts/studio-project.mjs --list --lang es --search colmillo`. Añade `--mode laser` para ver los motivos de grabado. Usa el valor `id` como `styleId`. Si el estilo está por decidir, muestra hasta tres propuestas con los recortes aplicados. Para una ilustración original, usa la herramienta de imágenes del chat si está disponible. Si falta, ofrece un motivo existente o una descripción detallada para generar la imagen. Indica qué método utilizaste. Reserva ComfyUI para encargos que requieran expresamente un proceso local. Envía referencias solo a servicios autorizados.

Prepara un fondo a sangre con una proporción de 32 por 17. Deja fuera del fondo el nombre, el dispositivo, el orificio y las guías. En scan-v2, la zona reservada para la anilla mide 6 mm de diámetro. Su centro está a 4,0 mm del borde izquierdo y a 8,5 mm del borde superior. Coloca los colmillos, los ojos y los centros de las flores por encima o por debajo de esa zona. Deja espacio para el nombre a la derecha. En el anverso, deja libre el contacto o el sensor y, en el modelo Bio, los dos LED. Comprueba el perfil elegido. Si se pierde un detalle, recoloca el motivo y mantén la máscara fija. Evita los símbolos religiosos. Para el grabado láser, usa formas negras bien definidas sobre blanco. Omite el color, la base blanca y el barniz.

## Rotulación y entrega

Para las series, usa el alfabeto de pincel o una fuente local que incluya todos los caracteres. Para letras a medida, crea un PNG transparente por separado. Comprueba cada letra, tilde y cifra sobre un fondo oscuro. Vincula la imagen a un único texto que coincida exactamente. Cambiar el nombre elimina ese vínculo. Si el texto ya forma parte de la imagen, verifica la composición completa y usa `--text-in-art` al renderizarla.

Guarda el último bloque JSON del encargo del estudio como `settings.json` en una carpeta privada `JOB`. Para un proyecto nuevo puedes partir de `{"names":["Íñigo"],"styleId":"atelier-biss"}`. Ejecuta el comando desde la carpeta del skill.

```sh
node scripts/studio-project.mjs --lang es --config "$JOB/settings.json" --out "$JOB/Borrador.json"
```

Añade `--art "$JOB/imagen.png"` para un motivo propio y `--lettering "$JOB/nombre.png" --lettering-text "Íñigo"` para un rótulo. Carga el JSON con **Abrir**. Comprueba la vista previa con los recortes y entrégala junto con el proyecto. Si no puedes ejecutar archivos, entrega las imágenes disponibles como borradores sin verificar para **Tu imagen** e **Importar rótulo**.

Utiliza **Plantilla** a tamaño real (32 × 17 mm). Comprueba el contorno y el orificio de la anilla en la llave física, así como todas las zonas funcionales del anverso. Hasta entonces el diseño sigue siendo un borrador. Consulta las [herramientas](skill-tools.md) para los comandos, las capas y la comprobación del ajuste. Omite los parámetros de máquina.

## Capas y pegatinas

Elige **Colocar** para mover el diseño, el texto y el símbolo por separado. Arrastra una capa o usa el tirador de la esquina para girarla y cambiar su tamaño. Introduce valores en mm, porcentajes y grados. La **Galería de símbolos** contiene 43 dibujos. Al cambiar de método, un grabado sin editar sigue al diseño UV. El estudio conserva las selecciones manuales de cada método durante la sesión.

En modo UV, **Pegatina** ofrece imágenes y trazados de corte del perfil seleccionado. El SVG incluye las capas Print y Cut. Oculta Cut al imprimir. Del ZIP, usa el PNG para imprimir y cut.svg para cortar. El formato es de 32 × 17 mm sin sangrado. Prueba primero con una muestra. **Comparar foto** muestra tu foto junto al boceto y la elimina al cerrar. Una foto no confirma el ajuste.

Conserva `placement` y `mark` del encargo. Usa `--mark` para importar un símbolo propio. Con Chrome o Playwright Chromium y playwright-core, el siguiente comando genera una vista previa del primer nombre del proyecto JSON. Sin navegador, abre el JSON en el estudio o entrega el proyecto para su revisión visual.

```sh
node scripts/studio-preview.mjs --lang es --project "$JOB/Borrador.json" --out "$JOB/preview.png"
```
