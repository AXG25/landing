# Guía de Despliegue al VPS (Contabo + IONOS + EasyPanel)

> **Resumen:** Cada vez que hagas `git push` a la rama `main`, GitHub Actions compila tu proyecto y lo despliega automáticamente en tu VPS de Contabo. La app corre en el puerto 3001 para no interferir con EasyPanel (puerto 3000) ni con Traefik (puertos 80/443).

---

## Requisitos previos

- VPS Ubuntu con acceso root por SSH
- Dominio `axg25.com` apuntando a la IP del VPS (registro A en IONOS)
- EasyPanel corriendo en el VPS (ya lo tienes)
- GitHub repo conectado a este proyecto

---

## Paso 1: Configurar secretos en GitHub

Ve a tu repo en GitHub → **Settings → Secrets and variables → Actions → New repository secret** y crea estos 3 secretos:

| Nombre | Valor | Descripción |
|--------|-------|-------------|
| `VPS_HOST` | `86.48.3.167` | IP pública de tu VPS |
| `VPS_USER` | `root` | Usuario SSH |
| `VPS_SSH_KEY` | `-----BEGIN OPENSSH PRIVATE KEY-----...` | Clave SSH privada para conectar al VPS |

### Cómo generar la clave SSH (si no tienes una)

```bash
# En tu computadora (NO en el VPS)
ssh-keygen -t ed25519 -C "deploy-github" -f ~/.ssh/github_deploy

# Copia la clave PÚBLICA al VPS
ssh-copy-id -i ~/.ssh/github_deploy.pub root@86.48.3.167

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
```

**Nota:** No instalamos Nginx porque tu VPS ya usa Traefik (via EasyPanel) para manejar los puertos 80/443.

---

## Paso 3: Conectar tu dominio a la app (EasyPanel / Traefik)

Tu app Next.js correrá en el puerto **3001**. Necesitas decirle a EasyPanel/Traefik que cuando alguien entre a `axg25.com`, redirija el tráfico a `localhost:3001`.

### Opción A: Configurar desde EasyPanel (recomendado)

1. Entra a tu panel de EasyPanel: `http://86.48.3.167:3000`
2. Ve a la sección de **Domains** o **Websites**
3. Agrega un nuevo dominio: `axg25.com`
4. Configúralo como **Proxy** o **Reverse Proxy** apuntando a:
   - Host: `localhost` o `127.0.0.1`
   - Port: `3001`
5. Guarda y EasyPanel/Traefik se encargará del SSL automáticamente

### Opción B: Configurar Traefik manualmente (si sabes cómo)

Si prefieres hacerlo manualmente con labels de Traefik, puedes crear un archivo `docker-compose.landing.yml` en `/var/www/landing/` (pero esto requiere tocar Docker, que dijiste que no querías).

### Opción C: Verificar que el puerto 3001 está libre

```bash
ss -tlnp | grep 3001
```

Si no devuelve nada, el puerto está libre y listo para usar.

---

## Paso 4: Primer deploy manual (recomendado)

El primer deploy puede tardar un poco porque instala dependencias. Puedes hacerlo manual una vez:

```bash
cd /var/www/landing

# Clonar el repo (solo la primera vez)
git clone https://github.com/TU-USUARIO/TU-REPO.git .

# O si ya lo tienes local, solo asegúrate de que los archivos estén ahí

npm ci --production
npm run build
pm2 start ecosystem.config.js --env production
pm2 save
```

Verifica que la app esté corriendo:
```bash
curl http://localhost:3001
```

Si ves HTML, todo está bien.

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

# Verificar que la app responde localmente
curl http://localhost:3001

# Ver puertos en uso
ss -tlnp | grep 3001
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
- Verifica que la app está corriendo en el puerto 3001: `ss -tlnp | grep 3001`
- Verifica desde el VPS: `curl http://localhost:3001`
- Si responde localmente pero no desde fuera, el problema está en EasyPanel/Traefik, revisa la configuración del dominio

### Cambios no se reflejan
- Espera 1-2 minutos después del push (el build tarda)
- Revisa el estado del workflow en GitHub → Actions
- Forzar reinicio: `pm2 restart landing`

### Conflicto de puertos
Si el puerto 3001 está ocupado, puedes cambiarlo:
1. Edita `ecosystem.config.js` en el VPS y cambia `PORT: 3001` por otro puerto libre
2. Recarga PM2: `pm2 reload ecosystem.config.js`
3. Actualiza la configuración de EasyPanel para apuntar al nuevo puerto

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

---

## Nota importante sobre tu stack actual

Tu VPS actualmente corre:
- **EasyPanel** en el puerto 3000 (host)
- **Traefik** en los puertos 80/443 (host) — maneja todo el tráfico HTTP/HTTPS
- **n8n, Supabase, Evolution API, etc.** en contenedores Docker gestionados por EasyPanel

Esta configuración respeta tu stack existente:
- Tu landing corre con **PM2** directamente en el host (sin Docker)
- Usa el puerto **3001** para no chocar con EasyPanel (3000)
- EasyPanel/Traefik hace de reverse proxy desde `axg25.com` → `localhost:3001`
- No tocamos ningún contenedor ni configuración existente
