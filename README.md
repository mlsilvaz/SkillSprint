# SkillSprint

SkillSprint convierte un objetivo profesional en un diagnóstico generado con IA y una ruta práctica organizada por sprints.

## Flujo actual

1. El usuario define la habilidad, objetivo profesional, nivel declarado, horas semanales, duración y preferencia de aprendizaje.
2. GPT-5.6 genera entre tres y cinco preguntas diagnósticas orientadas a competencias.
3. El usuario responde las preguntas en texto.
4. GPT-5.6 genera un perfil diagnóstico y una ruta estructurada de tres a seis sprints.
5. SkillSprint muestra el nivel estimado, fortalezas, brechas, prioridades y el primer sprint activo con sus actividades, challenge, evidencia esperada y rúbrica.

La aplicación todavía no recibe ni evalúa evidencia y no persiste información entre recargas.

## API

### `POST /api/diagnostic-questions`

Recibe:

```ts
{ goal: LearningGoal }
```

Devuelve:

```ts
{ questions: DiagnosticQuestion[] }
```

### `POST /api/learning-routes`

El contrato principal recibe:

```ts
{ goal: LearningGoal; answers: DiagnosticAnswer[] }
```

Devuelve:

```ts
{ profile: LearningProfile; route: LearningRoute }
```

El endpoint conserva temporalmente el contrato diario anterior para consumidores legacy. La interfaz principal ya utiliza directamente el dominio por sprints.

Ambos endpoints utilizan GPT-5.6 mediante `https://api.openai.com/v1/responses`, salida estructurada con JSON Schema y validación Zod posterior en el backend.

## Configuración local

Requisitos:

- Node.js 20 o superior.
- Una API key de OpenAI con acceso al modelo configurado.

Instala las dependencias:

```powershell
npm install
```

Copia `.env.example` como `.env.local` y configura:

```env
OPENAI_API_KEY=tu_api_key
OPENAI_MODEL=gpt-5.6
```

`OPENAI_MODEL` centraliza el modelo utilizado por el backend. Para la hackathon, el valor requerido es `gpt-5.6`.

`OPENAI_API_KEY` es un secreto del backend: debe permanecer en `.env.local`, nunca debe incorporarse al código cliente ni publicarse en el repositorio.

Inicia la aplicación:

```powershell
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Validación

```powershell
npm run lint
npm test
npx tsc --noEmit --ignoreDeprecations 6.0 --incremental false
npm run build
```

La documentación técnica del flujo está en `docs/AI_DIAGNOSTIC_AND_ROUTE.md` y el dominio adaptativo en `docs/ADAPTIVE_LEARNING_DOMAIN.md`.
