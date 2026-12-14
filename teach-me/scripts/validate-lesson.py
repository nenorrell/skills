#!/usr/bin/env python3
"""Check the structure and outcome coverage of a lesson plan, without grading it."""

import argparse
import json
import sys
from pathlib import Path


def unique_keys(pairs):
    obj = {}
    for key, value in pairs:
        if key in obj:
            raise ValueError(f"Duplicate JSON key {key!r}")
        obj[key] = value
    return obj


def reject_constant(value):
    raise ValueError(f"Invalid JSON constant {value}")


def nonblank(value):
    return isinstance(value, str) and bool(value.strip())


def fields(obj, path, names):
    if not isinstance(obj, dict):
        yield f"{path} must be an object"
        return
    for name in names:
        if not nonblank(obj.get(name)):
            yield f"{path}.{name} must be a nonblank string"


def errors(plan):
    yield from fields(plan, "plan", ["learner"])
    if not isinstance(plan, dict):
        return

    outcomes = plan.get("outcomes")
    if not isinstance(outcomes, dict) or not outcomes:
        yield "outcomes must map at least one ID to a learning outcome"
        return
    for key, outcome in outcomes.items():
        if not nonblank(key) or not nonblank(outcome):
            yield f"outcomes[{key!r}] needs a nonblank ID and a nonblank outcome string"

    evidence = plan.get("evidence")
    if not isinstance(evidence, dict):
        yield "evidence must be an object keyed by outcome ID"
        evidence = {}
    for key in outcomes:
        if key not in evidence:
            yield f"Missing evidence for outcome {key!r}"
    for key, item in evidence.items():
        if key not in outcomes:
            yield f"evidence[{key!r}] references an unknown outcome"
        yield from fields(item, f"evidence[{key!r}]", ["task", "criteria", "false_positive"])

    practice = plan.get("practice")
    if not isinstance(practice, list) or not practice:
        yield "practice must be a nonempty array"
        return
    covered = set()
    for i, activity in enumerate(practice):
        path = f"practice[{i}]"
        yield from fields(activity, path, ["guidance", "action", "feedback"])
        if not isinstance(activity, dict):
            continue
        supports = activity.get("supports")
        if not isinstance(supports, list) or not supports:
            yield f"{path}.supports must be a nonempty array of outcome IDs"
            continue
        for j, key in enumerate(supports):
            if not nonblank(key) or key not in outcomes:
                yield f"{path}.supports[{j}] must reference a known outcome ID, got {key!r}"
            else:
                covered.add(key)
    for key in outcomes:
        if key not in covered:
            yield f"Missing practice for outcome {key!r}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path, metavar="PLAN.json")
    args = parser.parse_args()
    try:
        plan = json.loads(args.plan.read_text(encoding="utf-8-sig"),
                          object_pairs_hook=unique_keys, parse_constant=reject_constant)
        issues = list(errors(plan))
    except (OSError, ValueError, RecursionError) as exc:
        parser.error(str(exc))
    if issues:
        for issue in issues:
            print(f"- {issue}", file=sys.stderr)
        return 1
    print("Lesson structure and references passed. Check teaching quality and alignment separately.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
