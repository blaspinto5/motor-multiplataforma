"""Python 3. Prueba de despacho sintética. Una calle, una unidad por paso."""
from random import Random
from statistics import mean

def run(jobs, lookahead):
    # Cada posición representa el destino final del compromiso existente.
    agents = [(0, x) for x in range(0, 101, 10)]
    waits, distance = [], 0
    now = 0
    starts = [0]*len(agents)
    for arrival, x, duration in jobs:
        now = max(arrival, now)
        if not lookahead:
            now = max(now, min(t for t, _ in agents))
        elif lookahead == 1:
            now = max(now, min(starts))
        eta, travel, i = min(
            (max(now, t) + abs(end-x), abs(end-x), i)
            for i, (t, end) in enumerate(agents)
            if lookahead == 2 or t <= now or (lookahead == 1 and starts[i] <= now))
        starts[i] = max(now, agents[i][0])
        agents[i] = eta+duration, x
        waits.append(eta-arrival)
        distance += travel
    return mean(waits), sorted(waits)[(95*len(waits)-1)//100], distance, max(t for t,_ in agents)

for interval in (1, 3, 10):
    for mode in (0,1,2):
        records = []
        for seed in range(30):
            rng = Random(seed)
            jobs = [(i*interval, rng.randint(0,100), rng.randint(2,15)) for i in range(200)]
            records.append(run(jobs, mode))
        print(interval, ["libres","ETA-limitada","ETA"][mode], *(round(mean(x),2) for x in zip(*records)))
# Buscar un caso corto donde el criterio de llegada eleva la espera media.
for seed in range(100):
    rng = Random(seed)
    jobs = [(i*3, rng.randint(0,100), rng.randint(2,15)) for i in range(20)]
    a,b=run(jobs,False),run(jobs,1)
    if b[0]>a[0]:
        print('contraejemplo',seed,a,b)
        break
