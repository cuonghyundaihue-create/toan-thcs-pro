#!/bin/sh
# Tải thư viện Lemo-Opuscar ở đúng bản đã đọc kiểm tra, cài gói cần thiết, in LIB=<đường dẫn> ở dòng cuối.
#   sh chuan-bi.sh [voice] [music]
# Nâng bản: đọc lại plugin/skills/lemo-opuscar/scripts/setup.sh ở bản mới rồi mới đổi SHA.
set -e
SHA=439b98af08b04400f8fd8a8dd19cd773c0c96532
LIB=${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}
if [ "$(git -C "$LIB" rev-parse HEAD 2>/dev/null)" != "$SHA" ]; then
  [ ! -e "$LIB" ] || { echo "✗ $LIB đã có nhưng không phải bản $SHA. Đặt LEMO_OPUSCAR_HOME sang thư mục khác."; exit 1; }
  git init -q "$LIB"
  git -C "$LIB" fetch -q --depth 1 https://github.com/lemomo-ai/lemo-opuscar.git "$SHA"
  git -C "$LIB" checkout -q FETCH_HEAD
fi
export LEMO_OPUSCAR_HOME="$LIB"
sh "$LIB/plugin/skills/lemo-opuscar/scripts/setup.sh" deps "$@"
# Máy đám mây có sẵn ffmpeg 6, thư viện cần từ 7: lấy ffmpeg 7 từ gói Python, chỉ dùng trong thư viện.
if [ "$(ffmpeg -version 2>/dev/null | sed -n '1s/^ffmpeg version n\{0,1\}\([0-9]*\).*/\1/p')" = 6 ] && [ ! -e "$LIB/.bin/ffmpeg" ]; then
  if command -v uv >/dev/null; then uv pip install -q --python "$LIB/.venv/bin/python" imageio-ffmpeg==0.6.0
  else "$LIB/.venv/bin/python" -m pip install -q imageio-ffmpeg==0.6.0; fi
  mkdir -p "$LIB/.bin"
  ln -sf "$("$LIB/.venv/bin/python" -c 'import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())')" "$LIB/.bin/ffmpeg"
fi
[ ! -e "$LIB/.bin/ffmpeg" ] || echo "Trước khi dựng phim: export PATH=\"$LIB/.bin:\$PATH\""
echo "LIB=$LIB"
