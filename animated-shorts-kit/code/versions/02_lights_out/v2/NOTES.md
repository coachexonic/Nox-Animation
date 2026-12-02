# v2 — AO halo fix
Glitch: dark smudge around Junjun's head near walls + black shoes.
Cause (measured): screen-space AO. Render with exp ao=0 removes it.
Why: AO counted the character card (in front of the wall) as an occluder for the wall behind it.
Fix: engine/look/premium.ts AO_FRAG — samples more than 0.08–0.2 m IN FRONT of the pixel are ignored.
Same moment f327 (10.9 s): mean brightness 81.2 -> 98.3, pixels darker than 40: 33.3% -> 14.8%.
f600: 94.4 -> 102.7, 18.8% -> 12.0%.
