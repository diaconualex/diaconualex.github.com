# Stocul PDF

Fiecare director conține loturile unei valori în RON. Fișierele sunt publice. Registrul de emitere și de joc se află în IndexedDB în browserul gazdei.

Folosește o singură gazdă. Înainte de mutare exportă registrul din „Generează bilete”, apoi importă JSON pe noua gazdă. Nu folosi în paralel copii separate. Înainte de prima emitere importă și PDF-urile vechi dacă lipsesc. Introdu seriile vândute înainte de fiecare start (de exemplu 10000-10005, 10010). Intervalele includ ambele capete. La start se consumă toate seriile declarate, chiar dacă partida este apoi abandonată.

Nu modifica și nu renumerota loturile existente. Pentru suplimentare, adaugă fișiere numerotate în continuare, cu 1.000 de cartoane fiecare. Actualizează numărul total de fișiere pentru prețul respectiv în loturi.json. Păstrează paginile de șase serii consecutive cu numerele 1–90, cu o ultimă pagină parțială la fiecare 10.000. Nu reutiliza serii sau combinații. Înainte de extindere verifică spațiul disponibil pentru seriile de cinci cifre, inclusiv intervalele rezervate generatorului virtual și versiunii autonome (60438–99999). Pentru stocuri mari va fi necesară extinderea seriilor.
