#!/usr/bin/env python3
"""Build the PUBLIC Run Lab demo (this folder) from nothing but a random seed.

Every run, route, heart-rate trace, song, shoe, race and date in this demo is invented here. Nothing is read from
anyone's Strava, Spotify or GPS data. Routes are made-up loops in Golden Gate Park and around Lake Merced in
San Francisco; songs are "Demo Artist N" / "Demo Track NN"; the whole story happens in a fictional spring and
summer (2025-03-03 .. 2025-08-31) and "today" is frozen at 2025-08-31.

This file itself is standard library only. Stage 1 (make_dumps) is pure Python. Stage 2 (build_site) hands those
fake runs to the Run Lab app's own importer and analysis so every chart, finding and plan in the demo is computed
by the real code. That needs a checkout of the Run Lab CODE (not its data) and a Python with Flask:

    # code-only checkout (git archive leaves out the gitignored data folder), then:
    <runlab>/.venv/bin/python runlab/_make_demo_data.py --runlab-code <code checkout> --front-end <web folder to ship>

Same seed gives byte-identical output.
"""
import argparse
import json
import math
import random
import shutil
import sys
import tempfile
from datetime import date, datetime, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
SEED = 7
MI = 1609.344
MAX_HR, REST_HR = 191, 56
TODAY = date(2025, 8, 31)
START, END = date(2025, 3, 3), date(2025, 8, 30)
TZ = "America/Los_Angeles"
ARTISTS = [f"Demo Artist {i}" for i in range(1, 11)]
MUSIC_SHIFT = {"Demo Artist 3": -3.0, "Demo Artist 7": 3.0}      # planted so the "music vs effort" finding has something to find
SHOES = {"g_demo_a": "Demo Trainer A", "g_demo_b": "Demo Trainer B"}


# ---------------------------------------------------------------- invented routes (San Francisco parks)
def loop(clat, clon, a, b, wiggle, phase, n=220):
    """A closed, slightly wobbly oval: a = half-width east-west (deg lon), b = half-height (deg lat)."""
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        pts.append((clat + b * math.sin(t) + wiggle * 0.5 * math.sin(5 * t + phase),
                    clon + a * math.cos(t) + wiggle * math.cos(3 * t + phase)))
    return pts


ROUTES = {
    "ggp_short": loop(37.7695, -122.4800, 0.0150, 0.0016, 0.0006, 0.3),
    "ggp_mid": loop(37.7699, -122.4830, 0.0210, 0.0020, 0.0007, 1.1),
    "ggp_long": loop(37.7692, -122.4860, 0.0270, 0.0018, 0.0008, 2.0),
    "ggp_lakes": loop(37.7712, -122.4740, 0.0110, 0.0030, 0.0009, 2.7),
    "merced": loop(37.7270, -122.4960, 0.0150, 0.0105, 0.0012, 0.8),
}


def _meters(a, b):
    dy = (b[0] - a[0]) * 111320
    dx = (b[1] - a[1]) * 111320 * math.cos(math.radians(a[0]))
    return math.hypot(dx, dy)


class Route:
    def __init__(self, pts, rng):
        self.pts = list(pts) + [pts[0]]
        self.cum = [0.0]
        for a, b in zip(self.pts, self.pts[1:]):
            self.cum.append(self.cum[-1] + _meters(a, b))
        self.length = self.cum[-1]
        self.shift = (rng.uniform(-0.0004, 0.0004), rng.uniform(-0.0004, 0.0004))
        self.offset = rng.uniform(0, self.length)
        self.reverse = rng.random() < 0.4

    def at(self, s):
        s = ((-s if self.reverse else s) + self.offset) % self.length
        lo, hi = 0, len(self.cum) - 1
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if self.cum[mid] <= s:
                lo = mid
            else:
                hi = mid
        f = (s - self.cum[lo]) / ((self.cum[hi] - self.cum[lo]) or 1)
        a, b = self.pts[lo], self.pts[hi]
        return (a[0] + (b[0] - a[0]) * f + self.shift[0], a[1] + (b[1] - a[1]) * f + self.shift[1])


def best_effort(dist, t, target):
    best, j = None, 0
    for i in range(len(dist)):
        while j < len(dist) - 1 and dist[j] - dist[i] < target:
            j += 1
        if dist[j] - dist[i] >= target:
            span = t[j] - t[i]
            if best is None or span < best:
                best = span
    return best


# ---------------------------------------------------------------- stage 1: invented runs
def make_run(rid, day, start_hour, kind, dist_m, progress, prev_day_run, shoe, route_name, rng):
    thr_speed = 2.85 + 0.40 * progress                   # threshold speed grows with fitness (m/s)
    kind_mult = {"easy": 0.84, "long": 0.80, "tempo": 0.99, "short": 0.90, "fast_easy": 0.92}[kind]
    v_goal = thr_speed * kind_mult * rng.uniform(0.97, 1.03)
    route = Route(ROUTES[route_name], rng)
    evening = start_hour >= 16
    eff_shift = (-3.0 if evening else 0.0) + (4.0 if prev_day_run else 0.0) + (2.5 if shoe == "g_demo_b" else 0.0)
    t = covered = ar = 0.0
    hr_state = None
    samples, songs, song_end, artist, stop_left, step = [], [], -1.0, None, 0, 3
    while covered < dist_m:
        ar = 0.9 * ar + rng.gauss(0, 0.05)
        moving = True
        if stop_left > 0:
            stop_left -= step
            v, moving = 0.0, False
        else:
            if rng.random() < 0.0035:
                stop_left = rng.randint(6, 40)
            v = max(1.4, v_goal * (1 + ar))
        if moving:
            v *= min(1.0, 0.82 + 0.18 * (t / 420))
        covered += v * step
        minutes = t / 60
        ratio = v / thr_speed if moving else 0.0
        frac = 0.73 + 1.2 * (min(1.15, max(0.5, ratio)) - 0.85) if moving else 0.55
        frac += 0.06 * (minutes / 60) + (0.0 if minutes > 4 else -0.07 * (1 - minutes / 4))
        if t >= song_end:
            artist = rng.choice(ARTISTS)
            n = rng.randint(1, 20)
            songs.append({"start_s": t, "end_s": t + rng.randint(150, 260), "artist": artist,
                          "track": f"Demo Track {n:02d}", "uri": f"demo:track:{ARTISTS.index(artist) + 1}-{n:02d}"})
            song_end = songs[-1]["end_s"]
        target = REST_HR + (MAX_HR - REST_HR) * min(1.0, max(0.3, frac)) + eff_shift + MUSIC_SHIFT.get(artist, 0.0)
        hr_state = (REST_HR + 35) if hr_state is None else hr_state + (target - hr_state) * (step / 45)
        hr = hr_state + rng.gauss(0, 0.7)
        cad = 0 if not moving else max(70, 82 + 5.5 * (v - 2.6) - 0.6 * (shoe == "g_demo_b") + rng.gauss(0, 1.3))
        lat, lng = route.at(covered)
        alt = 60 + 14 * math.sin(covered / 700) + 6 * math.sin(covered / 230)
        samples.append((t, hr, v, cad, covered, moving, lat, lng, alt))
        t += step
    k = max(1, math.ceil(len(samples) / 900))
    samples = samples[::k]
    times = [int(s[0]) for s in samples]
    dist = [round(s[4], 1) for s in samples]
    moving_s = int(sum(step * k for s in samples if s[5]))
    by_mile = {}
    for smp, d in zip(samples, dist):
        by_mile.setdefault(int(d // MI), []).append(smp)
    laps = []
    for mile in sorted(by_mile):
        seg = by_mile[mile]
        laps.append({"distance": (dist[-1] - mile * MI) if mile == max(by_mile) else MI,
                     "moving_time": int(sum(step * k for s in seg if s[5])),
                     "avg_hr": sum(s[1] for s in seg) / len(seg), "max_hr": max(s[1] for s in seg)})
    hrs = [s[1] for s in samples]
    efforts = []
    for label, target_m in (("Fastest1k", 1000), ("FastestMile", MI), ("Fastest5k", 5000), ("Fastest10k", 10000)):
        if dist_m >= target_m:
            be = best_effort(dist, times, target_m)
            if be:
                efforts.append({"type_value": label, "value": int(be)})
    local = datetime(day.year, day.month, day.day, start_hour, rng.randint(0, 59), rng.randint(0, 59))
    part = "Morning" if start_hour < 11 else "Lunch" if start_hour < 15 else "Evening"
    names = {"easy": [f"{part} run", f"{part} run", "Easy run", "Recovery jog"], "long": ["Long run", "Sunday long"],
             "tempo": ["Tempo", "Threshold day"], "short": ["Quick one", "Shakeout"], "fast_easy": [f"{part} run"]}
    return {
        "activity": {"id": str(rid), "name": rng.choice(names[kind]), "sport_type": "Run", "start_local": local.isoformat(),
                     "gear_id": shoe, "timezone": TZ,
                     "summary": {"distance": round(dist[-1], 1), "moving_time": moving_s, "elapsed_time": times[-1],
                                 "elevation_gain": round(sum(max(0, b[8] - a[8]) for a, b in zip(samples, samples[1:])), 1),
                                 "avg_cadence": round(sum(s[3] for s in samples if s[5]) / max(1, sum(1 for s in samples if s[5])), 2),
                                 "relative_effort": int(sum(max(0, h - 120) for h in hrs) / len(hrs) * times[-1] / 600)}},
        "streams": {"time": times, "heart_rate": [round(h) for h in hrs], "velocity_smooth": [round(s[2], 3) for s in samples],
                    "cadence": [round(s[3]) for s in samples], "distance": dist, "moving": [s[5] for s in samples],
                    "location": [[round(s[6], 6), round(s[7], 6)] for s in samples], "altitude": [round(s[8], 1) for s in samples]},
        "plays": songs,
        "performance": {"average_heartrate": sum(hrs) / len(hrs), "max_heartrate": round(max(hrs)), "laps": laps, "best_efforts": efforts},
    }


def schedule(rng):
    """(date, kind, miles, hour) with a believable weekly shape that grows over time and a two-week break."""
    out, d = [], START
    total = (END - START).days
    gap = (date(2025, 6, 16), date(2025, 6, 29))
    while d <= END:
        progress = (d - START).days / total
        dow = d.weekday()
        pattern = {1, 3, 6} if progress < 0.3 else {1, 3, 5, 6}
        if gap[0] <= d <= gap[1]:
            d += timedelta(days=1)
            continue
        if (dow in pattern and rng.random() > 0.12) or (dow == 0 and rng.random() < (0.12 if progress > 0.5 else 0.05)) or (dow == 4 and rng.random() < 0.06):
            if dow == 6:
                kind, miles = "long", 4.5 + 6.5 * progress + rng.uniform(-0.6, 0.6)
            elif dow == 1 and progress > 0.2 and rng.random() < 0.65:
                kind, miles = "tempo", 3.0 + 2.2 * progress + rng.uniform(-0.3, 0.3)
            elif rng.random() < 0.18:
                kind, miles = "fast_easy", 3.0 + 2.0 * progress + rng.uniform(-0.5, 0.5)
            elif rng.random() < 0.15:
                kind, miles = "short", 1.5 + rng.uniform(0, 1.2)
            else:
                kind, miles = "easy", 2.8 + 2.4 * progress + rng.uniform(-0.6, 0.8)
            hour = rng.choices([7, 8, 9, 12, 13, 17, 18, 19], weights=[6, 6, 3, 3, 2, 10, 10, 5])[0]
            out.append((d, kind, max(1.2, miles), hour))
        d += timedelta(days=1)
    return out


def pick_route(kind, miles, rng):
    if kind == "long" and rng.random() < 0.35:
        return "merced"
    if miles < 3.2:
        return rng.choice(["ggp_short", "ggp_lakes"])
    if miles < 5.0:
        return rng.choice(["ggp_mid", "ggp_lakes", "ggp_short"])
    return rng.choice(["ggp_long", "ggp_mid"])


def make_dumps(seed=SEED):
    rng = random.Random(seed)
    sched = schedule(rng)
    ran = {d for d, *_ in sched}
    dumps = []
    for i, (d, kind, miles, hour) in enumerate(sched):
        progress = (d - START).days / (END - START).days
        shoe = "g_demo_a" if d < date(2025, 6, 1) or rng.random() < 0.45 else "g_demo_b"
        prev = (d - timedelta(days=1)) in ran
        dumps.append(make_run(9100000000 + i, d, hour, kind, miles * MI, progress, prev, shoe, pick_route(kind, miles, rng), rng))
    return dumps


# ---------------------------------------------------------------- stage 2: let Run Lab's own code compute everything
def build_site(code_dir, front_end, out_dir, seed=SEED):
    sys.path.insert(0, str(code_dir))
    import db                                                   # Run Lab code
    from analysis import fitness
    from ingest.strava_import import import_dump, local_to_utc
    from tools import export_static
    from server import create_app

    dumps = make_dumps(seed)
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "demo.db"                            # the name "demo.db" switches on the app's "Demo data" label
        conn = db.connect(path)
        for dump in dumps:
            import_dump(conn, dump)
            base = datetime.strptime(local_to_utc(dump["activity"]["start_local"], TZ), "%Y-%m-%dT%H:%M:%SZ")
            for s in dump["plays"]:
                a, b = base + timedelta(seconds=s["start_s"]), base + timedelta(seconds=s["end_s"])
                conn.execute("INSERT OR IGNORE INTO plays (start_utc, end_utc, ms_played, track, artist, album, spotify_uri) VALUES (?,?,?,?,?,?,?)",
                             (a.strftime("%Y-%m-%dT%H:%M:%SZ"), b.strftime("%Y-%m-%dT%H:%M:%SZ"), int((s["end_s"] - s["start_s"]) * 1000),
                              s["track"], s["artist"], "Demo Album", s["uri"]))
        per_shoe = {g: sum(d["activity"]["summary"]["distance"] for d in dumps if d["activity"]["gear_id"] == g) for g in SHOES}
        fitness.set_setting(conn, "gear_names", SHOES)
        fitness.set_setting(conn, "gear_info", {g: {"distance_m": int(m), "retired": False} for g, m in per_shoe.items()})
        fitness.set_setting(conn, "shoes", {"g_demo_a": {"start_mi": 40, "limit_mi": 400}, "g_demo_b": {"start_mi": 0, "limit_mi": 400}})
        fitness.set_setting(conn, "calc_defaults", {"pace_s": 585, "stop_every_mi": 3.1, "stop_min": 1.0})
        # two made-up races in the log
        for rd, name, dm, ts in (("2025-05-11", "Demo Park 5K", 5000, 1560), ("2025-07-20", "Demo Lake 10K", 10000, 3280)):
            conn.execute("INSERT INTO race_log (race_date, name, distance_m, time_s, run_id, event, nyrr, notes, created_at) VALUES (?,?,?,?,?,?,?,?,?)",
                         (rd, name, dm, ts, None, None, 0, "Made-up demo race", "2025-08-31T00:00:00Z"))
        conn.commit()
        client = create_app(path, today=lambda: TODAY).test_client()
        r = client.post("/api/plan", json={"goal": "Half marathon", "race_date": "2025-10-19", "start_date": "2025-07-28",
                                           "days_per_week": 4, "long_run_dow": 6, "name": "Demo Half Marathon"})
        if r.status_code >= 300:
            raise SystemExit(f"plan failed: {r.get_json()}")
        conn.close()

        stage = Path(tmp) / "site"
        export_static.export(path, stage, trim_m=400, today=TODAY, now=datetime(2025, 8, 31, 12, 0, 0))
        (stage / "lineup.json").unlink(missing_ok=True)         # watch-face file: not part of the demo
        meta_path = stage / "data" / "meta.json"
        meta = json.loads(meta_path.read_text())
        meta["exported_at"] = "2025-08-31T12:00:00Z"
        meta_path.write_text(json.dumps(meta, separators=(",", ":")))
        # swap in the shipped front end (the app's own files plus the small demo edits), keep the generated data
        fe = Path(front_end)
        for name in ("css", "js", "icons"):
            shutil.rmtree(stage / name)
            shutil.copytree(fe / name, stage / name)
        for name in ("index.html", "manifest.webmanifest"):
            shutil.copy(fe / name, stage / name)
        out_dir = Path(out_dir)
        for item in stage.iterdir():
            dest = out_dir / item.name
            if dest.is_dir():
                shutil.rmtree(dest)
            elif dest.exists():
                dest.unlink()
            shutil.move(str(item), str(dest))
    return len(dumps)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--runlab-code", required=True, help="a checkout of the Run Lab CODE (db.py, analysis/, ingest/, server.py, tools/, web/, config/)")
    ap.add_argument("--front-end", required=True, help="the web folder to ship (css, js, icons, index.html, manifest) with demo edits applied")
    ap.add_argument("--out", default=str(HERE), help="output folder (default: this folder)")
    ap.add_argument("--seed", type=int, default=SEED)
    args = ap.parse_args()
    n = build_site(args.runlab_code, args.front_end, args.out, args.seed)
    print(f"Wrote {n} invented runs to {args.out}")
