# Stage 11: AI log

## Tools
- Codex

## Conversations
- Autentificare JWT și inventar separat pentru fiecare utilizator în RiderVault

## Key requests
### 1. Conturi, parole și token-uri
- Asked: Cum adaug înregistrare, autentificare și ieșire în cont, cu parole protejate și fără un secret JWT implicit?
- Got: Rutele `/auth/register`, `/auth/login` și `/auth/me`, parole bcrypt cu cost 10, token-uri JWT cu expirare și verificarea `JWT_SECRET` la pornirea backendului.
- Changed or rejected: Secretul real se păstrează doar în `backend/.env`; exemplul public este doar un placeholder. Autentificarea stă în backend, nu este simulată doar în interfață.

### 2. Rute protejate și proprietatea datelor
- Asked: Cum împiedic un utilizator să vadă sau să modifice inventarul altuia?
- Got: Middleware Bearer JWT pentru `/echipamente`, ID-ul utilizatorului luat exclusiv din token și filtrare `user_id` la citire, creare, editare și ștergere. Accesul la produsul altui cont răspunde 404.
- Changed or rejected: `user_id` trimis de client nu este folosit. Categoriile rămân publice pentru afișarea opțiunilor din formulare.

### 3. Interfață de autentificare
- Asked: Cum păstrez sesiunea la refresh și cum redirecționez vizitatorii de la paginile private?
- Got: `AuthContext`, `ProtectedRoute`, paginile de login și register, antet cu numele utilizatorului și buton de sign out. API-ul atașează token-ul automat și închide sesiunea când o rută protejată răspunde 401.
- Changed or rejected: Token-ul este în `localStorage` pentru cerința de curs; aceasta este o alegere didactică, nu o recomandare pentru aplicații sensibile la XSS. Logout-ul golește și ruta privată memorată, astfel încât următorul cont să nu fie trimis către pagina utilizatorului anterior.

### 4. Conturi demo și verificare
- Asked: Cum demonstrez separarea datelor fără a folosi conturi existente?
- Got: Ana Demo și Bogdan Demo au parole hash-uite și inventare distincte în schema inițială; conturile noi primesc catalog gol.
- Changed or rejected: Schema se aplică la inițializarea unui volum MariaDB nou; pentru mediul local existent, resetarea volumului este documentată separat și șterge datele locale.

## What I learned / what did not work
Am înțeles că autorizarea trebuie verificată pe server la fiecare cerere și că ID-ul proprietarului nu poate proveni din corpul cererii. Hash-ul bcrypt nu poate fi decriptat, iar JWT-ul este semnat, nu criptat. `localStorage` simplifică sesiunea pentru proiect, dar un cookie `httpOnly` ar fi mai potrivit într-o aplicație de producție. Schema demo se inițializează doar pe un volum nou, deci actualizarea bazei locale cere resetarea explicită a volumului.

## Verification
- `npm run lint` și `npm run build` în `frontend/` au trecut.
- `node --check` a trecut pentru fișierele JavaScript din backend; `docker compose config -q` a trecut.
- API-ul a fost verificat pe un container MariaDB temporar, fără a atinge volumul local: conturile demo au 5 și 3 produse distincte; înregistrarea, login-ul, erorile 400/401/409, CRUD-ul, ignorarea unui `user_id` trimis de client și răspunsurile 404 pentru acces între conturi au trecut.
- În browser au trecut ruta privată, autentificarea inițială, refresh-ul, logout-ul, schimbarea dintre Ana și Bogdan și înregistrarea unui cont nou cu inventar gol.
- Pornirea backendului fără `JWT_SECRET` a fost refuzată. Volumul MariaDB local nu a fost resetat.
