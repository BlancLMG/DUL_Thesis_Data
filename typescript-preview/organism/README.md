# Threads that Sing (vendored)

Single-file prototype embedded under the map. Do not edit `threads-that-sing.html`; edit `template.html`.

```
python3 derive.py   # reads ../data/*.json, writes data/hist_compact.json, golden compact, id-match-report.json
python3 build.py    # writes threads-that-sing.html
```

`?embed=1` hides the organism's own header and historical panel; the parent page drives it by `postMessage`
(see `AGENTS.md`, "Shared temporal controller"). Without `embed`, a plain month stepper is available for review.
`data/id-match-report.json` lists every connection/facility ID that has no counterpart on either side.
