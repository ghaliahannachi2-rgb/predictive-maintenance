// =============================================================
// 01_validation.js — Validation des données MongoDB (NOS-02)
// =============================================================
// MongoDB n'autorise pas l'option "validator" sur une collection
// time-series (erreur InvalidOptions), ni via createCollection
// ni via collMod. La validation des mesures est donc faite en
// amont par l'ingestor (champs obligatoires, plages, machine
// connue, doublon machine_id + ts). Ce script vérifie la
// structure time-series, les index et rappelle les règles.
// =============================================================

use("usine");

// --- 1. Vérifier / créer la collection time-series ---
const infos = db.getCollectionInfos({ name: "telemetry" });
if (infos.length === 0) {
  db.createCollection("telemetry", {
    timeseries: {
      timeField: "ts",
      metaField: "meta",
      granularity: "seconds"
    },
    expireAfterSeconds: 60 * 60 * 24 * 30
  });
  print("[OK] collection time-series telemetry creee (TTL 30 jours)");
} else {
  print("[INFO] collection telemetry existe deja - pas recreee");
  printjson(infos[0].options);
}

// --- 2. Index utile pour les requêtes par machine ---
try {
  db.telemetry.createIndex({ "meta.machine_id": 1, ts: -1 });
  print("[OK] index { meta.machine_id: 1, ts: -1 }");
} catch (e) {
  print("[INFO] index deja present ou non cree : " + e.message);
}

// --- 3. Rappel des règles de validation (applicative) ---
print("");
print("Regles de validation appliquees par l'ingestor :");
print("  - champs obligatoires : ts, meta.machine_id, temperature, vibration_rms, current_a, rpm");
print("  - meta.machine_id : ^(pump|motor|compressor)-[0-9]{2}$");
print("  - type dans {pump, motor, compressor}, line dans {ligne1, ligne2}, site = tunis");
print("  - temperature dans [0, 150] C, vibration_rms dans [0, 20], current_a dans [0, 100], rpm dans [0, 5000]");
print("  - machine_id doit exister dans le referentiel PostgreSQL (sinon quarantaine)");
print("  - doublon (machine_id, ts) ignore (idempotence)");
print("");

// --- 4. Test : insertion valide ---
try {
  db.telemetry.insertOne({
    ts: new Date(),
    meta: { machine_id: "pump-00", type: "pump", line: "ligne1", site: "tunis" },
    temperature: 40.5,
    vibration_rms: 1.2,
    current_a: 12.1,
    rpm: 2950
  });
  print("[OK] insertion valide acceptee");
} catch (e) {
  print("[ERREUR] insertion valide refusee : " + e.message);
}

// --- 5. Test : insertion avec machine inconnue ---
try {
  db.telemetry.insertOne({
    ts: new Date(),
    meta: { machine_id: "INVALID", type: "pump", line: "ligne1", site: "tunis" },
    temperature: 40,
    vibration_rms: 1,
    current_a: 12,
    rpm: 2950
  });
  print("[ATTENTION] insertion machine inconnue acceptee par MongoDB (validation applicative)");
  print("  -> l'ingestor doit la rejeter / la mettre en quarantaine");
} catch (e) {
  print("[OK] insertion machine inconnue rejetee : " + e.message);
}

// --- 6. Nettoyage des documents de test ---
db.telemetry.deleteMany({ "meta.machine_id": { $in: ["pump-00", "INVALID"] } });
print("[OK] documents de test supprimes");