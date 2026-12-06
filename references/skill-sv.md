# Svenska · KeyTatou Studio

> Använd $keytatou för att formge nyckelns baksida åt ”Åsa”, utan nummer. Jag vill ha två huggtänder ovanför hålet för nyckelringen och vit text på röd sammet. Ge mig projektet så att jag kan öppna det i studion.

**[Öppna studion på svenska](https://firasenax.github.io/keytatou/?lang=sv)**

## Välj bildverktyg

Be Claude använda KeyTatou. Börja med `/keytatou` i Claude Code eller `$keytatou` i Codex. Kontrollera om chatten kan skapa bildfiler. Välj ett bildredigeringsverktyg för referensbilder. Om en bildgenerator saknas, erbjud ett utkast ur katalogen och en separat beskrivning för GPT Image, en Gemini-modell som skapar bilder eller ett likvärdigt verktyg. I studion väljer du **Skapa med AI → Bildmodell**. Låt användaren välja tjänst. Utelämna namnen från inställningarna i beskrivningen av bakgrunden. Läs igenom fritexten innan du delar den. Förklara hur bilden skapades. [Bildverktyg och överlämning](image-tools.md).

## Från idé till motiv

Utgå från önskemålen om namn, sida, modell och metod. Standardvalen är YubiKey 5C NFC, baksida, scan-v2 och UV-tryck. Lägg bara till nummer på begäran. Behåll ”Åsa #2” precis som det står. Upprepa den önskade nummerföljden för varje namn i en serie. Lämna namnfältet i studion tomt för ett motiv utan text.

Sök i samlingen med `node scripts/studio-project.mjs --list --lang sv --search huggtänder`. Lägg till `--mode laser` för gravyrmotiv. Ange motivets `id` som `styleId`. Visa upp till tre förslag med utsparningar om stilen är öppen. Använd chattens bildverktyg om det finns och ett eget motiv önskas. Annars kan du erbjuda ett befintligt motiv eller en bildbeskrivning. Berätta hur bilden togs fram. Använd ComfyUI endast när lokal bearbetning efterfrågas. Skicka referensbilder enbart till en godkänd tjänst.

Gör en utfallande bakgrund i proportionerna 32 till 17. Lämna namn, enhet, hål och stödlinjer utanför själva bilden. På scan-v2 är utsparningen för nyckelringen 6 mm i diameter. Mittpunkten ligger 4,0 mm från vänsterkanten och 8,5 mm från överkanten. Placera huggtänder, ögon och blommornas mitt ovanför eller nedanför utsparningen. Lämna plats för texten till höger. Håll kontaktytan eller sensorn på framsidan fri, liksom båda lysdioderna på Bio. Kontrollera den valda profilen. Flytta motivet om en detalj hamnar i en utsparning. Masken ligger fast. Undvik religiösa symboler. För lasergravyr passar tydliga svarta former på vitt. Utelämna färg, vitt undertryck och lack.

## Text och leverans

Använd penselskriften eller ett lokalt typsnitt med alla nödvändiga tecken för en serie. Skapa en separat genomskinlig PNG för en specialritad text. Kontrollera varje bokstav, prick, accent och siffra mot en mörk bakgrund. Knyt bilden till exakt en matchande text. Om namnet ändras bryts kopplingen. Om texten redan ingår i motivet ska du kontrollera hela bilden och använda `--text-in-art` vid rendering.

Spara det sista JSON-blocket från studions uppdrag som `settings.json` i en privat mapp `JOB`. Ett nytt projekt kan börja med `{"names":["Åsa"],"styleId":"atelier-biss"}`. Kör kommandot från mappen där färdigheten finns.

```sh
node scripts/studio-project.mjs --lang sv --config "$JOB/settings.json" --out "$JOB/Utkast.json"
```

Lägg till `--art "$JOB/bild.png"` för ett eget motiv och `--lettering "$JOB/namn.png" --lettering-text "Åsa"` för en textbild. Läs in JSON-filen via **Öppna**. Kontrollera förhandsvisningen med utsparningar och skicka den med projektet. Om du inte kan köra filer, leverera tillgängliga bilder som okontrollerade utkast för **Eget motiv** och **Läs in egen textbild**.

Använd **Passningsmall** i verklig storlek (32 × 17 mm). Kontrollera ytterkant och ringhål mot den fysiska nyckeln, samt alla funktionsytor på framsidan. Projektet är ett utkast tills passformen har kontrollerats. Se [verktyg](skill-tools.md) för kommandon, lager och bekräftelser. Ange inga maskininställningar.

## Lager och dekaler

Välj **Placera** för att flytta motiv, text och symbol var för sig. Dra i ett lager eller använd hörnhandtaget för att rotera och skala det. Ange exakta värden i mm, procent och grader. **Symbolgalleri** innehåller 43 teckningar. När du byter metod följer en orörd gravyr UV-motivet. Studion behåller manuella val för varje metod under sessionen.

I UV-läget ger **Dekal** tryckbild och skärbanor för den valda profilen. SVG-filen har lagren Print och Cut. Dölj Cut vid utskrift. Använd PNG-filen i ZIP för utskrift och cut.svg för skärning. Formatet är 32 × 17 mm utan utfall. Prova på ett prov först. **Jämför foto** visar ditt foto bredvid utkastet och tar bort det när fönstret stängs. Ett foto bekräftar inte passformen.

Behåll `placement` och `mark` från uppdraget. Använd `--mark` för att läsa in en egen symbol. Med Chrome eller Playwright Chromium och playwright-core skapar följande kommando en förhandsvisning av det första namnet i JSON-projektet. Utan webbläsare kan du öppna JSON-filen i studion eller lämna projektet för visuell granskning.

```sh
node scripts/studio-preview.mjs --lang sv --project "$JOB/Utkast.json" --out "$JOB/preview.png"
```
