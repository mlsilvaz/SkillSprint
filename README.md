# SkillSprint

SkillSprint convierte un objetivo profesional en una ruta práctica que se adapta a la evidencia del usuario. GPT-5.6 genera el diagnóstico y evalúa evidencia con salida estructurada; el backend conserva la autoridad sobre puntajes, dominio, decisiones y cambios de estado.

## Flujo actual

```text
Objetivo profesional
→ preguntas diagnósticas
→ perfil y ruta por sprints
→ challenge del sprint activo
→ evidencia del usuario
→ evaluación estructurada con GPT-5.6
→ score, fortalezas y brechas normalizados
→ adaptación determinística
→ comparación antes/después
```

La evidencia puede incluir texto, código, YAML, JSON, comandos y explicación técnica. SkillSprint no ejecuta ese contenido.

## APIs

- `POST /api/diagnostic-questions`: recibe `{ goal }` y devuelve preguntas diagnósticas.
- `POST /api/learning-routes`: recibe `{ goal, answers }` y devuelve `{ profile, route }`. Conserva temporalmente una rama legacy estrictamente separada.
- `POST /api/evaluate-evidence`: recibe el identificador de ruta, contexto del sprint activo y evidencia; devuelve `{ evaluation, adaptation }` sin modificar directamente la ruta.

Los tres endpoints usan GPT-5.6 mediante `https://api.openai.com/v1/responses`, JSON Schema estricto y validación Zod posterior. El modelo se configura exclusivamente en backend mediante `OPENAI_MODEL`; el valor requerido para la hackathon es `gpt-5.6`.

La generación de la ruta adaptativa solicita una salida compacta de tres o cuatro sprints y dispone de hasta 120 segundos. Usa razonamiento y verbosidad bajos para reducir latencia sin cambiar el modelo ni recurrir a un fallback.

## Evaluación y adaptación

El backend recalcula el score con `sum(criterionScore × criterionWeight) / 100` y deriva el dominio con umbrales fijos:

- `0–49`: `not_mastered` → `REPEAT_CHALLENGE`.
- `50–79`: `partial` → `ADD_REMEDIATION`.
- `80–100`: `mastered` → `CONTINUE`.

Para el MVP solo esas tres decisiones producen cambios. `INCREASE_DIFFICULTY` y `REDUCE_DIFFICULTY` permanecen en el contrato de dominio, pero una recomendación del modelo nunca les concede autoridad sobre la ruta.

La aplicación aplica la adaptación en memoria: completa y avanza, mantiene el challenge activo o inserta un sprint remedial breve antes del siguiente sprint original. Siempre valida orden consecutivo, IDs únicos y máximo un sprint activo.

## Seguridad

- `OPENAI_API_KEY` se lee únicamente en código servidor y debe permanecer en `.env.local`.
- `.env.local` está ignorado y no debe publicarse.
- La evidencia se limita a 20–15.000 caracteres, se trata como contenido no confiable y se delimita fuera de las instrucciones del desarrollador.
- No se ejecuta código ni comandos enviados por el usuario.
- Los logs no incluyen evidencia completa, prompts, headers de autorización ni secretos.
- Los errores 400, 401, 429, timeout y 5xx se convierten en mensajes seguros.
- `/api/evaluate-evidence` tiene un límite local en memoria de cinco solicitudes por minuto y cliente. Es apropiado para la demo, no para despliegues distribuidos.
- No existe fallback a otro modelo ni respuesta simulada de producción.

Los puntajes asistidos por IA son formativos; no constituyen certificación profesional ni acreditación académica.

## Ejecución local

Requisitos: Node.js 20 o superior y una API key con acceso al modelo configurado.

```powershell
npm install
Copy-Item .env.example .env.local
```

Configura el archivo local, sin publicarlo:

```env
OPENAI_API_KEY=tu_api_key
OPENAI_MODEL=gpt-5.6
```

Inicia la aplicación y abre [http://localhost:3000](http://localhost:3000):

```powershell
npm run dev
```

## Validación

```powershell
npm run lint
npm test
npx tsc --noEmit --ignoreDeprecations 6.0 --incremental false
npm run build
git diff --check
```

## Limitaciones

El estado vive solo en memoria React y se pierde al recargar. No hay autenticación, base de datos, persistencia remota, carga de archivos, integración GitHub, evaluación de repositorios, multimodalidad ni certificación. El rate limit local no se comparte entre procesos.

Consulta [docs/EVIDENCE_EVALUATION_AND_ADAPTATION.md](docs/EVIDENCE_EVALUATION_AND_ADAPTATION.md), [docs/AI_DIAGNOSTIC_AND_ROUTE.md](docs/AI_DIAGNOSTIC_AND_ROUTE.md) y [docs/ADAPTIVE_LEARNING_DOMAIN.md](docs/ADAPTIVE_LEARNING_DOMAIN.md) para el diseño técnico.
