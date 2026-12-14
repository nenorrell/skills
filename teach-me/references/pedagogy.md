# Backward design for interactive teaching

Use [Understanding by Design](https://ascd.org/ASCD/pdf/siteASCD/publications/UbD_WhitePaper0312.pdf) to plan. These stages govern the author's decisions. Learners can enter through an interesting problem, a demonstration, a question, or an independent attempt.

## 1. Decide what should carry over

Infer the learner's starting point, purpose and constraints. Complete the sentence “Given ___, the learner can independently ___ because they understand ___.” Honor the user's goal. If they want an intuitive explanation, predicting a change and explaining it can be the whole outcome. If they want to build something, identify the real performance and the tools they can normally use.

For a course, define a culminating performance first. Work back to the enabling skills. Each unit should resolve a genuine obstacle to that performance. Include a way to bring the skills together. Keep the scope honest if a single session covers only part of the subject.

## 2. Decide what would count as evidence

For each outcome, design a fresh situation where a learner makes the key decision. Write the actual task, what a good attempt would show and a plausible way of appearing successful without understanding. Revise the task until it distinguishes the two. A changed number with the solution steps still highlighted rarely tests choosing a strategy.

- **Reasoning.** Ask the learner to predict, explain or revise a model. Look for the relationship that accounts for their observation.
- **Performance.** Inspect the process or product under changed conditions. Keep realistic tools and accessibility aids. Withdraw prompts that supply the decision.
- **Judgment or creative work.** Name the qualities at stake and invite a reasoned choice. Allow several defensible outcomes. Offer contrasting examples and a self-review guide when the interface cannot judge a response reliably.
- **Recall or fluency.** If recall itself is the goal, ask the learner to retrieve the idea in a new order or context. Revisit it later when possible.

Plan for partial understanding. Identify a likely misconception, the observable sign of it and a useful response. Give learners the option of help even during independent practice. Distinguish supported work from an independent attempt, and offer a fresh retry. Avoid unsupported claims of mastery, compulsory scores or a separate exam for a short explanation.

## 3. Choose learning experiences that prepare for the evidence

Plan [gradual release of responsibility](https://education.nsw.gov.au/teaching-and-learning/curriculum/explicit-teaching/explicit-teaching-strategies/gradual-release-of-responsibility) in reverse. Start with the independent decision in each evidence record’s `task` (you do). In the corresponding practice entry, give the learner a similar decision in `action` and plan a response in `feedback` (we do). Model the thinking behind that decision in `guidance` (I do). Use different cases so the demonstration cannot supply the answer. The learner usually encounters the demonstration first, with freedom to revisit or skip familiar material.

For example, to document how a report handles date ranges, first decide what the reader must do alone. Given a new reporting period, they need to include exactly its records. For a report that excludes the end date, show why a record dated June 30 disappears when the range ends June 30. Together, move the end to July 1 and inspect which records return. Then let the reader configure a different period and verify the first and last included records. Keep the actual boundary rules available in the reference throughout.

Use the following methods selectively to support that progression.

| When | Teaching move |
| --- | --- |
| The reasoning is invisible | Use [cognitive apprenticeship](https://www.aft.org/ae/winter1991/collins_brown_holum). Demonstrate a decision aloud, coach the learner through a related one, then fade the prompt. Invite them to explain or compare approaches. |
| A misconception can be tested | Use guided discovery. Have the learner construct or predict something, change a condition, observe the consequence, then reconcile it with their prediction. Explain the principle. |
| Too many details compete for attention | Manage cognitive load. Place the explanation beside the relevant change, demonstrate one relationship and reveal additional controls as they become useful. Keep the goal visible. |
| The learner is stuck or ready to move on | Use mastery learning. Give a specific cue, then a different representation or worked example. Offer another attempt and reduce support as the learner demonstrates understanding. Experienced learners can try the independent case early. |
| The learner will need the idea later | Build in retrieval and spaced practice. Have them recall and use it in a later exercise or return visit. Reuse it in a different context without pre-filling the solution. |

**Keep directions clear as guidance fades.** Learners should always know what they are trying to accomplish, how to act, what to watch and how to recover. Let them decide how to solve the problem. A hint should help them notice something before offering a solution.

## Authoring and review

For a course, several outcomes, or a complex lesson, adapt the [worked plan](../assets/lesson-plan.json) in a private scratch directory. Replace all example content. Use short stable IDs for outcomes. Give each ID one evidence record. A practice entry can serve several outcomes. Include extra fields if useful. Run [validate-lesson.py](../scripts/validate-lesson.py) with Python 3 and the plan path. There are no third-party dependencies.

```sh
python3 "$SKILL_DIR/scripts/validate-lesson.py" "$PLAN"
```

Resolve the skill directory and plan path privately. Fix missing coverage before building. The script checks structure only. Review each outcome against the actual experience after building. Try to succeed by following cues, guessing, or replaying the worked solution. If that shortcut passes, change the task or narrow the claim. Check a partial attempt and an alternative valid approach. For an open response, verify that a learner can use the review criteria to improve their work. Recheck after changing the outcome or evidence.
