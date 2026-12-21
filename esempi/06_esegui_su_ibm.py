"""Esempio 6: eseguire lo stato di Bell su un vero processore IBM.

Prerequisiti:
  1. Account gratuito su https://quantum.cloud.ibm.com (piano Open,
     fino a 10 minuti di QPU ogni 28 giorni).
  2. Creare una API key e copiare il CRN dell'istanza.
  3. Esportare le variabili d'ambiente (non scrivere la chiave nel codice):
       export IBM_QUANTUM_TOKEN="..."
       export IBM_QUANTUM_INSTANCE="crn:v1:..."

Un job da 1000 shot consuma pochi secondi di QPU, ma puo' restare in coda
da qualche minuto a qualche ora.
"""
import os

from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2 as Sampler


def main() -> None:
    service = QiskitRuntimeService(
        channel="ibm_quantum_platform",
        token=os.environ["IBM_QUANTUM_TOKEN"],
        instance=os.environ.get("IBM_QUANTUM_INSTANCE"),
    )
    backend = service.least_busy(operational=True, simulator=False)
    print(f"Processore scelto: {backend.name} ({backend.num_qubits} qubit)")

    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    qc.measure_all()

    # Transpiling: riscrive il circuito nei gate nativi del chip
    pm = generate_preset_pass_manager(backend=backend, optimization_level=1)
    isa_qc = pm.run(qc)
    print(f"Profondita' dopo il transpiling: {isa_qc.depth()}")

    job = Sampler(mode=backend).run([isa_qc], shots=1000)
    print(f"Job inviato: {job.job_id()}, in attesa del risultato...")
    conteggi = job.result()[0].data.meas.get_counts()
    print("Conteggi:", conteggi)
    errori = conteggi.get("01", 0) + conteggi.get("10", 0)
    print(f"Esiti 01/10 dovuti al rumore: {errori / 10:.1f}%")


if __name__ == "__main__":
    main()
