#!/usr/bin/env bash
# Installs what Blood's `ui` needs for a window on Ubuntu 24.04, and what tests/window.sh needs to look at it.
set -euo pipefail
sudo apt-get update -qq
sudo apt-get install -y -qq clang-19 lld-19 mesa-vulkan-drivers libwayland-dev libxcb1-dev libxcb-randr0-dev \
    libxcb-xkb-dev libxcb-cursor-dev libxcb-xinput-dev libx11-xcb-dev libxkbcommon-dev libxkbcommon-x11-dev \
    libfreetype-dev libharfbuzz-dev libfontconfig-dev wayland-protocols fonts-dejavu-core xvfb xdotool imagemagick

# wgpu-native goes into the system folders, because Blood refuses headers outside of these for installed packages.
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
curl -fsSL -o "$work/wgpu.zip" https://github.com/gfx-rs/wgpu-native/releases/download/v29.0.0.0/wgpu-linux-x86_64-release.zip
echo "cf614af80f23c6364a13f6569e7ae4ca7367ebf6062e3d3d6e80e205264636b4  $work/wgpu.zip" | sha256sum -c -
unzip -q "$work/wgpu.zip" -d "$work/wgpu"
sudo cp -r "$work/wgpu/include/webgpu" /usr/include/
sudo cp "$work/wgpu/lib/libwgpu_native.so" /usr/lib/x86_64-linux-gnu/
sudo ldconfig
