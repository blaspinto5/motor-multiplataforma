"""Comprueba el contrato JSON contra el ejecutable rs de Foundation."""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

def check(ok, msg):
    if not ok:
        raise ValueError(msg)

spec = json.loads(Path(__file__).with_name("faro_m0.json").read_text(encoding="utf-8"))
exe = Path(sys.argv[1] if len(sys.argv)>1 else "build").resolve()
if exe.is_dir():
    binaries = [p for name in ("rs","rs.exe") for p in exe.rglob(name) if p.is_file()]
    check(len(binaries)==1, "Indica la ruta al ejecutable rs de Foundation")
    exe = binaries[0]
with TemporaryDirectory() as tmp:
    tape = Path(tmp)/"faro.txt"
    save = Path(tmp)/"punto.rs05"
    def inputs(data):
        tape.write_text("".join(f"{tick} {action}\n" for tick,action in data),encoding="utf-8")
    def run(stop, source="-", dest="-"):
        return subprocess.check_output([str(exe),"faro",str(tape),str(stop),str(source),str(dest)],text=True).splitlines()
    inputs(spec["inputs"])
    end,cut = spec["last_tick"],spec["checkpoint_after_tick"]
    rows = run(end)
    check(len(rows)==end and rows==run(end), "Repetición divergente")
    check(rows==run(cut,"-",save)+run(end,save), "Restauración divergente")
    events=[]
    for tick,line in enumerate(rows,1):
        fields=line.split()
        check(int(fields[0])==tick and int(fields[6])==2*tick,"Reloj inesperado")
        events.extend([tick,x] for x in fields[7:])
    check(events==spec["expected_events"],"Eventos inesperados")
    for name in ("expected_checkpoint","expected_final"):
        target=spec[name]
        values=list(map(int,rows[target["tick"]-1].split()[:5]))
        check(values==[target[k] for k in ("tick","next_input","has_key","door_open","light_on")],name)
    reverse=sorted(spec["inputs"], key=lambda x:(x[0],x[1]))
    check(reverse!=spec["inputs"],"Falta el caso de orden en el paso 60")
    inputs(reverse)
    alt=run(end)
    check(alt[59].split()[3]=="0" and alt[60].split()[3]=="1","Orden incorrecto")
    print(f"Faro OK · {end} pasos · {len(events)} eventos · restauración en {cut} · orden alternativo 60/61")
