# v3 — tiled-frame glitch fix
Glitch: frames split into 3 repeated bands (user report).
Cause (measured): parallel render tabs with software GL. 100-frame test: 11 tiled at concurrency 4, 0 at 1.
Fix: render with --concurrency=1. Story files unchanged from v2.
Result (tools/tilecheck.py, all 1722 frames): v2 156 tiled -> v3 0 tiled.
