# Guía de Despliegue al VPS (Contabo + IONOS)

> **Resumen:** Cada vez que hagas `git push` a la rama `main`, GitHub Actions compila tu proyecto y lo despliega automáticamente en tu VPS de Contabo.

---

## Requisitos previos

- VPS Ubuntu con acceso root por SSH
- Dominio apuntando a la IP del VPS (registro A en IONOS)
- GitHub repo conectado a este proyecto

---

## Paso 1: Configurar secretos en GitHub

Ve a tu repo en GitHub → **Settings → Secrets and variables → Actions → New repository secret** y crea estos 3 secretos:

| Nombre | Valor | Descripción |
|--------|-------|-------------|
| `VPS_HOST` | `123.456.789.012` | IP pública de tu VPS |
| `VPS_USER` | `root` | Usuario SSH |
| `VPS_SSH_KEY` | `-----BEGIN OPENSSH PRIVATE KEY-----...` | Clave SSH privada para conectar al VPS |

### Cómo generar la clave SSH (si no tienes una)

```bash
# En tu computadora (NO en el VPS)
ssh-keygen -t ed25519 -C "deploy-github" -f ~/.ssh/github_deploy

# Copia la clave PÚBLICA al VPS
ssh-copy-id -i ~/.ssh/github_deploy.pub root@TU_IP_VPS

# La clave PRIVADA es la que vas a pegar en el secreto VPS_SSH_KEY
cat ~/.ssh/github_deploy
```

---

## Paso 2: Configurar el VPS (one-time setup)

Conecta por SSH a tu VPS y ejecuta estos comandos:

```bash
# 1. Actualizar sistema
apt update && apt upgrade -y

# 2. Instalar Node.js 20 (si no lo tienes)
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# 3. Instalar PM2 globalmente
npm install -g pm2

# 4. Crear directorio de la app
mkdir -p /var/www/landing
mkdir -p /var/www/landing/logs

# 5. Configurar PM2 para iniciar automáticamente al reiniciar el VPS
pm2 startup systemd
# Te dará un comando que debes copiar y ejecutar (algo como:)
# env PATH=$PATH:/usr/bin pm2 startup systemd -u root --hp /root
pm2 save

# 6. Instalar Nginx
apt install -y nginx

# 7. Configurar firewall
ufw allow 'Nginx Full'
ufw allow OpenSSH
ufw --force enable
```

---

## Paso 3: Configurar Nginx como proxy inverso

Crea el archivo de configuración:

```bash
nano /etc/nginx/sites-available/landing
```

Pega esto (reemplaza `tudominio.com` por tu dominio real):

```nginx
server {
    listen 80;
    server_name tudominio.com www.tudominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Activa el sitio:

```bash
ln -sf /etc/nginx/sites-available/landing /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

---

## Paso 4: SSL con Let's Encrypt (HTTPS)

```bash
# Instalar Certbot
apt install -y certbot python3-certbot-nginx

# Generar certificado (reemplaza con tu dominio)
certbot --nginx -d tudominio.com -d www.tudominio.com

# Seguir las instrucciones interactivas
# Elegir: redirect HTTP to HTTPS (opción 2)
```

---

## Paso 5: Primer deploy manual (opcional pero recomendado)

El primer deploy puede tardar un poco porque instala dependencias. Puedes hacerlo manual una vez:

```bash
cd /var/www/landing

# Clonar el repo (solo la primera vez)
git clone https://github.com/TU-USUARIO/TU-REPO.git .

# O si ya lo tienes local, solo asegúrate de que los archivos estén ahí

npm ci --production
npm run build
pm2 start ecosystem.config.js --env production
```

Después de esto, **todo deploy futuro será automático** con cada `git push` a `main`.

---

## ¿Cómo funciona el CI/CD?

1. Haces `git push` a `main`
2. GitHub Actions ejecuta el workflow en `.github/workflows/deploy.yml`
3. Compila el proyecto en un runner Ubuntu (`npm run build`)
4. Genera un paquete comprimido con el output standalone
5. Lo envía al VPS por SCP
6. Por SSH extrae, instala dependencias de producción y reinicia PM2

---

## Comandos útiles en el VPS

```bash
# Ver estado de la app
pm2 status
pm2 logs landing

# Reiniciar manualmente
pm2 reload landing

# Ver logs en tiempo real
pm2 logs landing --lines 100

# Verificar que Nginx está bien
nginx -t
systemctl status nginx

# Ver puertos en uso
ss -tlnp | grep 3000
```

---

## Troubleshooting

### Error: "Permission denied (publickey)" en GitHub Actions
- Verifica que la clave privada en el secreto `VPS_SSH_KEY` incluye los encabezados `-----BEGIN OPENSSH PRIVATE KEY-----` y `-----END OPENSSH PRIVATE KEY-----`
- Asegúrate de que la clave pública está en `/root/.ssh/authorized_keys` en el VPS

### Error: "npm: command not found" en el VPS
- Reinstala Node.js con los pasos del Paso 2

### La web no carga después del deploy
- Revisa logs: `pm2 logs landing`
- Verifica que el puerto 3000 está libre: `ss -tlnp | grep 3000`
- Revisa Nginx: `nginx -t` y `systemctl status nginx`

### Cambios no se reflejan
- Espera 1-2 minutos después del push (el build tarda)
- Revisa el estado del workflow en GitHub → Actions
- Forzar reinicio: `pm2 restart landing`

---

## Hacer cambios y verlos en producción

```bash
# En tu computadora
git add .
git commit -m "mi cambio"
git push origin main

# Espera ~2 minutos y recarga tu dominio
```

¡Listo! Cada push a `main` se despliega automáticamente.
