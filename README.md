<div align="center">

# 🧠 Desarrollo de Aplicaciones con IA
## De Principiante a Experto en Skills, Agentes y RAG

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat&logo=node.js)](https://nodejs.org)
[![OpenAI](https://img.shields.io/badge/OpenAI-API-412991?style=flat&logo=openai)](https://openai.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat&logo=react)](https://reactjs.org)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Código oficial del libro · 13 capítulos · 4 niveles · 1 proyecto SaaS completo**

[🚀 Inicio rápido](#-inicio-rápido) · [📁 Estructura](#-estructura) · [📖 Capítulos](#-capítulos) · [💰 Costos](#-costos-de-la-api) · [🤝 Contribuir](#-contribuir)

</div>

---

## 🎯 ¿Qué encontrarás aquí?

Este repositorio contiene **todo el código de ejemplo** del libro *"Desarrollo de Aplicaciones con IA: De Principiante a Experto en Skills, Agentes y RAG"*.

Cada carpeta corresponde a un capítulo y contiene código **listo para ejecutar**, comentado en español, organizado de menor a mayor complejidad.

Al completar el libro y practicar con este código serás capaz de:

- ✅ Llamar a APIs de IA y gestionar conversaciones con historial
- ✅ Diseñar prompts efectivos para aplicaciones reales
- ✅ Construir apps web completas con streaming de respuestas
- ✅ Implementar function calling (skills/tools) para dar acción a la IA
- ✅ Crear pipelines de automatización con IA que toman decisiones
- ✅ Construir sistemas RAG que responden sobre tus propios documentos
- ✅ Diseñar y desplegar agentes autónomos con memoria
- ✅ Lanzar un SaaS de IA completo con autenticación y analytics

---

## 🚀 Inicio rápido

### Requisitos
- **Node.js 18+** — [descargar](https://nodejs.org)
- **Cuenta en OpenAI** con crédito — [registrarse](https://platform.openai.com)
- Conocimientos básicos de JavaScript

### En 3 pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/IA-DEV-LIBRO/desarrollo-aplicaciones-ia.git
cd desarrollo-aplicaciones-ia

# 2. Ir al capítulo 1
cd cap01
npm install

# 3. Configurar la API key
cp .env.ejemplo .env
# Edita .env → OPENAI_API_KEY=sk-proj-tu-clave-aqui

# 4. ¡Ejecutar!
node index.js
```

> 💡 **Coste del capítulo 1**: aproximadamente $0.001. Menos de un céntimo.

---

## 📁 Estructura

```
desarrollo-aplicaciones-ia/
│
├── 📗 cap01/   Primera llamada a la API, chat con historial
├── 📗 cap02/   Prompt engineering: técnicas y sistema de prompts
├── 📗 cap03/   App web con streaming (Express + React)
│
├── 📘 cap04/   Function calling: skills de tiempo y calculadora
├── 📘 cap05/   Skills avanzados: sistema e-commerce completo
├── 📘 cap06/   Pipeline de automatización de emails
│
├── 📙 cap07/   RAG básico: embeddings, chunking, búsqueda semántica
├── 📙 cap08/   Embeddings: similitud, clasificación, recomendación
├── 📙 cap09/   Bases de datos vectoriales: HNSW y Pinecone
├── 📙 cap10/   RAG avanzado: chunking jerárquico y evaluación
│
├── 📕 cap11/   Motor de agentes ReAct con memoria persistente
├── 📕 cap12/   Arquitectura de producción: auth JWT, rate limiting
├── 📕 cap13/   Proyecto final: AskBase SaaS completo
│
├── 📂 community/  Proyectos de la comunidad
└── 📄 README.md
```

---

## 📖 Capítulos

### 🟢 Nivel 1 — Fundamentos

| Cap | Tema | Archivos clave | Ejecutar |
|-----|------|----------------|---------|
| 01 | Primera API call, tokens, historial | `index.js`, `conversacion.js`, `code-assistant.js` | `node index.js` |
| 02 | Prompt engineering: zero-shot, few-shot, CoT | `prompt-manager.js`, `soporte-automatizado.js` | `node app.js` |
| 03 | App web completa con streaming SSE | `backend/server.js`, `frontend/src/App.jsx` | Ver instrucciones cap03 |

### 🔵 Nivel 2 — Skills y Automatización

| Cap | Tema | Archivos clave | Ejecutar |
|-----|------|----------------|---------|
| 04 | Function calling, weather + calculator | `skills/weather.js`, `server-con-skills.js` | `node server-con-skills.js` |
| 05 | 5 skills e-commerce coordinados | `skills/ecommerce.js`, `data/productos.js` | `node server-ecommerce.js` |
| 06 | Pipeline emails → Notion → Slack | `index.js`, `integraciones/` | `node index.js` |

### 🟣 Nivel 3 — RAG y Datos

| Cap | Tema | Archivos clave | Ejecutar |
|-----|------|----------------|---------|
| 07 | RAG básico funcional | `rag-engine.js`, `indexar.js`, `consultar.js` | `node indexar.js && node consultar.js` |
| 08 | Embeddings: similitud, clasificación | `clasificador-zero-shot.js`, `experimento-similitudes.js` | `node clasificador-zero-shot.js` |
| 09 | HNSW local + Pinecone cloud | `vector-store/hnsw-store.js`, `factory.js` | `node indexar.js` |
| 10 | RAG avanzado + evaluación con métricas | `chunkers/`, `evaluador/rag-evaluator.js` | `node evaluar.js` |

### 🔴 Nivel 4 — Agentes y Producción

| Cap | Tema | Archivos clave | Ejecutar |
|-----|------|----------------|---------|
| 11 | Loop ReAct, memoria, multi-agente | `motor-agente.js`, `investigar.js` | `node investigar.js` |
| 12 | Auth JWT, rate limiting, SSE completo | `middlewares/auth.js`, `hooks/useAgent.js` | `node src/server.js` |
| 13 | **AskBase: SaaS completo** | `services/docs.service.js`, `pages/DocsPage.jsx` | Ver instrucciones cap13 |

---

## 🔧 Instrucciones por capítulo

### Capítulos 1 y 2 (scripts Node.js)
```bash
cd cap01   # o cap02
npm install
cp .env.ejemplo .env   # añade tu OPENAI_API_KEY
node index.js
```

### Capítulo 3 (app web)
```bash
# Terminal 1 — Backend
cd cap03/backend && npm install && node server.js

# Terminal 2 — Frontend
cd cap03/frontend && npm install && npm run dev
# → http://localhost:5173
```

### Capítulos 4-6 (backend con skills)
```bash
cd cap04/backend   # ajustar según el capítulo
npm install
cp .env.ejemplo .env
node server-con-skills.js   # o el archivo principal del cap
```

### Capítulo 7 (RAG básico)
```bash
cd cap07 && npm install
node indexar.js    # solo la primera vez
node consultar.js  # CLI interactivo
```

### Capítulos 8-10 (embeddings y RAG avanzado)
```bash
cd cap08   # o cap09, cap10
npm install
node experimento-similitudes.js   # cap08
node indexar.js                   # cap09
node evaluar.js                   # cap10
```

### Capítulo 11 (agente)
```bash
cd cap11 && npm install
node investigar.js
```

### Capítulos 12-13 (producción / SaaS)
```bash
# Backend
cd cap12/backend   # o cap13/backend
npm install
cp .env.ejemplo .env   # configurar todas las variables
node src/server.js

# Frontend (nueva terminal)
cd cap12/frontend   # o cap13/frontend
npm install
npm run dev
```

---

## 🔑 Variables de entorno

### Mínimas (todos los capítulos)
```bash
OPENAI_API_KEY=sk-proj-...         # Obligatoria
```

### Para capítulo 9 con Pinecone (opcional)
```bash
PINECONE_API_KEY=pcsk-...
PINECONE_INDEX_NAME=rag-documentos
VECTOR_STORE_BACKEND=pinecone      # por defecto es 'hnsw' (local)
```

### Para capítulos 12-13 (producción)
```bash
JWT_SECRET=genera-con-openssl-rand-base64-32
PORT=3001
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

---

## 💰 Costos de la API

> Todos los capítulos usan `gpt-4o-mini` y `text-embedding-3-small` por defecto, las opciones más económicas de OpenAI.

| Capítulo | Operación | Coste estimado |
|----------|-----------|----------------|
| 1-2 | Chat básico (por sesión de 10 preguntas) | ~$0.001 |
| 3 | App web (por hora de uso) | ~$0.005 |
| 4-5 | Skills + function calling (por sesión) | ~$0.002 |
| 6 | Pipeline 5 emails completo | ~$0.005 |
| 7 | Indexar 5 documentos (una vez) | ~$0.001 |
| 7-10 | RAG por consulta | ~$0.002 |
| 11 | Agente completo (8 iteraciones) | ~$0.01-0.05 |
| 13 | SaaS (por usuario/hora de uso) | ~$0.01 |

> Con $5 de crédito inicial en OpenAI puedes completar **todo el libro** cómodamente.

---

## 📦 Dependencias principales

| Paquete | Versión | Capítulos | Uso |
|---------|---------|-----------|-----|
| `openai` | ^4.0.0 | Todos | Cliente oficial API OpenAI |
| `express` | ^4.18.0 | 3-13 | Servidor HTTP |
| `dotenv` | ^16.0.0 | Todos | Variables de entorno |
| `cors` | ^2.8.5 | 3-13 | Cross-Origin Resource Sharing |
| `hnswlib-node` | ^3.0.0 | 9 | Vector store HNSW local |
| `@pinecone-database/pinecone` | ^2.0.0 | 9 | Vector store cloud |
| `better-sqlite3` | ^9.0.0 | 12-13 | Base de datos SQLite |
| `jsonwebtoken` | ^9.0.0 | 12-13 | Autenticación JWT |
| `bcryptjs` | ^2.4.3 | 12-13 | Hash de contraseñas |
| `multer` | ^1.4.5 | 13 | Subida de archivos |
| `helmet` | ^7.0.0 | 12-13 | Cabeceras de seguridad HTTP |

---

## 🤝 Contribuir

### Reportar un error
1. Abre un [Issue](../../issues) con el título: `[Cap XX] Descripción breve del error`
2. Incluye: sistema operativo, versión de Node.js, y el mensaje de error completo

### Proponer una mejora
1. Abre un Issue con el título: `[Mejora] Descripción`
2. Si es código, envía un Pull Request con la descripción de los cambios

### Añadir tu proyecto a /community
Si construiste algo con lo aprendido en el libro:
1. Crea una carpeta en `/community/nombre-de-tu-proyecto`
2. Añade un `README.md` explicando qué hace y cómo ejecutarlo
3. Envía un Pull Request

### Guía de estilo del código
- Comentarios en español
- Nombres de variables en camelCase en español cuando sea posible
- Siempre incluir `.env.ejemplo` en proyectos con variables de entorno
- Código funcional antes que perfecto

---

## 🗺️ Roadmap

- [ ] Añadir ejemplos con modelos open source (Ollama + Llama 3)
- [ ] Capítulo extra: integración con LangChain.js
- [ ] Ejemplos con Laravel (PHP) para los capítulos de backend
- [ ] Tests automatizados para los ejemplos clave
- [ ] Versión Docker de cada capítulo con un solo comando

---

## 📄 Licencia

MIT License — libre para uso personal, educativo y comercial.

Ver [LICENSE](LICENSE) para más detalles.

---

## ✉️ Contacto

- **Issues**: para errores y preguntas técnicas sobre el código
- **Discussions**: para preguntas sobre los conceptos del libro

---

<div align="center">

**Construido con ❤️ para la comunidad de desarrolladores hispanohablantes**

*Si este repositorio te ayudó, considera darle una ⭐*

</div>
