# FitTrack

FitTrack is een webapplicatie waarmee je je trainingen kunt loggen en je voortgang kunt volgen.
Gemaakt voor de eindopdracht Frontend.

## Functionaliteiten

1. **Account** – registreren, inloggen en uitloggen
2. **Workouts** – workouts toevoegen met oefeningen, sets, herhalingen en gewicht
3. **Dashboard** – statistieken en grafieken van je voortgang
4. **Oefeningenbibliotheek** – oefeningen zoeken en filteren op spiergroep
5. **Doelen** – doelen vastleggen en afvinken

## Gebruikte technieken

- React 19 en Vite
- React Router (meerdere pagina's, beveiligde routes)
- Recharts (grafieken)
- [NOVI Dynamic API](https://novi-backend-api-wgsgz.ondigitalocean.app/documentation/1-Overview) – registratie, login en opslag van workouts, sets en doelen
- [wger API](https://wger.de/en/software/api) – publieke oefeningendata

## Vereisten

- [Node.js](https://nodejs.org) (LTS-versie, 20 of hoger) – met npm
- Een NOVI Dynamic API **Project ID** (te krijgen via de homepage van de NOVI Dynamic API)

## Installatie

### 1. Download en installeer de packages

Pak het project uit, open een terminal in de projectmap en voer uit:

```bash
npm install
```

### 2. Maak je API aan bij NOVI

1. Ga naar `https://novi-backend-api-wgsgz.ondigitalocean.app/`.
2. Vul je **Project ID** in.
3. Upload het bestand **`novi-config.json`** uit de hoofdmap van dit project.

Hiermee worden de collecties (`profiles`, `workouts`, `workout_exercises`, `sets`, `goals`) en één admin-account aangemaakt.

> De NOVI-database wordt elke dag leeggemaakt. Upload `novi-config.json` opnieuw als inloggen ineens niet meer lukt.

### 3. Stel de omgevingsvariabelen in

Kopieer `.env.example` naar een nieuw bestand met de naam `.env` en vul het in:

```
VITE_NOVI_BASE_URL=https://novi-backend-api-wgsgz.ondigitalocean.app
VITE_NOVI_PROJECT_ID=<jouw Project ID>
VITE_WGER_BASE_URL=https://wger.de/api/v2
VITE_ADMIN_EMAIL=admin@fittrack.nl
VITE_ADMIN_PASSWORD=<het wachtwoord uit novi-config.json>
```

Het admin-account is nodig omdat de NOVI API alleen een admin nieuwe gebruikers laat aanmaken. De app logt daarvoor tijdens het registreren kort in als admin. Dat is een bewuste keuze voor dit schoolproject en niet geschikt voor productie.

### 4. Start de applicatie

```bash
npm run dev
```

Open **http://localhost:5173** in je browser.

> Gebruik poort 5173 (of 3000). De NOVI API accepteert alleen requests van deze twee poorten; bij een andere poort krijg je een CORS-fout. Herstart `npm run dev` na elke wijziging in `.env`.

## Aan de slag

1. Klik op **Registreren** en maak een account aan.
2. Ga naar **Workouts**, kies een datum en type en start een workout.
3. Zoek een oefening, voeg hem toe en voeg sets toe.
4. Bekijk je voortgang op het **Dashboard**.

## Beschikbare commando's

| Commando | Wat het doet |
|---|---|
| `npm run dev` | start de ontwikkelserver |
| `npm run build` | maakt een productieversie in de map `dist` |
| `npm run preview` | toont die productieversie lokaal |
| `npm run lint` | controleert de code op fouten |

## Projectstructuur

```
src/
├── components/   herbruikbare onderdelen (Layout, ProtectedRoute, ExercisePicker)
├── context/      AuthContext: wie is ingelogd
├── pages/        de pagina's (Home, Login, Register, Dashboard, Workouts, ...)
├── services/     communicatie met de API's (noviApi, wgerApi, http)
└── utils/        berekeningen voor de grafieken (stats.js)
```

## Veelvoorkomende problemen

| Probleem | Oplossing |
|---|---|
| "Project bestaat niet of is niet geactiveerd" | Controleer je Project ID in `.env` en of het ID is geactiveerd. |
| CORS-fout in de browser | Draai de app op poort 5173 of 3000. |
| Inloggen of registreren mislukt | Upload `novi-config.json` opnieuw (database is leeggemaakt). |
| Plotseling uitgelogd | Een login is een uur geldig; log opnieuw in. |
| Wijziging in `.env` heeft geen effect | Herstart `npm run dev`. |

## Bekende beperkingen

- De admin-gegevens staan in de frontend (zie hierboven), alleen geschikt voor een schoolproject.
- De NOVI API kan gebruikers niet beperken tot hun eigen data; de app filtert zelf op gebruiker.
- Een bestaande workout kan niet worden aangepast; verwijder hem en maak een nieuwe.
