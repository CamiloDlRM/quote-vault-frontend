# 🎨 Quote Vault Frontend

Frontend para Quote Vault - Aplicación web para gestionar frases motivacionales.

## ✨ Características

- 📚 Ver todas las quotes con grid responsive
- ❤️ Dar likes a quotes
- ➕ Agregar nuevas quotes
- 🗑️ Eliminar quotes
- 🔍 Filtrar por categoría
- 📊 Ver estadísticas en tiempo real
- 🎨 UI moderna con Tailwind CSS

## 🔧 Variables de Entorno

```env
VITE_API_URL=http://localhost:4000
```

**IMPORTANTE:** En producción, esta variable debe apuntar a tu backend deployado:
```env
VITE_API_URL=https://tu-backend-en-coolify.com
```

## 🐳 Deploy en Coolify

### Paso 1: Deploy del Backend
Primero deploya el backend y obtén su URL (ej: `https://quote-api.tu-servidor.com`)

### Paso 2: Deploy del Frontend

**Configuración:**
- Tipo: 🐳 Dockerfile
- Puerto: 3000
- **Variables de entorno:**
  - `VITE_API_URL`: URL de tu backend deployado

**Build Args en Dockerfile:**
El Dockerfile usa `ARG VITE_API_URL` para recibir la variable durante el build.

En Coolify, agrega la variable de entorno `VITE_API_URL` con la URL de tu backend.

### Paso 3: Configurar CORS en el Backend

En tu backend deployado, agrega la variable de entorno:
```env
FRONTEND_URL=https://tu-frontend-en-coolify.com
```

## 💻 Ejecutar Localmente

```bash
# Instalar dependencias
npm install

# Crear .env
echo "VITE_API_URL=http://localhost:4000" > .env

# Modo desarrollo
npm run dev

# Build
npm run build

# Preview
npm run preview
```

## 🔗 Conexión Frontend ↔ Backend

1. **Backend** usa `FRONTEND_URL` para configurar CORS
2. **Frontend** usa `VITE_API_URL` para hacer fetch a la API
3. Ambas variables deben apuntar a las URLs deployadas en producción

## 🧪 Testing Local Full Stack

Terminal 1 (Backend):
```bash
cd quote-vault-backend
npm start
# Running on http://localhost:4000
```

Terminal 2 (Frontend):
```bash
cd quote-vault-frontend
echo "VITE_API_URL=http://localhost:4000" > .env
npm run dev
# Running on http://localhost:5173
```

Visita: http://localhost:5173
