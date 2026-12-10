# Version 2: vad som är nytt

Originalet i `cv-website/` är orört. Öppna `index.html` i den här mappen för att se den nya versionen.

## Animationer
- Hero-rubriken tonar in ord för ord (med en lätt oskärpa som försvinner).
- Terminalen "skriver" fram `whoami` och ditt namn, sedan glider raderna in en i taget.
- Bakgrund: lugnt nätverk av ljuspunkter som dras mot muspekaren (pausas när fliken inte syns).
- Mjukt ljussken som följer muspekaren.
- Prickar som snurrar runt banorna, taggarna rör sig med pekaren (parallax).
- Teknikbandet är nu ett oändligt rullande band (pausas vid hover).
- Sektionerna glider in när man skrollar; bilden avslöjas med en "wipe" och zoom.
- Sektionsetiketterna "avkodas" från slumptecken, linjen under dem ritas fram.
- Kunskapskorten lutar sig i 3D mot pekaren; projektkortet har spotlight.
- Magnetiska knappar ("Get in touch", "Let's talk").
- Kopieringsknappen visar en bock när e-posten kopierats.

## Finputs
- Klistrig header med glaseffekt som gömmer sig vid skroll nedåt och kommer tillbaka uppåt.
- Läsförloppsindikator högst upp, och menyn markerar sektionen du är på.
- Kontaktrubriken är nu en riktig h2 med originalets stora stil.
- Bilden: rätt mått, WebP + JPEG i två storlekar (ca 23–45 KB i stället för 113 KB).
- Typsnitten laddas med preconnect i stället för @import (snabbare).
- Open Graph-taggar för snyggare länkförhandsvisning, och en hälsning i konsolen.
- Allt respekterar "minska rörelse" och fungerar på mobil. Ingen horisontell skroll.

Alla nya stilar ligger i `css/v2.css`, ny logik längst ner i `index.js`.
