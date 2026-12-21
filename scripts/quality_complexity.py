"""Report business logic complexity and enforce the limit on changed functions."""

import argparse
from pathlib import Path
import re
import statistics
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
LIMIT = 10
SCOPES = {
    "Go": ("src/backend/internal/service", {".go"}),
    "TypeScript": ("src/frontend/src/features", {".ts", ".tsx"}),
}
HUNK = re.compile(r"^@@ .* \+(\d+)(?:,(\d+))? @@", re.MULTILINE)


def git(*args):
    return subprocess.check_output(
        ["git", "-c", "core.quotepath=false", *args], cwd=ROOT, encoding="utf-8"
    )


def source_file(name, folder, suffixes):
    path = Path(name)
    return (
        name.startswith(folder + "/")
        and path.suffix in suffixes
        and not path.name.endswith(("_test.go", ".test.ts", ".test.tsx",
                                    ".spec.ts", ".spec.tsx", ".d.ts"))
    )


def changed_ranges(base, filename, include_deletions=True):
    patch = git("diff", "--no-ext-diff", "--no-renames", "--unified=0",
                base, "HEAD", "--", filename)
    for start, count in HUNK.findall(patch):
        first = int(start)
        length = int(count or "1")

        if length or include_deletions:
            yield first, first + max(length - 1, 0)


def main():
    import lizard

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", help="Target branch SHA for PR comparison")
    args = parser.parse_args()
    base = git("merge-base", args.base, "HEAD").strip() if args.base else None
    tracked = git("ls-files", "-z").split("\0")
    changed = set()
    if base:
        changed = set(
            git("diff", "--name-only", "--no-renames", "-z", base, "HEAD").split("\0")
        )
    failures = 0
    for language, (folder, suffixes) in SCOPES.items():
        files = [name for name in tracked if source_file(name, folder, suffixes)]
        scores = []
        lines = 0
        for name in files:
            result = lizard.analyze_file(str(ROOT / name))
            lines += result.nloc
            ranges = list(changed_ranges(base, name)) if name in changed else []
            for function in result.function_list:
                score = function.cyclomatic_complexity
                scores.append(score)
                if score > LIMIT and any(
                    start <= function.end_line and end >= function.start_line
                    for start, end in ranges
                ):
                    failures += 1
                    print(f"{name}:{function.start_line}: {function.name} "
                          f"complexity {score} exceeds {LIMIT}")
        average = statistics.mean(scores) if scores else 0
        print(f"{language}: files={len(files)} NLOC={lines} functions={len(scores)} "
              f"mean={average:.2f} max={max(scores, default=0)} "
              f"above_limit={sum(score > LIMIT for score in scores)}")
    return int(failures > 0)


if __name__ == "__main__":
    sys.exit(main())
