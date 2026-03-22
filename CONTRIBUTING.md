# Guía de Contribución

¡Gracias por querer contribuir! Este repositorio es el código oficial del libro
"Desarrollo de Aplicaciones con IA". Tu ayuda hace que sea mejor para todos.

## Cómo contribuir

### Reportar un error en el código

1. Busca en los [Issues existentes](../../issues) por si ya está reportado
2. Si no existe, abre uno nuevo con:
   - **Título**: `[Cap XX] Descripción breve`
   - **Capítulo y archivo** donde está el error
   - **Versión de Node.js** (`node --version`)
   - **Sistema operativo**
   - **Mensaje de error completo**
   - **Pasos para reproducirlo**

### Corregir un error (Pull Request)

1. Haz fork del repositorio
2. Crea una rama: `git checkout -b fix/cap04-weather-skill`
3. Corrige el error
4. Commit con mensaje descriptivo: `fix(cap04): corregir manejo de errores en getWeather`
5. Push y abre un Pull Request

### Añadir tu proyecto a /community

Si construiste algo con lo aprendido en el libro, ¡compártelo!

1. Crea una carpeta: `/community/nombre-descriptivo-de-tu-proyecto/`
2. Añade un `README.md` con:
   - Qué hace el proyecto
   - Qué capítulos del libro aplica
   - Instrucciones para ejecutarlo
   - Una captura de pantalla o demo (opcional)
3. El código debe funcionar (tests manuales mínimos)
4. Envía un Pull Request

### Proponer una mejora

Para mejoras de funcionalidad o nuevos ejemplos, abre primero un Issue para
discutir antes de implementar. Esto evita trabajo duplicado.

## Estilo del código

- Comentarios en **español**
- Variables y funciones en **camelCase**
- Siempre incluir `.env.ejemplo` en carpetas con variables de entorno
- Código simple y legible antes que optimizado
- Sin dependencias innecesarias

## Convención de commits

```
tipo(alcance): descripción breve

Tipos: fix, feat, docs, refactor, chore
Alcance: cap01, cap02, ..., cap13, community, docs
```

Ejemplos:
- `fix(cap07): corregir similitud coseno con vectores vacíos`
- `feat(cap11): añadir ejemplo de agente con WebSockets`
- `docs(readme): actualizar instrucciones de instalación cap13`
