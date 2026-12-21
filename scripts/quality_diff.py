"""Check coverage and duplication of added or modified business logic lines."""

import argparse
from collections import defaultdict
import json
from pathlib import Path
import re
import sys

from quality_complexity import ROOT, SCOPES, changed_ranges, git, source_file


MIN_COVERAGE = 80
MAX_DUPLICATION = 3
GO_BLOCK = re.compile(r"(.+):(\d+)\.\d+,(\d+)\.(\d+) (\d+) (\d+)")


def new_lines(base):
    changed = {language: {} for language in SCOPES}
    for name in git("diff", "--name-only", "--diff-filter=AM", "--no-renames",
                    "-z", base, "HEAD").split("\0"):
        for language, (folder, suffixes) in SCOPES.items():
            if source_file(name, folder, suffixes):
                source = git("show", f"HEAD:{name}").split("\n")
                lines = {
                    line
                    for first, last in changed_ranges(base, name, include_deletions=False)
                    for line in range(first, last + 1)
                    if source[line - 1].strip()
                }
                if lines:
                    changed[language][name] = lines
    return changed


def go_coverage(path):
    module = next(line.split()[1] for line in
                  (ROOT / "src/backend/go.mod").read_text(encoding="utf-8").splitlines()
                  if line.startswith("module "))
    lines = defaultdict(dict)
    header, *blocks = path.read_text(encoding="utf-8").splitlines()
    if not header.startswith("mode: ") or not blocks:
        raise ValueError(f"No Go coverage data in {path}")
    for block in blocks:
        match = GO_BLOCK.fullmatch(block)
        if match is None:
            raise ValueError(f"Invalid Go coverage block: {block}")
        file, start, end, column, statements, hits = match.groups()
        name = "src/backend/" + file.replace("\\", "/").removeprefix(module + "/")
        for line in range(int(start), int(end) + (int(column) != 1)):
            if int(statements):
                lines[name][line] = int(hits) > 0 or lines[name].get(line, False)
    return lines


def typescript_coverage(path):
    lines = {}
    current = None
    frontend = ROOT / "src/frontend"
    for record in path.read_text(encoding="utf-8").splitlines():
        if record.startswith("SF:"):
            file = Path(record[3:].replace("\\", "/"))
            current = lines.setdefault((frontend / file).relative_to(ROOT).as_posix(), {})
        elif record.startswith("DA:"):
            line, hits, *_ = record[3:].split(",")
            line = int(line)
            current[line] = int(hits) > 0 or current.get(line, False)
        elif record == "end_of_record":
            current = None
    if not lines:
        raise ValueError(f"No LCOV source records in {path}")
    return lines


def duplicate_lines(path):
    report = json.loads(path.read_text(encoding="utf-8"))
    if report["statistics"]["total"]["sources"] <= 0:
        raise ValueError(f"No source files scanned in {path}")
    lines = defaultdict(set)
    for clone in report["duplicates"]:
        for fragment in (clone["firstFile"], clone["secondFile"]):
            file = Path(fragment["name"].replace("\\", "/"))
            name = (ROOT / file).relative_to(ROOT).as_posix()
            lines[name].update(range(fragment["start"], fragment["end"] + 1))
    return lines


def check_coverage(language, changed, coverage):
    missing = changed.keys() - coverage.keys() if language == "TypeScript" else set()
    for name in sorted(missing):
        print(f"{name}: missing LCOV source record")
    total = covered = 0
    for name, lines in changed.items():
        measured = coverage.get(name, {})
        for line in sorted(lines & measured.keys()):
            total += 1
            if measured[line]:
                covered += 1
            else:
                print(f"{name}:{line}: changed line is uncovered")
    if not total:
        print(f"{language}: no changed executable lines in the coverage profile")
    else:
        print(f"{language}: changed line coverage {covered / total:.2%} ({covered}/{total})")
    return not missing and covered * 100 >= MIN_COVERAGE * total


def check_duplication(changed, duplicates):
    total = duplicated = 0
    for files in changed.values():
        for name, lines in files.items():
            matches = lines & duplicates.get(name, set())
            total += len(lines)
            duplicated += len(matches)
            if matches:
                print(f"{name}: duplicated changed lines {', '.join(map(str, sorted(matches)))}")
    if not total:
        print("No added or modified business logic lines to check for duplication")
    else:
        print(f"Changed line duplication {duplicated / total:.2%} ({duplicated}/{total})")
    return duplicated * 100 <= MAX_DUPLICATION * total


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", required=True, help="Target branch SHA for PR comparison")
    parser.add_argument("--duplication-only", action="store_true", help="Skip checking coverage reports")
    args = parser.parse_args()
    base = git("merge-base", args.base, "HEAD").strip()
    changed = new_lines(base)
    if args.duplication_only:
        return int(not check_duplication(
            changed, duplicate_lines(ROOT / "out/quality/jscpd-report.json")
        ))
    coverage_checks = [
        check_coverage("Go", changed["Go"], go_coverage(ROOT / "src/backend/coverage.out")),
        check_coverage("TypeScript", changed["TypeScript"],
                       typescript_coverage(ROOT / "src/frontend/coverage/lcov.info")),
    ]
    duplicates_ok = check_duplication(
        changed, duplicate_lines(ROOT / "out/quality/jscpd-report.json")
    )
    return int(not all(coverage_checks) or not duplicates_ok)


if __name__ == "__main__":
    sys.exit(main())
