#!/usr/bin/env bash
# Menyiapkan VM-backend (Ubuntu Server) dari keadaan bersih.
# Jalankan sekali di VM:  bash setup-vm.sh
# Setelah selesai, logout lalu login lagi agar grup docker berlaku.

set -euo pipefail

echo "==> Update paket"
sudo apt update
sudo apt upgrade -y

echo "==> Pasang Docker dan Docker Compose"
sudo apt install -y docker.io docker-compose-v2 git

echo "==> Izinkan user $USER memakai docker tanpa sudo"
sudo usermod -aG docker "$USER"

echo "==> Aktifkan Docker saat boot"
sudo systemctl enable --now docker

echo "==> Firewall: hanya SSH (22) dan HTTP (80)"
sudo apt install -y ufw
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw --force enable
sudo ufw status verbose

echo
echo "Selesai. Logout (exit), login lagi, lalu cek:"
echo "  docker --version && docker compose version && docker run --rm hello-world"
