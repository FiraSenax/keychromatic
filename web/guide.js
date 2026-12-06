// International quick guides. The original German static guide is maintained
// as the fallback for a browser without script execution.
import {t,initialLanguage,selectLanguage} from './i18n.js';
const landing={
  en:['Your key. Your design.','Choose from 138 UV designs or 44 engraving drawings. The studio uses fixed clearances for your selected profile.',
    'Enter a name with its original spelling. Leave numbering off for a plain name. Set a starting number and quantity for a series. In a list use one name per line. Each person gets their own sequence, with up to 100 labels per export.',
    'Use a fit template at 100% scale. Align the ring on the left and USB on the right. The ring clearance is 6 mm across. On the front check the full contact, or the Bio sensor, metal rim and both LEDs. Confirm only after checking the actual key. Opening a project resets confirmation.',
    'Keep 32 × 17 mm in your layout software. PNG measures 1512 × 803 px at 1200 dpi. The browser SVG contains the same raster. ZIP includes all selected layers and labels. UV cutouts are transparent. White is an optional underbase. Choose varnish for the lettering or the full design.',
    'Placement shows the cutouts. Laser file shows the exact black and white export. Black engraves. The ring and other protected areas stay white even when inverted. Import an image to adjust threshold and dithering. Check material suitability and machine settings separately.',
    'Copy a brief with the label and profile and paste it in a chat with the KeyTatou skill. Attach any references there. Open the returned JSON in the studio or import the background and transparent lettering separately. Check every letter. A wordmark is tied to one label.'],
  fr:['Votre clé. Votre motif.','Choisissez parmi 138 motifs UV ou 44 dessins de gravure. Le studio applique les découpes fixes du profil choisi.',
    'Saisissez le nom avec son orthographe exacte. Laissez la numérotation désactivée pour un nom seul. Pour une série, précisez le premier numéro et la quantité. Saisissez un nom par ligne dans une liste. La suite recommence pour chaque personne, avec 100 textes maximum par export.',
    'Utilisez le gabarit à l’échelle 1:1. Orientez le trou à gauche et le connecteur USB à droite. La découpe du trou mesure 6 mm de diamètre. Au recto, vérifiez tout le contact ou, sur le Bio, le capteur, son anneau et les deux LED. Confirmez après vérification sur la clé réelle. Ouvrir un projet réinitialise la confirmation.',
    'Conservez le format de 32 × 17 mm dans votre logiciel. Le PNG mesure 1512 × 803 px à 1200 ppp. Le SVG du navigateur intègre la même image matricielle. Le ZIP rassemble les calques et les textes choisis. En UV, les découpes sont transparentes. La sous-couche blanche est facultative. Appliquez le vernis au texte ou au motif entier.',
    '« Placement » montre les découpes. « Fichier laser » affiche les pixels exacts à exporter. Le noir sera gravé. Le trou et les zones protégées restent blancs après inversion. Importez une image pour régler le seuil et le tramage. Vérifiez séparément le matériau et les réglages machine.',
    'Copiez la demande avec le nom et le profil et collez-la dans une conversation avec le skill KeyTatou. Joignez vos références dans la conversation. Ouvrez le JSON reçu dans le studio ou importez le fond et le lettrage transparent séparément. Vérifiez chaque lettre. Un lettrage est associé à un seul texte.'],
  sv:['Din nyckel. Ditt motiv.','Välj bland 138 motiv för UV-tryck eller 44 teckningar för gravyr. Studion använder fasta urtag för den valda profilen.',
    'Ange namnet med rätt stavning. Låt numreringen vara avstängd om du bara vill ha namnet. Ange startnummer och antal för en serie. I en lista skriver du ett namn per rad. Nummerföljden börjar om för varje person. Högst 100 texter ingår i en export.',
    'Använd passningsmallen i skala 1:1. Placera hålet till vänster och USB-kontakten till höger. Urtaget för hålet är 6 mm i diameter. Kontrollera hela kontaktytan på framsidan. På Bio gäller det sensorn, metallringen och båda lysdioderna. Bekräfta först efter kontroll på den fysiska nyckeln. Bekräftelsen återställs när du öppnar ett projekt.',
    'Behåll formatet 32 × 17 mm i ditt layoutprogram. PNG-filen är 1512 × 803 px vid 1200 dpi. SVG-filen från webbläsaren innehåller samma rasterbild. ZIP-filen samlar valda lager och texter. Urtagen är genomskinliga vid UV-tryck. Vit grundfärg är valfri. Välj lack för texten eller hela motivet.',
    '”Placering” visar urtagen. ”Laserfil” visar exakt vilka svarta och vita pixlar som exporteras. Svarta ytor graveras. Hålet och övriga skyddade ytor förblir vita även vid invertering. Läs in en bild för att justera tröskelvärde och rastrering. Kontrollera materialets lämplighet och maskinens inställningar separat.',
    'Kopiera uppdraget med namn och profil till en chatt med KeyTatou-skillen. Bifoga referenser i chatten. Öppna JSON-filen från chatten i studion eller läs in bakgrund och genomskinlig textbild separat. Kontrollera varje bokstav. Textbilden hör till en enda text.'],
  es:['Tu llave. Tu diseño.','Elige entre 138 diseños de impresión UV o 44 dibujos para grabar. El estudio aplica los recortes fijos del perfil elegido.',
    'Introduce el nombre con su grafía exacta. Deja la numeración desactivada para mostrar solo el nombre. Para una serie, indica el número inicial y la cantidad. En una lista, escribe un nombre por línea. La secuencia empieza de nuevo para cada persona. Cada exportación admite hasta 100 textos.',
    'Usa la plantilla a escala 1:1. Coloca el orificio a la izquierda y el conector USB a la derecha. El recorte del orificio mide 6 mm de diámetro. En el anverso comprueba toda la zona táctil. En el Bio comprueba el sensor, el aro metálico y ambos LED. Confirma tras verificar la llave física. Al abrir un proyecto se restablece la confirmación.',
    'Mantén el formato de 32 × 17 mm en tu programa. El PNG mide 1512 × 803 px a 1200 ppp. El SVG del navegador incluye el mismo mapa de bits. El ZIP reúne todas las capas y textos seleccionados. En UV los recortes son transparentes. La base blanca es opcional. Elige barniz para las letras o para todo el diseño.',
    '«Posición» muestra los recortes. «Archivo láser» muestra exactamente los píxeles que se exportan. Se graba el negro. El orificio y las zonas protegidas siguen en blanco al invertir. Importa una imagen para ajustar el umbral y el tramado. Comprueba por separado el material y los ajustes de la máquina.',
    'Copia el encargo con el nombre y el perfil y pégalo en un chat con el skill de KeyTatou. Adjunta allí tus referencias. Abre el JSON recibido en el estudio o importa por separado el fondo y el rótulo transparente. Comprueba cada letra. El rótulo está vinculado a un único texto.']
};
const setup={
  en:['The optional bridge connects your studio to ComfyUI on this computer. You can use the library and the skill without the bridge.',
    'Start ComfyUI on your computer with a compatible checkpoint. In the project directory, start the bridge with the following command using Node 22 or later.',
    'Open the local address printed in the terminal. Choose “Design with AI”, then “Optional local generation”. Enter the local address and connection code, test the connection and choose an installed model. Keep the code private and the service on your own computer.',
    'Describe a background without text or holes. Start generation and inspect the masked preview. Check the model’s license. If the public page cannot reach the service, use the studio at the address printed in the terminal.','Technical notes in English'],
  fr:['La passerelle facultative relie le studio à ComfyUI sur cet ordinateur. La collection et le skill fonctionnent aussi sans passerelle.',
    'Lancez ComfyUI sur votre ordinateur avec un modèle compatible. Dans le dossier du projet, démarrez la passerelle avec la commande suivante sous Node 22 ou version ultérieure.',
    'Ouvrez l’adresse locale affichée dans le terminal. Choisissez « Créer avec l’IA », puis « Génération locale en option ». Saisissez l’adresse et le code de connexion, testez la connexion et choisissez un modèle installé. Gardez le code privé et le service sur votre ordinateur.',
    'Décrivez un fond sans texte ni trous. Lancez la génération et vérifiez l’aperçu avec découpes. Vérifiez la licence du modèle. Si la page publique ne peut pas joindre le service, utilisez le studio à l’adresse affichée dans le terminal.','Notes techniques en anglais'],
  sv:['Den valfria bryggan ansluter studion till ComfyUI på din dator. Arkivet och skillen fungerar även utan bryggan.',
    'Starta ComfyUI med en kompatibel modell på din dator. Starta bryggan med följande kommando i projektmappen. Använd Node 22 eller senare.',
    'Öppna den lokala adressen som visas i terminalen. Välj ”Skapa med AI” och sedan ”Skapa lokalt på din dator”. Ange adressen och anslutningskoden, testa anslutningen och välj en installerad modell. Håll koden hemlig och kör tjänsten på din egen dator.',
    'Beskriv en bakgrund utan text eller hål. Starta bildgenereringen och granska förhandsvisningen med urtag. Kontrollera modellens licens. Om den publika sidan inte når tjänsten kan du öppna studion på adressen som visas i terminalen.','Teknisk information på engelska'],
  es:['El puente opcional conecta el estudio con ComfyUI en este ordenador. La galería y el skill también funcionan sin el puente.',
    'Inicia ComfyUI en tu ordenador con un modelo compatible. En el directorio del proyecto, inicia el puente con el siguiente comando y Node 22 o posterior.',
    'Abre la dirección local que muestra el terminal. Elige «Diseñar con IA» y luego «Generación local opcional». Introduce la dirección y el código, prueba la conexión y elige un modelo instalado. Mantén el código privado y el servicio en tu ordenador.',
    'Describe un fondo sin texto ni orificios. Inicia la generación y comprueba la vista previa con recortes. Consulta la licencia del modelo. Si la página pública no puede acceder al servicio, abre el estudio en la dirección que muestra el terminal.','Notas técnicas en inglés']
};
function tag(name,text,cls){
  const el=document.createElement(name);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  return el;
}
function link(text,href){const a=tag('a',text);a.href=href;return a;}
function render(){
  const lang=selectLanguage(initialLanguage());
  const suffix='?lang='+lang;
  document.documentElement.lang=lang;
  const back=document.querySelector('.guide-back');
  back.textContent='← KeyTatou Studio';
  for(const a of document.querySelectorAll('a[href$=".html"]'))a.href+=suffix;
  if(lang==='de')return;
  const local=location.pathname.endsWith('local-ai.html');
  const main=document.querySelector('main');
  const [title,lead,...captions]=local?[t('Deine lokale KI.'),...setup[lang]]:landing[lang];
  document.title=title+' · KeyTatou Studio';
  const head=tag('div','','guide-hero');
  head.append(tag('p','KEYTATOU / '+t('Anleitung'),'eyebrow'),tag('h1',title),tag('p',lead));
  main.replaceChildren(head);
  const sections=local?[['start','Erste Einrichtung'],['verbinden','Lokale Verbindung'],['modelle','Motiv lokal generieren']]:
    [['gestaltung','Personalisieren'],['passung','Passschablone'],['export','UV-Druck'],['laser','Laser'],['skill','Mit KI gestalten']];
  const nav=tag('nav','','guide-nav');main.append(nav);
  for(const [i,[id,key]] of sections.entries()){
    const section=tag('section','','guide-section');
    section.id=id;
    section.append(tag('p','0'+(i+1),'eyebrow'),tag('h2',t(key)),tag('p',captions[i]));
    if(local&&i===0)section.append(tag('code','npm run local'));
    main.append(section);nav.append(link(t(key),'#'+id));
  }
  if(!local){
    const [title,arr,stick]=({
  "en": [
    "Layers and stickers",
    "Choose Arrange to position the artwork, lettering and symbol independently. Drag a layer or rotate and scale it with the corner handle. Enter precise values in mm, percent and degrees. The Symbol gallery contains 43 drawings. When changing process, an untouched engraving follows the UV design. Manually chosen designs stay with each process for the session.",
    "In UV mode Sticker provides artwork and cut paths for the current profile. The SVG has Print and Cut layers. Hide Cut when printing. In the ZIP, print the PNG and use cut.svg for cutting. The size is 32 × 17 mm with no bleed. Test a sample first. Compare photo places your photo beside the draft and clears it when closed. A photo cannot confirm the fit."
  ],
  "fr": [
    "Calques et autocollants",
    "Choisissez Disposer pour placer le motif, le lettrage et le symbole séparément. Faites glisser un calque ou utilisez la poignée pour le faire pivoter et le redimensionner. Les champs acceptent les mm, les pourcentages et les degrés. La Galerie de symboles contient 43 dessins. Au changement de procédé, une gravure encore intacte suit le motif UV. Le studio conserve les choix manuels pour chaque procédé pendant la session.",
    "En mode UV, Autocollant fournit le visuel et les tracés de découpe du profil sélectionné. Le SVG contient les calques Print et Cut. Masquez Cut à l’impression. Dans le ZIP, imprimez le PNG et utilisez cut.svg pour la découpe. Le format est de 32 × 17 mm sans fond perdu. Testez un échantillon. Comparer la photo affiche votre photo à côté de la maquette et l’efface à la fermeture. Une photo ne valide pas l’ajustement."
  ],
  "sv": [
    "Lager och dekaler",
    "Välj Placera för att flytta motiv, text och symbol var för sig. Dra i ett lager eller använd hörnhandtaget för att rotera och skala det. Ange exakta värden i mm, procent och grader. Symbolgalleri innehåller 43 teckningar. När du byter metod följer en orörd gravyr UV-motivet. Studion behåller manuella val för varje metod under sessionen.",
    "I UV-läget ger Dekal tryckbild och skärbanor för den valda profilen. SVG-filen har lagren Print och Cut. Dölj Cut vid utskrift. Använd PNG-filen i ZIP för utskrift och cut.svg för skärning. Formatet är 32 × 17 mm utan utfall. Prova på ett prov först. Jämför foto visar ditt foto bredvid utkastet och tar bort det när fönstret stängs. Ett foto bekräftar inte passformen."
  ],
  "es": [
    "Capas y pegatinas",
    "Elige Colocar para mover el diseño, el texto y el símbolo por separado. Arrastra una capa o usa el tirador de la esquina para girarla y cambiar su tamaño. Introduce valores en mm, porcentajes y grados. La Galería de símbolos contiene 43 dibujos. Al cambiar de método, un grabado sin editar sigue al diseño UV. El estudio conserva las selecciones manuales de cada método durante la sesión.",
    "En modo UV, Pegatina ofrece imágenes y trazados de corte del perfil seleccionado. El SVG incluye las capas Print y Cut. Oculta Cut al imprimir. Del ZIP, usa el PNG para imprimir y cut.svg para cortar. El formato es de 32 × 17 mm sin sangrado. Prueba primero con una muestra. Comparar foto muestra tu foto junto al boceto y la elimina al cerrar. Una foto no confirma el ajuste."
  ]
})[lang];
    const part=tag('section','','guide-section');part.id='layout';
    part.append(tag('h2',title),tag('p',arr),tag('p',stick));main.append(part);nav.append(link(title,'#layout'));
  }
  const aside=tag('section','','guide-section');
  aside.append(local?link(captions[3],'local-ai.md'):link(t('Optional auf dem eigenen Rechner'),'local-ai.html'+suffix));
  main.append(aside,link('← KeyTatou Studio','../index.html'+suffix));
  const footer=document.querySelector('footer');if(footer)footer.textContent=t('Ein unabhängiges Open-Source-Projekt.');
}
render();
