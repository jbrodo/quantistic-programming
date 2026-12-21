"""Esempio 1: stato di Bell, il primo circuito con entanglement.

H sul qubit 0 crea una sovrapposizione, CNOT la "copia" sul qubit 1.
Misurando si ottiene sempre 00 oppure 11, ciascuno con probabilita' ~50%.
"""
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler


def crea_circuito() -> QuantumCircuit:
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    qc.measure_all()
    return qc


def esegui(shots: int = 1000) -> dict[str, int]:
    risultato = StatevectorSampler().run([crea_circuito()], shots=shots).result()
    return risultato[0].data.meas.get_counts()


if __name__ == "__main__":
    print(crea_circuito().draw())
    print("Conteggi:", esegui())
