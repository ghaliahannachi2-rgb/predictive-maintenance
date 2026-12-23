# Plateforme de maintenance predictive IoT

Projet integrateur — Master 2 Sciences des Donnees — ISIMM
Bases de donnees SQL & NoSQL

## Architecture

```
Simulateur (fleet.py) --MQTT--> Mosquitto --> Ingestor --> MongoDB (telemetry, alerts)
|
+--> PostgreSQL (referentiel, interventions)
|
FastAPI --> Streamlit
```


- **MongoDB 7** : collection time-series `telemetry` (5,18 M de documents, TTL 30 jours) + `alerts`
- **PostgreSQL 16** : referentiel `machines`, `interventions`, `techniciens`, `modeles`, `executions`
- **Mosquitto 2** : broker MQTT
- **FastAPI** : API REST + Swagger
- **Streamlit** : tableau de bord

## Prerequis

- Docker Desktop
- Git Bash (ou terminal Unix)

## Demarrage rapide

```bash
git clone https://github.com/ghaliahannachi2-rgb/predictive-maintenance.git
cd predictive-maintenance
cp .env.example .env
docker compose up -d