"""Esempio 4: algoritmo di Grover su 3 qubit.

Cerca un elemento "marcato" tra 2^3 = 8 possibilita'. Con ~sqrt(8)
iterazioni (qui 2) la soluzione esce con probabilita' ~94%,
contro il 12,5% di un tentativo a caso.
"""
import sys

from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler


def oracolo(marcato: str) -> QuantumCircuit:
    """Inverte la fase dello stato |marcato> (bit piu' a destra = qubit 0)."""
    n = len(marcato)
    qc = QuantumCircuit(n, name="oracolo")
    zeri = [i for i, bit in enumerate(reversed(marcato)) if bit == "0"]
    if zeri:
        qc.x(zeri)
    qc.h(n - 1)
    qc.mcx(list(range(n - 1)), n - 1)
    qc.h(n - 1)
    if zeri:
        qc.x(zeri)
    return qc


def diffusore(n: int) -> QuantumCircuit:
    """Inversione attorno alla media."""
    qc = QuantumCircuit(n, name="diffusore")
    qc.h(range(n))
    qc.x(range(n))
    qc.h(n - 1)
    qc.mcx(list(range(n - 1)), n - 1)
    qc.h(n - 1)
    qc.x(range(n))
    qc.h(range(n))
    return qc


def crea_circuito(marcato: str = "101", iterazioni: int = 2) -> QuantumCircuit:
    n = len(marcato)
    qc = QuantumCircuit(n)
    qc.h(range(n))
    for _ in range(iterazioni):
        qc.compose(oracolo(marcato), inplace=True)
        qc.compose(diffusore(n), inplace=True)
    qc.measure_all()
    return qc


def esegui(marcato: str = "101", shots: int = 1000) -> dict[str, int]:
    risultato = StatevectorSampler().run([crea_circuito(marcato)], shots=shots).result()
    return risultato[0].data.meas.get_counts()


if __name__ == "__main__":
    marcato = sys.argv[1] if len(sys.argv) > 1 else "101"
    conteggi = esegui(marcato)
    print("Conteggi:", dict(sorted(conteggi.items(), key=lambda kv: -kv[1])))
