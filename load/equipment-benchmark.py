import base64
from contextlib import ExitStack
from datetime import datetime
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import subprocess
import tempfile
import time


ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "src/backend"
POSTGRES_IMAGE = "postgres:18.6-bookworm"


def docker(*args, **kwargs):
    return subprocess.run(("docker", *args), **kwargs)


def mount(source, target, readonly=True):
    suffix = ",readonly" if readonly else ""
    return f"type=bind,source={source},target={target}{suffix}"


def wait_for(*args):
    for _ in range(60):
        if docker(*args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0:
            return
        time.sleep(1)
    raise RuntimeError(f"Container did not become ready: {args[1]}")


def start_container(stack, name, *args, env=None):
    docker("run", "-d", "--name", name, *args, env=env, check=True, stdout=subprocess.DEVNULL)
    stack.callback(docker, "rm", "-fv", name, stdout=subprocess.DEVNULL)


def build_variants(work):
    repository = BACKEND / "internal/repository/equipment.go"
    source, replacements = re.subn(
        r"(?m)^(\s*query := r\.db\.WithContext\(ctx\))\.Select\(\n(?:[^\n]*\n)*?\s*\)$",
        r"\1",
        repository.read_text(encoding="utf-8"),
    )
    if replacements != 1:
        raise RuntimeError("Could not identify the equipment list SQL projection")

    baseline = work / "baseline.go"
    baseline.write_text(source, encoding="utf-8")
    overlay = work / "overlay.json"
    overlay.write_text(json.dumps({"Replace": {str(repository): str(baseline)}}), encoding="utf-8")

    env = dict(os.environ, GOOS="linux", GOARCH="amd64", CGO_ENABLED="0")
    for variant, flags in (("all-fields", ("-overlay", str(overlay))), ("nine-fields", ())):
        subprocess.run(
            ("go", "build", *flags, "-o", str(work / variant), "./cmd"),
            cwd=BACKEND,
            env=env,
            check=True,
        )


def access_token(key):
    def encode(data):
        return base64.urlsafe_b64encode(data).rstrip(b"=")

    header = encode(b'{"alg":"HS256","typ":"JWT"}')
    claims = encode(json.dumps({"sub": 1, "role": "admin", "exp": int(time.time()) + 3600}).encode())
    message = header + b"." + claims
    return (message + b"." + encode(hmac.digest(key.encode(), message, hashlib.sha256))).decode()


def benchmark(work, results):
    init = work / "init"
    init.mkdir()
    for migration in (ROOT / "migrations").glob("*.up.sql"):
        shutil.copyfile(migration, init / migration.name)

    prefix = f"lab-track-load-{secrets.token_hex(4)}"
    postgres = f"{prefix}-pg"
    secret = secrets.token_hex(32)
    env = dict(os.environ, JWT_SECRET=secret, ACCESS_TOKEN=access_token(secret))
    exit_code = 0

    with ExitStack() as stack:
        docker("network", "create", prefix, check=True, stdout=subprocess.DEVNULL)
        stack.callback(docker, "network", "rm", prefix, stdout=subprocess.DEVNULL)
        start_container(
            stack, postgres, "--network", prefix,
            "--mount", mount(init, "/docker-entrypoint-initdb.d"),
            "-e", "POSTGRES_USER=bench", "-e", "POSTGRES_PASSWORD=bench",
            "-e", "POSTGRES_DB=bench", POSTGRES_IMAGE,
        )
        wait_for("exec", postgres, "pg_isready", "-h", "127.0.0.1", "-U", "bench", "-d", "bench")

        for variant in ("all-fields", "nine-fields"):
            api = f"{prefix}-api"
            print(f"Running {variant}", flush=True)
            with ExitStack() as run:
                start_container(
                    run, api, "--network", prefix,
                    "--mount", mount(work, "/bench"), "--entrypoint", f"/bench/{variant}",
                    "-e", f"POSTGRES_HOST={postgres}", "-e", "POSTGRES_PORT=5432",
                    "-e", "POSTGRES_USER=bench", "-e", "POSTGRES_PASSWORD=bench",
                    "-e", "POSTGRES_DB=bench", "-e", "JWT_SECRET",
                    "-e", "JWT_ACCESS_TOKEN_DURATION=1h", "-e", "JWT_REFRESH_TOKEN_DURATION=1h",
                    "-e", "MINIO_USE_SSL=false", POSTGRES_IMAGE,
                    env=env,
                )
                wait_for("exec", api, "bash", "-c", "</dev/tcp/127.0.0.1/8080")

                result = docker(
                    "run", "--rm", "--name", f"{prefix}-k6", "--user", "0", "--network", prefix,
                    "--mount", mount(ROOT / "load", "/scripts"),
                    "--mount", mount(results, "/results", readonly=False),
                    "-e", f"BASE_URL=http://{api}:8080", "-e", "ACCESS_TOKEN",
                    "grafana/k6:latest", "run", "--quiet",
                    f"--summary-export=/results/{variant}.json", "/scripts/equipment-list.js",
                    env=env,
                )
                if result.returncode not in (0, 99) or not (results / f"{variant}.json").is_file():
                    raise RuntimeError(f"k6 did not complete {variant} (exit code {result.returncode})")
                exit_code = exit_code or result.returncode

    return exit_code


def main():
    output = ROOT / "out/equipment-bench"
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="build-", dir=output) as temp:
        work = Path(temp)
        build_variants(work)
        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        results = output / f"{timestamp}-{secrets.token_hex(4)}"
        results.mkdir()
        print(f"k6 summaries: {results}", flush=True)
        return benchmark(work, results)


if __name__ == "__main__":
    raise SystemExit(main())
