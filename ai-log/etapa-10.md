# Stage 10: AI log

## Tools
- Codex

## Conversations
- Persistența datelor RiderVault în MariaDB cu Docker Compose și CRUD complet

## Key requests
### 1. Mutarea datelor din memorie într-o bază de date relațională
- Asked: Cum adaug MariaDB în Docker Compose, creez tabelele `users`, `categorii` și `echipamente`, apoi păstrez produsele după repornirea API-ului?
- Got: Schema SQL cu chei primare și străine, categorii și produse inițiale, volum Docker persistent și un pool MariaDB creat cu `mysql2/promise`.
- Changed or rejected: Autentificarea nu este adăugată acum; operațiile folosesc utilizatorul demo, iar autentificarea rămâne pentru Etapa 11.

### 2. Interogări SQL sigure și asocierea categoriei
- Asked: Cum implementez CRUD complet, validare și afișarea categoriei fără SQL injection?
- Got: Interogări parametrizate, listare cu `LEFT JOIN`, ruta `GET /categorii` și răspunsuri HTTP pentru creare, editare, lipsă și ștergere.

### 3. Editare și ștergere din pagina de detalii
- Asked: Cum păstrez testele etapelor anterioare și permit editarea sau eliminarea produsului din pagina lui?
- Got: Formularul existent este reutilizat pentru editare, iar pagina de detalii oferă acțiuni cu reperele `data-testid` cerute.

## What I learned / what did not work
Am înțeles cum funcționează pool-ul de conexiuni, cheile străine și regulile `ON DELETE CASCADE` și `ON DELETE SET NULL`. Am exersat interogările parametrizate pentru toate valorile primite de la client și folosirea unui `LEFT JOIN` pentru a afișa numele categoriei fără a pierde produsele care nu mai au categorie. Schema se rulează doar la prima pornire a volumului; pentru a o rula din nou, volumul bazei trebuie resetat cu `docker compose down -v`.
