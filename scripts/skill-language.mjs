import {pairedStyleId} from '../web/composition.js';
// Each CLI invocation chooses a language once. Designs never store this value.
import { LANGUAGES, t, selectLanguage, categoryOf, catalogSearchText } from '../web/i18n.js';
import styles from './styles.cjs';
const tags=Object.keys(LANGUAGES);
const text={
  saved:[
    'Entwurf gespeichert. Wähle im Studio „Öffnen“ und lade die JSON-Datei. Prüfe die Passung am Key.',
    'Draft saved. Choose “Open” in Studio and load the JSON file. Check the fit on your key.',
    'Brouillon enregistré. Dans le studio, choisissez « Ouvrir » et chargez le fichier JSON. Vérifiez l’ajustement sur votre clé.',
    'Utkastet har sparats. Välj ”Öppna” i studion och läs in JSON-filen. Kontrollera passformen på din nyckel.',
    'Borrador guardado. Selecciona «Abrir» en el estudio y carga el archivo JSON. Comprueba el ajuste en tu llave.'
  ],
  args:['Prüfe die Argumente.','Check the arguments.','Vérifiez les arguments.','Kontrollera argumenten.','Revisa los argumentos.'],
  config:['Verwende den JSON-Block mit den Namen aus dem Auftrag (max. 100 kB).','Use the JSON settings with names from the brief (max. 100 kB).','Utilisez le bloc JSON de la demande avec les noms (100 ko maximum).','Använd uppdragets JSON-inställningar med namn (högst 100 kB).','Usa el bloque JSON del encargo con los nombres (máx. 100 kB).'],
  style:['Wähle ein Motiv für dieses Verfahren.','Choose a design for this process.','Choisissez un motif adapté à ce procédé.','Välj ett motiv för den här metoden.','Elige un motivo para este proceso.'],
  lettering:['Der Schriftzug braucht ein transparentes PNG mit sichtbaren Buchstaben (max. 12 MB).','Use a transparent PNG with visible lettering (max. 12 MB).','Utilisez un PNG transparent au lettrage visible (12 Mo maximum).','Använd en genomskinlig PNG med synlig text (högst 12 MB).','Usa un PNG transparente con letras visibles (máx. 12 MB).'],
  EEXIST:['Die Datei existiert bereits. Wähle einen neuen Dateinamen.','The file already exists. Choose a new filename.','Le fichier existe déjà. Choisissez un autre nom de fichier.','Filen finns redan. Välj ett nytt filnamn.','El archivo ya existe. Elige otro nombre.'],
  ENOENT:['Datei oder Ordner fehlt. Prüfe die Pfade.','File or folder missing. Check the paths.','Fichier ou dossier introuvable. Vérifiez les chemins.','Filen eller mappen saknas. Kontrollera sökvägarna.','Falta un archivo o una carpeta. Revisa las rutas.'],
  path:['Wähle einen beschreibbaren Ordner außerhalb des Skill-Verzeichnisses.','Choose a writable folder outside the skill directory.','Choisissez un dossier accessible en écriture hors du dossier du skill.','Välj en skrivbar mapp utanför färdighetens mapp.','Elige una carpeta con permiso de escritura fuera de la carpeta del skill.'],
};
export function msg(tag,id){return text[id][tags.indexOf(tag)];}
export function languageOf(requested) {
  if (requested===undefined) return 'de';
  if (typeof requested==='string' && /^[a-z]{2}(?:-[a-z0-9]{1,8})*$/i.test(requested)) {
    const tag=requested.split('-')[0].toLowerCase();
    if (Object.hasOwn(LANGUAGES,tag)) return tag;
  }
  throw Error(Object.values(LANGUAGES).join(' · ')+' (--lang de|en|fr|sv|es)');
}
const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
export function catalog(tag,mode='uv',query=''){
  if(!['uv','laser'].includes(mode)) throw Error(msg(tag,'args')+' --mode uv|laser');
  selectLanguage(tag);
  const words=fold(query).split(/\s+/).filter(Boolean);
  return styles.listStyles().filter(s=>mode!=='laser'||s.ink).filter(s=>{
    const terms=fold(catalogSearchText(s));
    return words.every(w=>terms.includes(w));
  }).map(s=>({id:s.id,label:t(s.label),category:t(categoryOf(s)),pairedStyleId:pairedStyleId(s.id,mode==='laser'?'uv':'laser'),symbol:Boolean(s.ink&&s.id!=='druck-pur')}));
}
export function handoff(tag,config){
  selectLanguage(tag);
  const fit=config.side==='back'?'Gehäusekontur und Ringloch müssen zur aktuellen Rückseite passen.':
    config.model==='bio'?'Ringloch, gesamter Sensor mit Metallring und beide LEDs müssen innerhalb ihrer Aussparungen liegen.':
    'Gehäuse, Ringloch und der vollständige Touchkontakt müssen innerhalb der Konturen liegen.';
  return [msg(tag,'saved'), t(fit), 'https://firasenax.github.io/keytatou/?lang='+tag].join('\n');
}
