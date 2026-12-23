# Catalogue de requetes MongoDB (NOS-05 / NOS-06)

Base : `usine` — collections : `telemetry` (time-series), `alerts`, `machines`.

---

## 1. Six operations MongoDB

### 1.1 Insertion d'une mesure (insertOne)

```javascript
db.telemetry.insertOne({
  ts: new Date(),
  meta: { machine_id: "pump-00", type: "pump", line: "ligne1", site: "tunis" },
  temperature: 41.2,
  vibration_rms: 1.35,
  current_a: 12.8,
  rpm: 2950
});