"""Verifica che gli esempi diano i risultati attesi sul simulatore."""
import importlib.util
import math
from pathlib import Path

import pytest

ESEMPI = Path(__file__).resolve().parent.parent / "esempi"


def carica(nome: str):
    spec = importlib.util.spec_from_file_location(nome, ESEMPI / f"{nome}.py")
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


def test_bell_solo_00_e_11():
    conteggi = carica("01_stato_bell").esegui(shots=2000)
    assert set(conteggi) <= {"00", "11"}
    assert 800 < conteggi["00"] < 1200


def test_ghz_tutti_uguali():
    conteggi = carica("02_ghz").esegui(n=4, shots=1000)
    assert set(conteggi) <= {"0000", "1111"}


@pytest.mark.parametrize("theta", [0.0, math.pi / 3, math.pi / 2, math.pi])
def test_teletrasporto_conserva_lo_stato(theta):
    p = carica("03_teletrasporto").probabilita_uno(theta, shots=8000)
    assert abs(p - math.sin(theta / 2) ** 2) < 0.03


@pytest.mark.parametrize("marcato", ["101", "000", "110"])
def test_grover_trova_elemento_marcato(marcato):
    conteggi = carica("04_grover").esegui(marcato, shots=2000)
    assert max(conteggi, key=conteggi.get) == marcato
    assert conteggi[marcato] / 2000 > 0.85


def test_vqe_vicino_al_valore_esatto():
    vqe = carica("05_vqe")
    assert abs(vqe.esegui_vqe() - vqe.energia_esatta()) < 1e-3


def test_braket_locale():
    pytest.importorskip("braket")
    conteggi = carica("07_braket_locale").esegui(shots=1000)
    assert set(conteggi) <= {"00", "11"}
