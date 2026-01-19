# ServiceNow AI Chatbot - Docker Deployment Guide

This guide explains how to build and deploy the ServiceNow AI Chatbot using Docker.

## 📋 Prerequisites

- Docker installed on your Azure VM
- Port 80 available (or modify docker-compose.yml to use a different port)

## 🚀 Quick Start

### Option 1: Using Docker Compose (Recommended)

```bash
# Build and start the container
docker-compose up -d

# Check if running
docker-compose ps

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

### Option 2: Using Docker CLI

```bash
# Build the image
docker build -t servicenow-chatbot .

# Run the container
docker run -d -p 80:80 --name servicenow-chatbot servicenow-chatbot

# Check if running
docker ps

# View logs
docker logs -f servicenow-chatbot

# Stop the container
docker stop servicenow-chatbot
docker rm servicenow-chatbot
```

## 🌐 Accessing the Application

Once running, access the chatbot at:
- **Local**: http://localhost
- **Azure VM**: http://<your-vm-public-ip>

## 🔍 Health Check

Check if the application is healthy:
```bash
curl http://localhost/health
```

## 📦 Push to Docker Hub (Optional)

```bash
# Login to Docker Hub
docker login

# Tag the image
docker tag servicenow-chatbot your-dockerhub-username/servicenow-chatbot:latest

# Push to Docker Hub
docker push your-dockerhub-username/servicenow-chatbot:latest
```

## 🔧 Azure VM Deployment Steps

### 1. Connect to Azure VM

```bash
ssh your-username@<vm-public-ip>
```

### 2. Install Docker (if not installed)

```bash
# Update packages
sudo apt-get update

# Install Docker
sudo apt-get install -y docker.io docker-compose

# Start Docker
sudo systemctl start docker
sudo systemctl enable docker

# Add user to docker group
sudo usermod -aG docker $USER

# Re-login for group changes to take effect
exit
```

### 3. Clone Your Repository

```bash
# Clone from GitHub
git clone https://github.com/Denijo1121/service-now.git
cd service-now
```

### 4. Deploy with Docker Compose

```bash
# Build and start
docker-compose up -d

# Verify it's running
docker-compose ps
docker-compose logs
```

### 5. Configure Azure Network Security Group

In Azure Portal:
1. Go to your VM → **Networking**
2. Add **Inbound Port Rule**:
   - Source: Any
   - Source port ranges: *
   - Destination: Any
   - Service: HTTP
   - Destination port ranges: 80
   - Protocol: TCP
   - Action: Allow
   - Priority: 1000
   - Name: AllowHTTP

### 6. Access Your Application

Navigate to: `http://<your-azure-vm-public-ip>`

## 🔄 Updating the Application

```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose up -d --build
```

## 📊 Monitoring

```bash
# View real-time logs
docker-compose logs -f

# Check resource usage
docker stats servicenow-chatbot

# Health check
curl http://localhost/health
```

## 🛑 Stopping the Application

```bash
# Stop the container
docker-compose down

# Stop and remove volumes (if any)
docker-compose down -v
```

## 🐛 Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs

# Check if port 80 is in use
sudo netstat -tuln | grep :80
```

### Can't access from browser
1. Check if container is running: `docker-compose ps`
2. Verify Azure NSG allows port 80
3. Check VM firewall: `sudo ufw status`

### Permission denied
```bash
# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

## 📝 Environment Variables

If you need to customize, edit `docker-compose.yml`:

```yaml
environment:
  - TZ=Asia/Kolkata  # Change timezone
ports:
  - "8080:80"  # Change exposed port
```

## 🔒 Production Best Practices

1. **Use HTTPS**: Set up SSL/TLS with Let's Encrypt
2. **Use a reverse proxy**: Nginx or Traefik
3. **Enable monitoring**: Prometheus + Grafana
4. **Set up backup**: Regular Docker image backups
5. **Use Docker secrets**: For sensitive data
6. **Enable logging**: Centralized logging solution

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Azure VM Documentation](https://docs.microsoft.com/en-us/azure/virtual-machines/)
