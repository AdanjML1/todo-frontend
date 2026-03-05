# Next.js en Azure con GitHub Actions y Docker

Proyecto Next.js preparado para **integración continua** con GitHub Actions y despliegue en **Azure Web App** usando contenedores Docker.

## Contenido del repositorio

- **Next.js 14** con output `standalone` (optimizado para Docker)
- **Dockerfile** multi-stage para imagen ligera
- **GitHub Actions**: build de la imagen, push a registro y deploy a Azure

## Requisitos previos

- Cuenta en [Azure](https://azure.microsoft.com)
- Cuenta en [GitHub](https://github.com)
- [Azure CLI](https://docs.microsoft.com/cli/azure/install-azure-cli) instalado (opcional, para configurar recursos desde terminal)

---

## 1. Crear recursos en Azure

### Opción A: Azure Portal

1. **Grupo de recursos**  
   Crear un grupo de recursos (ej: `rg-nextjs-prod`).

2. **App Service Plan (Linux)**  
   Crear un plan de tipo **Linux** y nivel **B1** o superior (para contenedores).

3. **Web App**  
   Crear una Web App:
   - Publicar: **Docker Container**
   - Sistema operativo: **Linux**
   - Región: la que prefieras
   - Nombre: será tu `AZURE_WEBAPP_NAME` (ej: `mi-nextjs-app`)

4. **Perfil de publicación**  
   En la Web App → **Centro de implementación** → **Perfil de publicación** → **Descargar perfil**.  
   Guarda el contenido del XML; lo usarás como secreto en GitHub.

### Opción B: Azure CLI

```bash
# Iniciar sesión
az login

# Variables
RESOURCE_GROUP="rg-nextjs-prod"
LOCATION="eastus"
APP_PLAN="plan-nextjs"
WEBAPP_NAME="mi-nextjs-app"

# Grupo de recursos
az group create --name $RESOURCE_GROUP --location $LOCATION

# App Service Plan (Linux)
az appservice plan create --resource-group $RESOURCE_GROUP --name $APP_PLAN --is-linux --sku B1

# Web App para contenedor (imagen inicial cualquiera, luego la actualizará GitHub Actions)
az webapp create \
  --resource-group $RESOURCE_GROUP \
  --plan $APP_PLAN \
  --name $WEBAPP_NAME \
  --deployment-container-image-name nginx:alpine

# Descargar perfil de publicación
az webapp deployment list-publishing-profiles \
  --resource-group $RESOURCE_GROUP \
  --name $WEBAPP_NAME \
  --xml
```

Copia el XML completo del perfil de publicación.

---

## 2. Configurar el registro de imágenes (GHCR)

Azure necesita poder **extraer** la imagen desde GitHub Container Registry (GHCR).

1. **Token de GitHub (PAT)**  
   GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**.  
   Crear un token con permisos: `read:packages` y `repo`.

2. **Configuración en la Web App**  
   En Azure Portal, en tu Web App → **Configuración** → **Configuración de la aplicación** → **Nueva configuración de la aplicación**:

   | Nombre                           | Valor                    |
   |----------------------------------|--------------------------|
   | `DOCKER_REGISTRY_SERVER_URL`     | `https://ghcr.io`        |
   | `DOCKER_REGISTRY_SERVER_USERNAME`| Tu usuario de GitHub     |
   | `DOCKER_REGISTRY_SERVER_PASSWORD`| El PAT que creaste       |

   Guardar los cambios.

---

## 3. Configurar GitHub

### Secretos del repositorio

En el repositorio de GitHub: **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.

Crear:

| Nombre                         | Valor                                      |
|--------------------------------|--------------------------------------------|
| `AZURE_WEBAPP_PUBLISH_PROFILE` | Contenido completo del XML del perfil de publicación |

`GITHUB_TOKEN` ya existe y se usa para subir la imagen a GHCR; no hace falta crearlo.

### Nombre de la Web App en el workflow

En el archivo `.github/workflows/azure-deploy.yml`, cambia la variable de entorno:

```yaml
env:
  AZURE_WEBAPP_NAME: 'mi-nextjs-app'   # El nombre de tu Web App en Azure
```

### Entorno (opcional)

En el repo: **Settings** → **Environments** → **New environment** → nombre: `production`.  
El workflow ya usa `environment: production` en el job de deploy; si no creas el entorno, puedes borrar esa clave del workflow.

---

## 4. Ejecución del flujo

1. Sube el código a GitHub (rama `main`).
2. Cada **push a `main`** dispara el workflow:
   - Instala dependencias y construye la imagen Docker.
   - Sube la imagen a GHCR.
   - Despliega en Azure Web App usando esa imagen.
3. La app quedará disponible en:  
   `https://<AZURE_WEBAPP_NAME>.azurewebsites.net`

También puedes ejecutar el workflow a mano en la pestaña **Actions** → **Build and deploy Next.js to Azure Web App** → **Run workflow**.

---

## Uso local

```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Build
npm run build

# Probar imagen Docker en local
docker build -t nextjs-azure .
docker run -p 3000:3000 nextjs-azure
```

---

## Alternativa: Azure Container Registry (ACR)

Si prefieres usar **Azure Container Registry** en lugar de GHCR:

1. Crea un registro ACR en Azure.
2. Renombra `.github/workflows/azure-acr-deploy.yml.example` a `azure-acr-deploy.yml`.
3. Configura en el workflow: `AZURE_WEBAPP_NAME`, `ACR_LOGIN_SERVER`.
4. Añade en GitHub los secrets: `AZURE_CREDENTIALS`, `ACR_USERNAME`, `ACR_PASSWORD`, `AZURE_WEBAPP_PUBLISH_PROFILE`.
5. Desactiva o elimina el workflow que usa GHCR (`azure-deploy.yml`) para evitar dos despliegues.

---

## Resumen de archivos clave

| Archivo                         | Descripción                          |
|---------------------------------|--------------------------------------|
| `next.config.ts`                | `output: 'standalone'` para Docker   |
| `Dockerfile`                    | Build multi-stage de la app          |
| `.github/workflows/azure-deploy.yml` | CI/CD con GHCR y Azure Web App  |

Si algo falla en el pipeline, revisa los logs en **Actions** y en Azure (Web App → **Log stream** / **Registro de implementación**).
