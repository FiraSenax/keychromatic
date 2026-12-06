# Español · KeyTatou Studio

> Usa $keytatou para diseñar el reverso de una llave para «Íñigo», sin número. Quiero dos colmillos por encima del orificio de la anilla y letras blancas sobre terciopelo rojo. Envíame el proyecto del estudio.

**[Abrir el estudio en español](https://firasenax.github.io/keytatou/?lang=es)**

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
