# Voice engine

Speech recognition runs in the browser. No audio leaves the device.

- `vosk.worker.js`, `vosk.wasm`: @lichess-org/vosk-browser 0.0.3, from https://github.com/ccoreilly/vosk-browser, Apache License 2.0. Two small changes, noted at the top of the worker file.
- `model-en-us.tar.gz`: vosk-model-small-en-us-0.15 by Alpha Cephei, https://alphacephei.com/vosk/models, Apache License 2.0. Its large word-order file (Gr.fst) is replaced by an empty one plus words.txt, since only short lists of phrases are used here.

Licence text: https://www.apache.org/licenses/LICENSE-2.0
