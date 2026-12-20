#!/bin/sh
(
  set -eu
  run=$(mktemp -d "${TMPDIR:-/tmp}/quantcheck.XXXXXXXX")
  printf 'Trial files in %s\n' "$run"
  export QC_TASKS=sample/tasks.jsonl QC_REFERENCE="$run/reference.jsonl"
  export QC_REFERENCE_MODEL=router-v1 QC_CANDIDATE_MODEL=router-v2 QC_MIN_PASSED=2
  export QC_TASKS_SHA256=1eab0e6bedee46af9b12486ed496cee865ba66e6073d9c2909c9c9ae1157bbed
  export QC_REFERENCE_SHA256=1801fda85ffb64a4e87e165fb8e92d24368a7bb34eaa6e7acd16299acc3713ee
  for name in reference regression fixed; do
    python3 -ISB examples/text/from_chat.py "$QC_TASKS" "sample/$name.jsonl" "$run/$name.jsonl"
  done

  export QC_CANDIDATE_SHA256=ed6151907c033285add1e97a329f6da2eeed734f0e78a039ffb1c1f91277525f
  rc=0
  python3 -ISB examples/text/ci/check.py "$run/regression.jsonl" "$run/hold.xml" || rc=$?
  printf 'First job exit %s (expected 1)\n' "$rc"
  [ "$rc" -eq 1 ] && [ -s "$run/hold.xml" ] || exit 2

  export QC_CANDIDATE_SHA256=de017d41f90ba0823e4107fe7493c0a4eb2d65da90d89744b77695c450405795
  python3 -ISB examples/text/ci/check.py "$run/fixed.jsonl" "$run/pass.xml"
  printf 'Corrected job passed\n'
)
