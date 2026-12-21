"""Esempio 2: stato GHZ, entanglement su N qubit.

(|00...0> + |11...1>)/sqrt(2): tutti i qubit danno lo stesso esito.
"""
import sys

from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler


def crea_circuito(n: int = 5) -> QuantumCircuit:
    qc = QuantumCircuit(n)
    qc.h(0)
    for i in range(n - 1):
        qc.cx(i, i + 1)
    qc.measure_all()
    return qc


def esegui(n: int = 5, shots: int = 1000) -> dict[str, int]:
    risultato = StatevectorSampler().run([crea_circuito(n)], shots=shots).result()
    return risultato[0].data.meas.get_counts()


if __name__ == "__main__":
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 5
    print(crea_circuito(n).draw())
    print("Conteggi:", esegui(n))
