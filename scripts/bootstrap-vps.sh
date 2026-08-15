#!/bin/bash
# VPS Host Bootstrap Script for Hermes Platform
# Run on Ubuntu 24.04 as root to prepare a shared VPS for agent provisioning.
#
# Usage: curl -sSL https://raw.githubusercontent.com/.../bootstrap-vps.sh | bash
# Or:    bash scripts/bootstrap-vps.sh

set -euo pipefail

echo "=== Hermes Platform VPS Bootstrap ==="

# System updates
apt-get update -qq
apt-get install -y -qq curl git ufw

# Install Docker
if ! command -v docker &> /dev/null; then
  echo "Installing Docker..."
  curl -fsSL https://get.docker.com | sh
  systemctl enable docker
  systemctl start docker
fi

# Install Caddy (reverse proxy)
if ! command -v caddy &> /dev/null; then
  echo "Installing Caddy..."
  apt-get install -y -qq debian-keyring debian-archive-keyring apt-transport-https
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -qq
  apt-get install -y -qq caddy
fi

# Create data directory for Hermes agent volumes
mkdir -p /data/hermes
chmod 755 /data/hermes

# Configure firewall
ufw --force enable
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP (Caddy)
ufw allow 443/tcp   # HTTPS (Caddy)
# Agent ports (18000-19999) should only be accessible from platform IP
# ufw allow from PLATFORM_IP to any port 18000:19999 proto tcp

# Caddy config placeholder
cat > /etc/caddy/Caddyfile << 'CADDY'
# Hermes Platform reverse proxy
# Routes are added dynamically by the provisioner via SSH
# Example:
# agent-user123.internal {
#     reverse_proxy localhost:18001
# }
CADDY

systemctl enable caddy
systemctl restart caddy

# Heartbeat cron (reports capacity to platform)
HEARTBEAT_TOKEN="${VPS_HEARTBEAT_TOKEN:-changeme}"
PLATFORM_URL="${PLATFORM_URL:-http://localhost:3000}"
HOSTNAME=$(hostname)

cat > /usr/local/bin/hermes-heartbeat.sh << HEARTBEAT
#!/bin/bash
CONTAINERS=\$(docker ps --filter "name=hermes-" --format '{{.Names}}' | wc -l)
curl -s -X POST "${PLATFORM_URL}/api/vps/heartbeat" \\
  -H "Authorization: Bearer ${HEARTBEAT_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d "{\"hostname\": \"${HOSTNAME}\", \"currentLoad\": \${CONTAINERS}}"
HEARTBEAT
chmod +x /usr/local/bin/hermes-heartbeat.sh

# Add cron job for heartbeat every 5 minutes
(crontab -l 2>/dev/null; echo "*/5 * * * * /usr/local/bin/hermes-heartbeat.sh") | crontab -

# Pull Hermes Docker image
echo "Pulling Hermes Agent Docker image..."
docker pull nousresearch/hermes-agent:latest

echo ""
echo "=== Bootstrap Complete ==="
echo ""
echo "Next steps:"
echo "1. Add this host to the platform database (VpsHost table)"
echo "2. Configure platform SSH key access to this server"
echo "3. Set VPS_HEARTBEAT_TOKEN and PLATFORM_URL in /usr/local/bin/hermes-heartbeat.sh"
echo "4. Restrict agent ports (18000-19999) to platform IP only"
echo ""
echo "Hostname: ${HOSTNAME}"
echo "IP: $(curl -s ifconfig.me 2>/dev/null || echo 'unknown')"
