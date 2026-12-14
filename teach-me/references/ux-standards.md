# Review the complete learner experience

Apply $frontend-design from first impression through completion. Treat confusion as a blocking defect. Use this review during design and before handoff. Keep the checks private.

## Walk through without coaching

Start at the actual link in a fresh state with no chat instructions. For substantial lessons, use a fresh reviewer when available. Observe where they hesitate or succeed by guessing. Fix the cause in the experience and repeat the check.

| Moment | What must be apparent or possible |
| --- | --- |
| Arrival | Name the goal and why it matters. Identify the starting example, the first action, where to perform it and what to watch. Introduce any prerequisite in plain language. |
| Action | Put the instruction beside the relevant object. Name a specific action with the same words as its control. Keep the learner's change and its consequence in view. Make secondary tools available without competing for attention. |
| Response | Change one input during exploration and again in the independent task. Does the consequence follow directly, without a redundant confirmation? Explain what changed and why, using the learner's actual state. Give one useful next move. Show intermediate steps when the link between cause and effect is hidden. |
| Difficulty | Try a plausible misconception, a partial attempt and an unusual input. Offer a cue, a different way to see the idea and an optional worked example. Keep work intact. Separate service failures from learning feedback. |
| Independence | Keep the task, usable controls, success criteria, retry and optional help visible. Remove hints that give away the key decision. Check that supported and independent work are described accurately. |
| Exploration and return | Try something off the main path, undo, reset, resume and return to the lesson. Ensure a learner can find their way back without losing progress. |
| Completion | Show what the learner accomplished, what principle explains it and where they can apply it next. Let them retry or explore. |

Try both entry paths when the experience doubles as documentation. A newcomer should be able to learn through the example. A returning reader should be able to find the rule, run or inspect a relevant example, and recover from an error without replaying the lesson.

## Inspect all surfaces

- Compare narrow and wide layouts. Check the first view, teaching states, controls, examples, progress, errors, optional media and final handoff. Keep explanations readable while using the activity. Make startup, loading, retry and stop understandable when infrastructure is involved.
- Test keyboard-only use, logical focus after transitions, visible focus, semantic names, touch targets, contrast and reduced motion. Provide tap and keyboard alternatives for dragging and hover. Use more than color to convey meaning. Make moving information pausable or steppable.
- Provide text equivalents for visual evidence and announce meaningful feedback without flooding assistive technology. Check that alternatives preserve the learning challenge. Give equivalent observations without disclosing the conclusion.
- Check reload and re-entry, cold start, missing dependencies and recovery where applicable. Follow host browser rules for previews and renderers, including headless launches. Report tests that were unavailable.
