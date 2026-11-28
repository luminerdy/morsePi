#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="${PROJECT_DIR:-/home/morse/morse-station}"
SOURCE_SPLASH="${1:-$PROJECT_DIR/docs/assets/morsepi-boot-splash.png}"
THEME_DIR="/usr/share/plymouth/themes/morsepi"
test -f "$SOURCE_SPLASH"
# Keep artwork outside OS-owned themes and preserve previous settings.
sudo install -d -m 0755 "$THEME_DIR"
if [ -f "$THEME_DIR/splash.png" ]; then
  sudo install -m 0644 "$THEME_DIR/splash.png" "$THEME_DIR/splash.png.morsepi-backup-$(date -u +%Y%m%d-%H%M%S)"
fi
if [ -f /etc/plymouth/plymouthd.conf ] && [ ! -f /etc/plymouth/plymouthd.conf.morsepi-original ]; then
  sudo install -m 0644 /etc/plymouth/plymouthd.conf /etc/plymouth/plymouthd.conf.morsepi-original
fi
sudo install -m 0644 "$SOURCE_SPLASH" "$THEME_DIR/splash.png"
sudo install -m 0644 "$PROJECT_DIR/systemd/plymouth/morsepi.plymouth" "$THEME_DIR/morsepi.plymouth"
sudo install -m 0644 "$PROJECT_DIR/systemd/plymouth/morsepi.script" "$THEME_DIR/morsepi.script"
sudo /usr/sbin/plymouth-set-default-theme morsepi
sudo /usr/sbin/update-initramfs -u
echo "Installed dedicated morsePi boot theme. Reboot to see it."
