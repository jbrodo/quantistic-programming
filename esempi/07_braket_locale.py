"""Esempio 7: lo stesso stato di Bell con l'SDK di Amazon Braket.

Usa il simulatore locale gratuito. Per un QPU reale basta sostituire
LocalSimulator() con AwsDevice("<ARN del dispositivo>") dopo aver
configurato le credenziali AWS: ogni task costa 0,30 $ + un prezzo a shot.

Installazione: pip install -r requirements-braket.txt
"""
from braket.circuits import Circuit
from braket.devices import LocalSimulator


def crea_circuito() -> Circuit:
    return Circuit().h(0).cnot(0, 1)


def esegui(shots: int = 1000) -> dict[str, int]:
    task = LocalSimulator().run(crea_circuito(), shots=shots)
    return dict(task.result().measurement_counts)


if __name__ == "__main__":
    print(crea_circuito())
    print("Conteggi:", esegui())
