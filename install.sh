#!/usr/bin/env bash
# ============================================================================
# ASTA PANEL v2 (Pterodactyl v2.0.0-beta.4) — Installer & Updater
# Usage: bash <(curl -s https://raw.githubusercontent.com/lorddzik/Ptero-Asta-v2/main/install.sh)
# ============================================================================
set -euo pipefail

REPO_URL="${ASTA_REPO_URL:-https://github.com/lorddzik/Ptero-Asta-v2.git}"
REPO_BRANCH="${ASTA_REPO_BRANCH:-main}"
PANEL_DIR="${ASTA_PANEL_DIR:-/var/www/pterodactyl}"
UPSTREAM_INSTALLER="https://pterodactyl-installer.se"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

log_info()  { echo -e "${CYAN}[ASTA]${NC} $*"; }
log_ok()    { echo -e "${GREEN}[OK]${NC} $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
log_error() { echo -e "${RED}[ERROR]${NC} $*" >&2; }

require_root() {
  if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
    log_error "Jalankan script ini sebagai root (sudo -i lalu jalankan ulang)."
    exit 1
  fi
}

detect_web_user() {
  if id -u www-data >/dev/null 2>&1; then
    echo "www-data"
  elif id -u nginx >/dev/null 2>&1; then
    echo "nginx"
  else
    echo "root"
  fi
}

ensure_php83() {
  log_info "Memeriksa PHP 8.3 & ekstensi wajib (termasuk php8.3-intl)..."
  if command -v apt-get >/dev/null 2>&1; then
    export DEBIAN_FRONTEND=noninteractive
    apt-get update -y
    if ! apt-cache show php8.3 >/dev/null 2>&1; then
      apt-get install -y software-properties-common ca-certificates lsb-release apt-transport-https curl gnupg
      if [[ -f /etc/debian_version ]] && ! grep -qi ubuntu /etc/os-release; then
        curl -sSLo /usr/share/keyrings/deb.sury.org-php.gpg https://packages.sury.org/php/apt.gpg
        echo "deb [signed-by=/usr/share/keyrings/deb.sury.org-php.gpg] https://packages.sury.org/php/ $(lsb_release -sc) main" > /etc/apt/sources.list.d/php.list
      else
        LC_ALL=C.UTF-8 add-apt-repository -y ppa:ondrej/php
      fi
      apt-get update -y
    fi
    apt-get install -y git curl unzip php8.3 \
      php8.3-cli php8.3-fpm php8.3-common php8.3-mysql php8.3-mbstring \
      php8.3-bcmath php8.3-xml php8.3-zip php8.3-curl php8.3-gd php8.3-intl
    update-alternatives --set php /usr/bin/php8.3 >/dev/null 2>&1 || true

    # Hardening CVE-2026-109618 / CVE-2026-109619: disable session.upload_progress
    for ini in /etc/php/8.3/fpm/conf.d/99-asta-security.ini /etc/php/8.3/cli/conf.d/99-asta-security.ini; do
      mkdir -p "$(dirname "$ini")"
      echo "session.upload_progress.enabled = Off" > "$ini"
    done

    # Pastikan Nginx memakai socket php8.3-fpm
    for conf in /etc/nginx/sites-available/pterodactyl.conf /etc/nginx/conf.d/pterodactyl.conf; do
      if [[ -f "$conf" ]]; then
        sed -i -E 's#php[0-9]+\.[0-9]+-fpm\.sock#php8.3-fpm.sock#g' "$conf"
      fi
    done

    systemctl enable --now php8.3-fpm >/dev/null 2>&1 || true
    systemctl reload php8.3-fpm >/dev/null 2>&1 || systemctl restart php8.3-fpm >/dev/null 2>&1 || true
    if command -v nginx >/dev/null 2>&1 && nginx -t >/dev/null 2>&1; then
      systemctl reload nginx >/dev/null 2>&1 || true
    fi
  else
    log_warn "Non-Debian/Ubuntu terdeteksi. Pastikan PHP >= 8.3 (+ ext-intl) sudah aktif secara manual."
  fi

  local php_ver
  php_ver="$(php -r 'echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;')"
  if [[ "$php_ver" != "8.3" && "$php_ver" != "8.4" ]]; then
    log_error "Versi PHP aktif (${php_ver}) belum memenuhi syarat Pterodactyl v2 (PHP ^8.3)."
    exit 1
  fi
  log_ok "PHP aktif: $(php -v | head -n 1)"
}

ensure_node22() {
  local need_install=0
  if ! command -v node >/dev/null 2>&1; then
    need_install=1
  else
    local major minor
    major="$(node -p 'process.versions.node.split(".")[0]')"
    minor="$(node -p 'process.versions.node.split(".")[1]')"
    if (( major < 22 || (major == 22 && minor < 12) )); then
      need_install=1
    fi
  fi

  if (( need_install == 1 )); then
    log_info "Menginstall Node.js 22 LTS (syarat v2: >= 22.12)..."
    if command -v apt-get >/dev/null 2>&1; then
      curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
      apt-get install -y nodejs
    else
      log_error "Node.js >= 22.12 belum terpasang. Install Node.js 22 terlebih dahulu."
      exit 1
    fi
  fi
  log_ok "Node.js aktif: $(node -v) | npm: $(npm -v)"
}

ensure_composer() {
  if ! command -v composer >/dev/null 2>&1; then
    log_info "Menginstall Composer..."
    curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer
  fi
  log_ok "Composer aktif: $(composer --version --no-ansi | head -n 1)"
}

build_and_migrate() {
  local web_user
  web_user="$(detect_web_user)"

  cd "$PANEL_DIR"
  log_info "Menginstall dependensi PHP (Composer)..."
  COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader --no-interaction

  log_info "Membangun frontend Vite + Tailwind v4 (npm ci && npm run build)..."
  npm ci
  npm run build

  log_info "Menjalankan migrasi database & membersihkan cache..."
  php artisan migrate --seed --force
  php artisan optimize:clear

  chown -R "${web_user}:${web_user}" "$PANEL_DIR"
  chmod -R 755 "$PANEL_DIR/storage" "$PANEL_DIR/bootstrap/cache"

  systemctl restart pteroq.service >/dev/null 2>&1 || true
  php artisan queue:restart >/dev/null 2>&1 || true
  php artisan up >/dev/null 2>&1 || true
  log_ok "Asta Panel v2 aktif dan siap digunakan."
}

switch_to_asta_v2() {
  if [[ ! -f "${PANEL_DIR}/.env" ]]; then
    log_error "File ${PANEL_DIR}/.env tidak ditemukan. Jalankan opsi 1 (Install Baru) terlebih dahulu."
    exit 1
  fi

  ensure_php83
  ensure_node22
  ensure_composer

  local env_backup="/tmp/asta-panel-v2.env.$$"
  local old_backup="/var/www/pterodactyl.bak.$(date +%Y%m%d_%H%M%S)"

  log_info "Mengaktifkan mode maintenance & membackup .env..."
  (cd "$PANEL_DIR" && php artisan down >/dev/null 2>&1 || true)
  cp -a "${PANEL_DIR}/.env" "$env_backup"

  log_info "Memindahkan panel lama ke ${old_backup}..."
  mv "$PANEL_DIR" "$old_backup"

  log_info "Meng-clone ${REPO_URL} (branch ${REPO_BRANCH})..."
  if ! git clone --branch "$REPO_BRANCH" "$REPO_URL" "$PANEL_DIR"; then
    log_error "Clone gagal. Mengembalikan direktori panel lama..."
    rm -rf "$PANEL_DIR"
    mv "$old_backup" "$PANEL_DIR"
    rm -f "$env_backup"
    exit 1
  fi

  cp -a "$env_backup" "${PANEL_DIR}/.env"
  rm -f "$env_backup"

  build_and_migrate
  log_ok "Backup panel lama tersimpan di: ${old_backup} (hapus manual jika panel v2 sudah diverifikasi)."
}

full_install() {
  log_info "Tahap 1/2: Menjalankan pterodactyl-installer.se untuk setup Nginx, DB, Redis, SSL, pteroq & Wings..."
  bash <(curl -s "$UPSTREAM_INSTALLER")

  log_info "Tahap 2/2: Mengalihkan panel ke Asta Panel v2 (${REPO_URL})..."
  switch_to_asta_v2
}

quick_update() {
  if [[ ! -d "${PANEL_DIR}/.git" ]]; then
    log_error "${PANEL_DIR} bukan repository git Asta Panel v2. Gunakan opsi 2 (Switch/Upgrade)."
    exit 1
  fi

  ensure_php83
  ensure_node22
  ensure_composer

  cd "$PANEL_DIR"
  git config --global --add safe.directory "$PANEL_DIR" >/dev/null 2>&1 || true
  php artisan down >/dev/null 2>&1 || true
  log_info "Menarik pembaruan terbaru dari ${REPO_BRANCH}..."
  git checkout -- packages/sdk public/assets >/dev/null 2>&1 || true
  git fetch origin "$REPO_BRANCH"
  git pull origin "$REPO_BRANCH"

  build_and_migrate
}

show_menu() {
  echo -e "${BOLD}${CYAN}"
  echo "============================================================"
  echo "         ASTA PANEL v2 — INSTALLER & UPDATER"
  echo "   Base: Pterodactyl v2.0.0-beta.4 | Repo: Ptero-Asta-v2"
  echo "============================================================${NC}"
  echo "  [1] Install Baru (VPS Kosong: Base Installer -> Asta v2)"
  echo "  [2] Switch / Upgrade Pterodactyl yang Ada -> Asta v2"
  echo "  [3] Update Cepat Asta Panel v2 (git pull + rebuild)"
  echo "  [0] Keluar"
  echo ""
  read -r -p "Pilih menu [0-3]: " choice < /dev/tty
  case "$choice" in
    1) full_install ;;
    2) switch_to_asta_v2 ;;
    3) quick_update ;;
    0) exit 0 ;;
    *) log_error "Pilihan tidak valid."; exit 1 ;;
  esac
}

main() {
  require_root
  case "${1:-}" in
    --install) full_install ;;
    --switch)  switch_to_asta_v2 ;;
    --update)  quick_update ;;
    "")        show_menu ;;
    *)
      echo "Usage: $0 [--install | --switch | --update]"
      exit 1
      ;;
  esac
}

main "$@"
