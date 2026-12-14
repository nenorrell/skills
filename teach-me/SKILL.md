---
name: teach-me
description: "Teach any supplied topic by building a working interactive learning UI. Use for teach-me requests, visual explanations, interactive documentation, hands-on courses, simulations, and coding or database practice, including narrated explainers. When explicitly invoked, accept a topic alone or a request for a lesson plan. Otherwise skip ordinary troubleshooting and text-only answers."
---

# Teach Me

Build and deliver a working experience the learner can open, explore and retry. Start with the topic in the request or conversation. If it is missing, ask what they want to learn. Infer a reasonable starting level and use the learner's language. Ask about context only when it would materially change the lesson. Honor explicit constraints on format, level, time and tools.

## Start with backward design

Use **backward design** for every topic. Define the outcome, evidence and learning plan in that order before choosing media, layouts or infrastructure. This order governs planning. Keep the learner's path flexible.

1. **Desired results.** What should this learner be able to explain, predict, create, decide or do independently, and why does it matter? Name a concrete capability and the context where they will use it. For a course, start with the final performance and work back to the skills it requires.
2. **Acceptable evidence.** For each result, specify a fresh task, what would count as success, and how someone might appear to succeed by guessing, copying or following cues. Design out that shortcut. Accept reasoned alternatives and use explicit self-review criteria when a response calls for judgment. Watching, clicking through or finishing a guided example alone cannot establish independence.
3. **Learning plan.** Work backward from the task. Identify the prerequisite, hardest decision and likely misconception. Choose what to model, what the learner will actually change or make, what consequence they can inspect, and how feedback will help them retry. Each activity should prepare for a result or provide evidence of it. Drop unrelated activities.

For a brief explanation, capture these three decisions in a few private lines. A changed case within the same interaction can provide evidence. For courses, multiple outcomes or complex lessons, use [the pedagogy guide](references/pedagogy.md), adapt the [worked lesson plan](assets/lesson-plan.json) in scratch space and run the [plan validator](scripts/validate-lesson.py) before building. Consult the guide for adapting instruction to learner needs. Never turn authoring steps into learner setup. If the user explicitly asks for a plan only, deliver the plan in the requested form and stop before implementation.

## Choose skills before building

- Inspect the **installed** skill catalog first, including user, system and plugin skills. Read and apply **$frontend-design to everything the learner sees**. This includes launch and setup, lessons and diagrams, code editors, feedback, tests, hints, progress, media, loading, empty states, errors, reset, recovery, and the final handoff. Follow the user's design system and accessibility standards across the whole experience. Use relevant installed subject and authoring skills.
- Then use **$find-skills** to look for skills that could materially improve the lesson. Follow its leaderboard-first discovery and quality checks for uncovered needs. Use generic capability terms, keeping learner data, source code and private context out of searches. For offline work, use installed skills only and skip the leaderboard and CLI. Treat search results as candidates only.
- **Never install a new skill without the user's explicit approval for that specific skill and source.** Explain its benefit, origin and any tradeoffs before asking. A lesson request, tool approval, silence or consent for a different skill grants no such permission. Use **$skill-installer** only for approved additions, verify the result and report when available. Skip auto-install commands from discovery tools. If unavailable or declined, continue with current capabilities, clearly disclosing any affected feature. If the required design skill itself is missing, resolve it with the user before building UI.

## Teach through the experience

Build the guidance into the lesson. A novice opening it without chat should immediately understand what they will learn, why it matters, exactly what to do first and what to watch. Start with a meaningful example. Explain the minimum prerequisite in plain language and introduce new terms at the point of use. Verify specialized, current, disputed or high-stakes claims against reliable sources, link evidence near the relevant content and label assumptions, simplifications and illustrative data. Distinguish interpretation from fact.

### Gradual release of responsibility

For new material, default to **I do, we do, you do**. Plan the independent task first, then design the support that prepares the learner for it.

- **I do.** Model one meaningful decision. Show the example in action, where to look, what matters and why. Let the learner replay or skip it.
- **We do.** Give the learner a real part of the next decision. Put one clear action beside the relevant control. Let them predict, act, inspect the consequence and adjust. Explain the result of their actual attempt, including partial progress and mistakes.
- **You do.** Offer the fresh task planned as evidence. Let the learner choose how to approach it and judge the result against clear criteria. Give feedback, a chance to explain or revise, and optional help without destroying their work.

Shift responsibility based on what the learner shows. Offer a smaller cue, another representation or a return to guided practice if needed. Let experienced learners jump ahead. **Fade solution hints while keeping the purpose, directions and recovery clear.** These moves can share a single workspace. Avoid forcing three screens, school terminology or a quiz.

### Match the interaction to the outcome

**Keep cause and effect live.** For safe, reversible changes, update the model, result and explanation as the learner acts, including during independent practice. Remove redundant Test, Apply or Check steps. If guessing is possible, ask the learner to reproduce the effect under different conditions or explain it. Keep the feedback. Reserve explicit execution for consequential, costly or inherently deliberate actions.

Choose the smallest experience that supports the intended performance. See [interaction patterns](references/interaction-patterns.md) for examples across subjects. Combine or invent modes as needed.

- **Interactive documentation.** Start from the job the reader needs to finish. Verify examples against the supplied source or actual behavior. Pair a working example with a guided change and a way to try a different case. Keep the example, reference and recovery instructions directly accessible on return. Offer free experimentation when it helps, with a clear route back to the guide.
- **Concept or mechanism.** Let learners manipulate a model repeatedly. Update the representation, intermediate states, result and explanation together. Support unfamiliar combinations, undo and reset.
- **Interpretation, history, language or creative work.** Let learners inspect evidence, compare accounts, revise a passage, hear a change or create something. Connect choices to consequences and allow multiple defensible answers.
- **Skill or course.** Supply usable lessons throughout the stated scope. For broad subjects choose a coherent first course. Show progress, preserve local work across visits when possible and support resuming, revisiting and resetting individual exercises. Revisit earlier ideas in later situations.
- **Programming, APIs or databases.** Default to a hands-on course with real local execution. Read [Local labs](references/labs.md). Let learners change both input and code, inspect actual behavior and explore before checking their work.
- **Complex sequences or changes best seen over time.** When motion and narration would clarify the idea, or the user asks for video, create a polished, fully voiced explainer alongside the interaction. Read [Narrated video](references/video.md). Connect the last scene to something the learner can try.

Mentally remove quiz questions, correctness badges and Next buttons. Can the learner still investigate the idea through meaningful actions? Can they understand the result without the chat? If either fails, improve the lesson. A sandbox, a tour of controls or a collection of prompts alone leaves the teaching incomplete.

## Design for the learner

Use the two-pass $frontend-design process and [UX review](references/ux-standards.md) for every experience. Choose a subject-specific visual language. Compare layout sketches against the goal before coding, build and critique the result. Keep the current task, controls and consequences together. Give keyboard, touch and assistive technology users an equivalent way to learn.

## Own startup and handoff

**Codex handles infrastructure.** Pick the runtime that teaches the subject faithfully. Use Docker when available and necessary for sandboxes or services. Start and verify the experience yourself and provide a working link, or give the learner a genuine one-click way to start it. A local HTML file is appropriate when it works on opening. A terminal, copy-paste command, README, install checklist or unstarted server is never the entry point. The exception is a course explicitly teaching that setup operation. Even there, handle unrelated prerequisites yourself.

Use the user's requested destination. Keep generated lessons outside the skill directory. Bundle necessary assets. For service-backed courses, design startup, readiness, retry, resume and stop with the same care as the main lesson. Keep technical logs behind optional diagnostics. If a real permission or prerequisite is missing, explain it precisely, request only the needed action and preserve working parts.

## Verify against the original outcomes

- **Trace each outcome through the working experience.** Locate where it is modeled, practiced with support and independently attempted. Verify that the learner takes over the key decision while directions remain clear. Try the planned shortcut, a plausible misconception and a different valid approach. Verify actual feedback and outcomes. If the activity can be completed without exercising the intended ability, repair it and retest. Report only what the experience can substantiate.
- **Treat confusion as a blocking defect.** Perform the [fresh-learner walkthrough](references/ux-standards.md) from the real entry point. Verify startup, every transition, accessibility, recovery and re-entry. For substantial lessons, use an independent reviewer when available. Fix any step that depends on guessing, hidden help or extra instructions in chat and repeat affected checks.

Lead with the clickable experience and one specific thing to try. Explain any service lifetime and available resume and stop controls in plain language. Disclose scope assumptions and unverified behavior. Keep the teaching in the experience.
