# The pieces in the shop window

Each piece is cut as a pattern in centimetres, sewn and draped in a small cloth simulator, finished (hems, placket, pocket, buttons, seams) and saved with the light that reaches every point. The browser only draws the result (`js/sew/cloth.js`).

    pip install bpy numpy scipy scikit-image matplotlib trimesh embreex pillow
    gcc -O3 -march=native -ffast-math -shared -fPIC -o libxpbd.so xpbd.c -lm
    python3 body.py                                   # the tailor's dummy
    H=1.0 BEND=12 python3 polo.py && python3 polo_finish.py
    python3 hoodie.py && python3 hoodie_finish.py
    python3 apron.py && python3 apron_finish.py
    python3 towel.py; python3 cap.py
    cp *.cloth ../../assets/pieces/

- `xpbd.c` simulator (small steps, sewing, collisions). `panel.py` pattern pieces and seams. `finish.py` hems, overlays, stitching, light, file format, sewing places.
- Sewing places are the ones the shop named: cap front, chest left or right, sleeve, back; plus the front of towel and apron.
- The first pictures (`assets/pieces/*.webp`) are drawn by the same code and are shown until the piece has loaded.
