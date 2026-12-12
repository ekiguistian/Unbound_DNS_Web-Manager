#!/usr/bin/env bash
set -Eeuo pipefail
export DEBIAN_FRONTEND=noninteractive
export NEEDRESTART_MODE=a
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

if [[ $EUID -ne 0 ]]; then
    printf 'ERROR Run this command with sudo: sudo bash update.sh\n' >&2
    exit 1
fi

source_dir=$(cd -- "$(dirname -- "$0")" && pwd -P)
if [[ ${UNBOUND_WEB_VERIFIED_CHECKOUT:-0} = 1 ]]; then
    [[ -f $source_dir/install.sh ]] || { printf 'ERROR Verified checkout is missing install.sh.\n' >&2; exit 1; }
    exec /usr/bin/bash "$source_dir/install.sh" --update </dev/null
fi

[[ -s /etc/unbound-web/.env ]] || { printf 'ERROR Panel not installed; run sudo bash install.sh first.\n' >&2; exit 1; }
missing_packages=()
command -v git >/dev/null 2>&1 || missing_packages+=(git)
command -v python3 >/dev/null 2>&1 || missing_packages+=(python3)
if ((${#missing_packages[@]})); then
    /usr/bin/apt-get -o DPkg::Lock::Timeout=180 -o Acquire::Retries=3 update
    /usr/bin/apt-get -o DPkg::Lock::Timeout=180 -o Acquire::Retries=3 install -y "${missing_packages[@]}"
fi

temporary=$(mktemp -d /tmp/unbound-web-update.XXXXXXXX)
cleanup() { rm -rf -- "$temporary"; }
trap cleanup EXIT
checkout=$temporary/repo
printf '%s\n' '--- Fetching and verifying GitHub main'
/usr/bin/git -c credential.helper= -c protocol.allow=never -c protocol.https.allow=always \
    clone --quiet --single-branch --branch=main -- https://github.com/ekiguistian/Unbound_DNS_Web-Manager.git "$checkout"
commit=$(/usr/bin/git -C "$checkout" rev-parse --verify HEAD)
version=$(/usr/bin/python3 -I "$checkout/bin/update.py" version "$checkout" "$commit")
printf 'Installing verified version %s (%s)\n' "$version" "$commit"
UNBOUND_WEB_QUIET_CREDENTIALS=1 /usr/bin/bash "$checkout/install.sh" --update </dev/null

# System ini di buat dan hasil ide oleh Eki Guistian, Anda boleh memakai dan memdifikasi dengan syarat tetap membuka code ke public dan mencatumkan sumber dari Eki guistian. sesuai aturan opensource
