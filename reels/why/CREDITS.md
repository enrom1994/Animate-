# Why channel: asset credits

Files are fetched by `reels/why/fetch_assets.py` into `reels/why/assets/` (not kept in git).

## 3D models (Sketchfab, CC Attribution 4.0: commercial use allowed; credit the creator in each video's description)

| File | Model | Creator | Source |
|---|---|---|---|
| models/car_pack.glb | Generic passenger car pack | comrade1280 | https://sketchfab.com/3d-models/20f9af9b8a404d5cb022ac6fe87f21f5 |
| models/semi_cabover.glb | Semi Truck Baked | 3DE_Study | https://sketchfab.com/3d-models/3e8c5275aeab487fa37d227ce0bd1a9a |

Description line for a video (list only the models it shows):
"3D models: Semi Truck Baked by 3DE_Study; Generic passenger car pack by comrade1280 (sketchfab.com), CC BY 4.0."

## Sky and textures (Poly Haven, CC0: public domain, no credit required)
- env/sky_partly_cloudy_2k.hdr: Kloofendal 48d Partly Cloudy (Pure Sky)
- env/asphalt_02_*: Asphalt 02 · env/sparse_grass_*: Sparse Grass · env/weathered_planks_*: Weathered Planks
- env/gravel_*: Gravel · env/cliff_side_*: Cliff Side · env/sky_golden_2k.hdr: Kloppenheim 06 (Pure Sky)
- env/aerial_grass_rock_*: Aerial Grass Rock · env/gray_rocks_*: Gray Rocks

## Rules
No real brand names or logos on screen: check each model's textures and remove or cover badges. Every model is scaled to
real measurements in code (`look/models.js`), never by eye.
