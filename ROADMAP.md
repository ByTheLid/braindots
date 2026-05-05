# 🗺️ ROADMAP — BrainDots Physics Puzzle

> Высокоуровневый трекер прогресса и определение Agent Pipeline.

---

## Текущий статус

| Фаза | Название | Статус | Дата |
|------|----------|--------|------|
| 0 | Project Init & Scaffolding | ✅ Done | 2026-05-05 |
| 1 | Configuration (`config.js`) | ✅ Done | 2026-05-05 |
| 2 | Physics World | ✅ Done | 2026-05-05 |
| 3 | Level Definition | ✅ Done | 2026-05-05 |
| 4 | Basic Rendering | ✅ Done | 2026-05-05 |
| 5 | First Integration (ball + platforms) | ✅ Done | 2026-05-05 |
| 6 | Input System | ✅ Done | 2026-05-05 |
| 7 | Drawing System | ✅ Done | 2026-05-05 |
| 8 | Drawing Integration | ✅ Done | 2026-05-05 |
| 9 | Win/Lose Logic | ✅ Done | 2026-05-05 |
| 10 | UI State Rendering | ✅ Done | 2026-05-05 |
| 11 | Restart Button | ✅ Done | 2026-05-05 |
| 12 | Polish & Responsiveness | ✅ Done | 2026-05-05 |
| 13 | Final Verification | ✅ Done | 2026-05-05 |

---

## Agent Pipeline

Строгий порядок работы для каждой фазы:

```
┌─────────────────┐
│  docs-manager   │  1. Обновляет планы и документацию перед началом
└────────┬────────┘
         ▼
┌─────────────────────────────────────────┐
│         Core Agents (параллельно)       │
│                                         │
│  /physics-engine  → physics.js          │
│  /canvas-ui       → renderer.js, input  │
│  /ui-ux-designer  → HTML, CSS, DOM UI   │
│  /lead-architect  → config, drawing,    │
│                     level, game-state   │
└────────┬────────────────────────────────┘
         ▼
┌──────────────────────┐
│  integration-agent   │  3. Связывает модули в main.js
└────────┬─────────────┘
         ▼
┌──────────────────────┐
│    code-reviewer     │  4. Проверяет SRP/DRY/KISS
└────────┬─────────────┘
         ▼
┌──────────────────────────────────────┐
│  debugger + performance-engineer     │  5. Фиксы + оптимизации
└────────┬─────────────────────────────┘
         ▼
┌──────────────────────┐
│   lead-architect     │  6. Финальное одобрение + Git commit
└──────────────────────┘
```

### Правила Pipeline:
1. **Никакой код не пишется** без обновления планов через `docs-manager`
2. **Core Agents работают параллельно** в рамках своих зон ответственности
3. **integration-agent** подключается ТОЛЬКО после готовности всех модулей фазы
4. **code-reviewer** блокирует мерж при нарушениях SRP/DRY/KISS
5. **lead-architect** делает финальный коммит с conventional commit message

---

## Agent Roster

| Агент | Зона ответственности | Файлы |
|-------|---------------------|-------|
| `/lead-architect` | Архитектура, config, drawing, level, game-state | config.js, drawing.js, level.js, game-state.js |
| `/physics-engine` | Matter.js мир и тела | physics.js |
| `/canvas-ui` | Canvas 2D рендер, pointer-события | renderer.js, input.js |
| `/ui-ux-designer` | DOM, HTML, CSS, адаптивность | index.html, style.css |
| `/integration-agent` | Оркестрация game loop | main.js |
| `/code-reviewer` | Ревью кода, SRP/DRY/KISS | — (только читает) |
| `/debugger` | Баг-фиксы | Любой файл (точечно) |
| `/performance-engineer` | Оптимизация рантайма | Любой файл (точечно) |
| `/docs-manager` | Документация | *.md файлы |

---

## Следующее действие

**→ Phase 1:** Написать `config.js` со всеми константами (Agent: `/lead-architect`)
