# FitTrack

## Inhoudsopgave

1. [Inleiding](#1-inleiding)
2. [Screenshot](#2-screenshot)
3. [Benodigdheden](#3-benodigdheden)
4. [De applicatie draaien](#4-de-applicatie-draaien)
5. [Overige commando's](#5-overige-commandos)
6. [Testgebruikers](#6-testgebruikers)

## 1. Inleiding

FitTrack is simpel gezegd voor mensen die het moeilijk vinden om hun progressie bij te houden op papier of in hun notities. FitTrack maakt het niet alleen makkelijk om je progressie bij te houden, maar ook om doelen te stellen en specifieke oefeningen te vinden. Je hoeft dus niet meer honderden video's op YouTube, Instagram of TikTok op te slaan alsof je die gaat bekijken (we weten zelf dat niemand die ooit terugvindt, behalve een paar).

De belangrijkste functionaliteiten:

- registreren, inloggen en uitloggen
- workouts bijhouden met oefeningen, sets, herhalingen en gewicht
- voortgang bekijken op een dashboard met grafieken
- oefeningen zoeken en filteren op spiergroep
- doelen toevoegen en afvinken

## 2. Screenshot

![Dashboard van FitTrack met grafieken van de voortgang](docs/dashboard.png)

## 3. Benodigdheden

| Wat | Waarvoor |
|---|---|
| [Node.js](https://nodejs.org) versie 22.13 of hoger (kies de LTS-versie) | de applicatie draaien; npm wordt automatisch mee geïnstalleerd |
| Een moderne browser, zoals Chrome of Edge | de applicatie bekijken |
| Een internetverbinding | de applicatie haalt gegevens op bij twee API's |
| Het bestand `.env` | staat al ingevuld in de hoofdmap van het ingeleverde project |
| Het bestand `novi-config.json` | is los meegeleverd bij de opdracht |

Je hoeft geen API key te maken, omdat die al in het meegeleverde bestand `.env` staat. Je maakt een account, daarmee kan je gewoon inloggen en al je data wordt bij dat account opgeslagen.

## 4. De applicatie draaien

### Stap 1: installeer de packages

Open een terminal in de hoofdmap van het project (de map waar `package.json` in staat) en voer dit commando uit:

```bash
npm install
```

Met `npm install` download en installeer je externe JavaScript-pakketten voor je project. Zo kan je voorkomen dat je alles zelf moet maken. Hiermee maak je gebruik van bestaande code en libraries.

### Stap 2: controleer de omgevingsvariabelen

In het ingeleverde project is `.env` al ingevuld. Heb je het project van GitHub gehaald? Maak dan een kopie van `.env.example`, noem die `.env` en vul de waarden in.

| Variabele | Betekenis |
|---|---|
| `VITE_NOVI_BASE_URL` | adres van de NOVI Dynamic API |
| `VITE_NOVI_PROJECT_ID` | de API key (Project ID) voor de NOVI Dynamic API |
| `VITE_WGER_BASE_URL` | adres van de wger API met oefeningen; hiervoor is geen key nodig |
| `VITE_ADMIN_EMAIL` | e-mailadres van het beheerdersaccount |
| `VITE_ADMIN_PASSWORD` | wachtwoord van het beheerdersaccount |

`.env` bevat gevoelige informatie die iedereen kan lezen als het bestand op GitHub staat. Dit kunnen we dus ECHT niet hebben. Vandaar dat we dit altijd in de `.gitignore` gooien voordat we het project überhaupt public maken.

### Stap 3: vul de database

1. Ga naar de [NOVI Dynamic API](https://novi-backend-api-wgsgz.ondigitalocean.app/).
2. Vul het Project ID in. Dat staat in `.env` achter `VITE_NOVI_PROJECT_ID`.
3. Upload het bestand `novi-config.json`.

Dit is belangrijk omdat de NOVI-backend mijn database, gebruikersrollen en startdata moet inrichten op een gedeelte van de schoolserver, als ik überhaupt gebruik wil maken van de API.

### Stap 4: start de applicatie

```bash
npm run dev
```

Open daarna **http://localhost:5173** in je browser. Gebruik precies dit adres, want de NOVI API accepteert alleen verzoeken van poort 5173 en 3000.

### Problemen oplossen

| Probleem | Oplossing |
|---|---|
| Inloggen of registreren lukt niet | De database wordt elke dag geleegd. Voer stap 3 opnieuw uit. |
| De terminal toont een ander poortnummer dan 5173 | Sluit het andere programma dat poort 5173 gebruikt en voer stap 4 opnieuw uit. |
| Een wijziging in `.env` heeft geen effect | Stop de applicatie met `Ctrl + C` en voer stap 4 opnieuw uit. |
| Je bent plotseling uitgelogd | Een login is één uur geldig. Log opnieuw in. |

## 5. Overige commando's

| Commando | Waarvoor |
|---|---|
| `npm run build` | maakt een geoptimaliseerde versie van de applicatie in de map `dist` |
| `npm run preview` | toont die geoptimaliseerde versie lokaal; inloggen werkt hierin niet, omdat deze op een andere poort draait |
| `npm run lint` | controleert de code op fouten |

## 6. Testgebruikers

Dit account bestaat na stap 3 en bevat al voorbeeldworkouts:

| E-mailadres | Wachtwoord |
|---|---|
| `test@fittrack.nl` | `Training123` |

Je kunt ook zelf een account aanmaken via **Registreren**.
