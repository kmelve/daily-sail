#!/bin/sh
# Makes game/blood/sea.wasm. Needs the Blood compiler (0.0.28) and wasm-ld on the path. The file is kept in the repository, because the
# place that builds the app has neither.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
if [ "${1:-}" = link ]; then
  # SGL's calls to WebGPU are answered by the page, so the linker leaves them open.
  shift
  exec "${WASM_LD:-wasm-ld}" --allow-undefined --export-memory "$@"
fi
cd "$here"
made=$(mktemp -d); trap 'rm -rf "$made"' EXIT
printf '#!/bin/sh\nexec "%s" link "$@"\n' "$here/build.sh" > "$made/ld"; chmod +x "$made/ld"
BLOOD_WASM_LD="$made/ld" blood build sea --release --target wasm32-unknown-unknown --emit cdylib -o "$made/sea.wasm" "$@"
cp "$made/sea.wasm" ../game/blood/sea.wasm
# So a test can tell that nobody changed the code and forgot this.
cat package.blood main.blood view.blood draw.blood sea.blood boat.blood noise.blood | sha256sum | cut -d" " -f1 > made-from.txt
ls -l ../game/blood/sea.wasm
