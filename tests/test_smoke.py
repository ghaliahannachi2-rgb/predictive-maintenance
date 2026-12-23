"""
test_smoke.py — Tests de fumee (smoke tests) du projet.

Verifie les briques de base sans dependre de services externes :
- presence des fichiers cles du depot ;
- chargement du CSV de predictions et coherence des colonnes ;
- calcul des metriques ML (precision, recall, F1) sur predictions.csv ;
- presence du modele sauvegarde.

Usage :
    pytest -q tests/test_smoke.py
"""
import os
import pandas as pd
from sklearn.metrics import precision_score, recall_score, f1_score


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def test_fichiers_cles_presents():
    attendus = [
        "simulator/fleet.py",
        "ingestor/ingestor.py",
        "backend/main.py",
        "dashboard/app.py",
        "ml/train_model.py",
        "ml/predictions.csv",
        "docker-compose.yml",
        "README.md",
    ]
    for rel in attendus:
        assert os.path.exists(os.path.join(ROOT, rel)), f"fichier manquant : {rel}"


def test_predictions_colonnes():
    df = pd.read_csv(os.path.join(ROOT, "ml", "predictions.csv"))
    assert list(df.columns) == ["temperature", "vibration", "vraie_anomalie", "prediction"]
    assert len(df) == 7415


def test_metriques_baseline_v1():
    df = pd.read_csv(os.path.join(ROOT, "ml", "predictions.csv"))
    y_true = df["vraie_anomalie"].astype(int)
    y_pred = df["prediction"].astype(int)
    assert round(precision_score(y_true, y_pred, zero_division=0), 3) == 0.617
    assert round(recall_score(y_true, y_pred, zero_division=0), 4) == 0.9734
    assert round(f1_score(y_true, y_pred, zero_division=0), 4) == 0.7553


def test_modele_sauvegarde():
    assert os.path.exists(os.path.join(ROOT, "ml", "modele_isolation_forest.joblib"))