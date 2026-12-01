# Higgsfield prompts: SEINSEG cinematic

## Shared style (append to every prompt)

> Photorealistic premium private security company commercial set in modern Tegucigalpa, Honduras. Realistic Latin
> American architecture, authentic tropical landscaping, natural human proportions, realistic skin textures,
> physically accurate lighting, cinematic color grading, subtle film grain, premium commercial cinematography,
> smooth controlled camera movement, realistic equipment, 35mm cinematic lens, 16:9 landscape composition.
> No CGI look, no science fiction, no holograms, no distorted hands, no floating objects, no artificial text,
> no weapons, no exaggerated action.

## Guard uniform (continuity)

White short-sleeve button-up shirt with two chest pockets; navy shoulder epaulettes with two thin yellow stripes;
**full-color SEINSEG shield monogram on the left chest**; **Honduras flag patch on the upper sleeve**;
small silver name plate; **navy cap with the white SEINSEG logo centered on the front**; navy trousers; black belt.

Master identity reference: Higgsfield image job `e3cd6fca-706f-4aab-9352-717be30e6285` (scene 01 keyframe).
Logo references uploaded to Higgsfield: color `60ab9944-7f77-489b-af59-d46b65772807`, white-on-navy
`ad06518c-e4e6-47c5-92f3-3209ed1a7ee7`.

## Scenes

Keyframes are image jobs used as the `start_image` of each video. Model used for video: **MAGI-2** (`magi_2`), 16:9, no audio.

| # | File | Keyframe job | Motion prompt (video) |
|---|------|--------------|------------------------|
| 01 | `01-guard-intro.mp4` | `e3cd6fca-706f-4aab-9352-717be30e6285` | Slow steady dolly pull-back from the guard's face as the first morning light rises over the hills; he holds a calm confident gaze, breathes naturally, a slight nod. |
| 02 | `02-residential-entrance.mp4` | `c8355f91-397e-4b9b-bf8a-bfb47849bf64` | Camera continues to pull back slowly; the dark grey SUV rolls gently toward the barrier and stops; the guard turns his head toward the vehicle. |
| 03 | `03-qr-access.mp4` | `f74972d8-2954-420c-886a-35e927439c78` | Slow push-in on the two phones; the driver holds the phone steady, the guard raises his phone and scans it, a subtle confirming nod. Screens never face the camera. |
| 04 | `04-barrier-opening.mp4` | `14e3c051-6909-4396-bd03-ae4fad5dd6c0` | The barrier arm finishes rising smoothly; the SUV drives forward into the community; the camera tracks gently behind it. |
| 05 | `05-surveillance-cameras.mp4` | `f6f82f47-98e0-4b8c-a91b-5141e8b46c77` | Slow upward tilt and gentle push toward the bullet camera lens; palm leaves sway softly. |
| 06 | `06-monitoring-center.mp4` | `25b6bebc-f3ab-4ea6-8f11-cb6bf509de99` | Smooth lateral dolly behind the two operators revealing the full wall of monitors; operators make small natural movements. |
| 07 | `07-corporate-security.mp4` | `f783418b-5311-4e75-a4c9-4cc25622e9db` | Slow lateral glide across the lobby; the guard greets the employee with a friendly nod; people walk in soft focus. |
| 08 | `08-peace-of-mind.mp4` | `d61f08fe-1924-498c-9221-dab7a3379c92` | Gentle forward drift down the street at golden hour; the family walks and laughs; the guard watches discreetly in the distance. |

Services-only stills: DVR/NVR rack `22882978-b4dc-4d2a-8c2c-b398c19f0492`, barrier + reader `c2d92f9b-e3cc-4a1b-b550-e332ca0a0681`.

Tips:
* Keep each clip's last frame compatible with the next scene's first frame (same light, same SUV, same guard).
* 6–8 s per clip is plenty: scroll length, not clip length, controls the pacing.
* After downloading, follow README §4 (`npm run cinematic:prepare`).

## Rendered clips (MAGI-2, 8 s, 1920×1080, 25 fps)

| Scene | Video job | Status |
|-------|-----------|--------|
| 02 | `944f4640-c780-4829-9600-e172548dcb0a` | ✅ in use |
| 03 | `c4a5811b-4069-4241-9749-e5710992cfc1` | ✅ in use |
| 04 | `5b24c92a-97b5-43e0-863b-ba1fd021cf3c` | ✅ in use |
| 05 | `d7386d7c-9699-47ca-b2fc-c5410e5d52f6` | ✅ in use |
| 06 | `13b1f064-1ac0-4258-aa6c-339459c21794` | ✅ in use |
| 08 | `733d12d0-9271-46e2-bddf-89eafae284dc` | ✅ in use |
| 01 | — | MAGI-2 content filter rejected every attempt (false positive, refunded). Still + virtual camera in use. Alternate medium-shot keyframe: `3cad5705-6e4b-46c0-8efd-cf27c86e2458` |
| 07 | — | Same as 01. Alternate keyframe: `0b6bf325-a01d-4232-94fb-17630f292710` |

To add 01/07 later, render them with another model (e.g. Seedance 2.5) or from the Higgsfield web app,
save as `media-src/cinematic/01-guard-intro.mp4` / `07-corporate-security.mp4`, delete the matching `.png`,
and run `npm run cinematic:prepare`.
