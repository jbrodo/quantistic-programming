"""Esempio 5: VQE, algoritmo ibrido classico-quantistico.

Stima l'energia dello stato fondamentale della molecola H2 (distanza
0,735 Angstrom, base STO-3G, ridotta a 2 qubit). Un ottimizzatore
classico (COBYLA di SciPy) cambia gli angoli del circuito finche'
l'energia misurata non smette di scendere.

Valore esatto atteso: circa -1,857 Hartree.
"""
import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import ParameterVector
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp
from scipy.optimize import minimize

HAMILTONIANO_H2 = SparsePauliOp.from_list([
    ("II", -1.052373245772859),
    ("IZ", 0.39793742484318045),
    ("ZI", -0.39793742484318045),
    ("ZZ", -0.01128010425623538),
    ("XX", 0.18093119978423156),
])


def ansatz(ripetizioni: int = 2) -> QuantumCircuit:
    """Circuito parametrico: rotazioni Ry alternate a CNOT."""
    theta = ParameterVector("θ", 2 * (ripetizioni + 1))
    qc = QuantumCircuit(2)
    k = 0
    for strato in range(ripetizioni + 1):
        qc.ry(theta[k], 0)
        qc.ry(theta[k + 1], 1)
        k += 2
        if strato < ripetizioni:
            qc.cx(0, 1)
    return qc


def energia_esatta() -> float:
    return float(np.linalg.eigvalsh(HAMILTONIANO_H2.to_matrix()).min())


def esegui_vqe(seed: int = 7) -> float:
    circuito = ansatz()
    stimatore = StatevectorEstimator()

    def costo(parametri: np.ndarray) -> float:
        job = stimatore.run([(circuito, HAMILTONIANO_H2, parametri)])
        return float(job.result()[0].data.evs)

    x0 = np.random.default_rng(seed).uniform(-np.pi, np.pi, circuito.num_parameters)
    risultato = minimize(costo, x0, method="COBYLA", options={"maxiter": 500})
    return float(risultato.fun)


if __name__ == "__main__":
    print(ansatz().draw())
    print(f"Energia VQE:    {esegui_vqe():.6f} Ha")
    print(f"Energia esatta: {energia_esatta():.6f} Ha")
