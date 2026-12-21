"""Esempio 3: teletrasporto quantistico.

Lo stato del qubit 0 (una rotazione Ry di angolo theta) viene trasferito
sul qubit 2 usando una coppia di Bell (qubit 1 e 2).

Qui le correzioni classiche sono scritte come gate controllati
(principio della misura differita), cosi' il circuito gira su qualsiasi
simulatore. Alla fine misuriamo solo il qubit 2: la probabilita' di
ottenere 1 deve essere sin^2(theta/2), come per lo stato originale.
"""
import math

from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler


def crea_circuito(theta: float) -> QuantumCircuit:
    qc = QuantumCircuit(3, 1)
    qc.ry(theta, 0)          # stato da teletrasportare
    qc.barrier()
    qc.h(1)                  # coppia di Bell tra qubit 1 e 2
    qc.cx(1, 2)
    qc.barrier()
    qc.cx(0, 1)              # misura di Bell di Alice (in forma unitaria)
    qc.h(0)
    qc.barrier()
    qc.cx(1, 2)              # correzioni di Bob
    qc.cz(0, 2)
    qc.measure(2, 0)
    return qc


def probabilita_uno(theta: float, shots: int = 4000) -> float:
    risultato = StatevectorSampler().run([crea_circuito(theta)], shots=shots).result()
    conteggi = risultato[0].data.c.get_counts()
    return conteggi.get("1", 0) / shots


if __name__ == "__main__":
    theta = math.pi / 3
    print(crea_circuito(theta).draw())
    print(f"P(1) misurata: {probabilita_uno(theta):.3f}")
    print(f"P(1) attesa:   {math.sin(theta / 2) ** 2:.3f}")
