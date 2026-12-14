# Local practice labs

## Make practice the main view

Design an original, course-specific workspace using $frontend-design. Start with a working, editable example that already produces a meaningful visible effect. Give learners control over code and input. Let them trace what happens to one value, record or request and change it again without waiting for a score. Connect feedback to that precise change. Use plain language to introduce syntax as it becomes relevant.

For beginners, teach the mental model before asking them to write the solution. Make the first run a worked example. Explain the important line and what its inputs mean. Reveal changes as they happen, including intermediate results and boundary cases. Ask them to predict the next result and try an edit, then offer a fresh challenge with less starter code where they must select the approach. Changing a literal or copying a solution cannot establish that skill. Make walkthroughs replayable and let experienced learners go straight to practice.

Keep the challenge, editable starter, Run control, output and feedback together on desktop. On a phone, keep the effect within reach of the editor. Label the editor. Keep Tab usable for leaving it, expose keyboard shortcuts next to their controls and announce run status without reading an entire console aloud. Include an accessible alternative for every direct manipulation.

- Show what success looks like with a small example. Let learners make an actual change and inspect the result. Gradually remove scaffolding. Preserve drafts, attempts and completion per course and exercise locally. Handle missing storage. Reset only the selected exercise and protect work from accidental loss.
- For short, isolated, side-effect-free exercises, preview edits and rerun cheap cases automatically after a brief typing pause. Discard stale responses, limit execution time and keep the draft editable. Make detailed results available on demand. Never auto-run code with external side effects.
- When explicit execution is appropriate, **Run** executes the current draft and shows actual output and diagnostics. **Check** evaluates behavior on representative inputs including a useful edge case. Separate the two actions when free experimentation helps. Accept alternative correct implementations. Avoid matching source strings or marking success on exit code alone.
- For functions, invoke the learner's function with controlled fixtures in the same disposable runtime. Return structured values and compare against independently derived expectations. For SQL, compare results, including duplicates, nulls and ordering when relevant. For an API, check status, payload and state. Explain the first mismatch with input, expected and actual values. Treat client-visible tests as practice checks only.
- Provide progressive hints and an optional worked example that preserves the learner's draft. Invalidate stale feedback on edits. Only credit the exact attempt that passed. Distinguish learner mistakes from service, timeout and setup failures.

## Pick the smallest real runtime

Match the runtime to the learning goal. Browser JavaScript can run locally in a page. Node-specific APIs, a PostgreSQL planner or a multi-service system need their real runtimes. Use an offline browser runtime such as a bundled interpreter or SQLite WASM when it provides the required behavior. Isolate learner code from the lesson DOM, storage, credentials and network. Use an opaque sandboxed context with restrictive CSP and a disposable worker with a deadline where appropriate. A same-origin worker alone can still issue requests. Never evaluate arbitrary submissions on the host, in the main page or via a shell. Render output as text.

When a native runtime or real service is needed, check the selected Docker context is local, the daemon responds, and required images are available. Use Docker when available and necessary. Use project-specific, disposable resources. Respect instructions on downloads. If Docker is unavailable, choose a working equivalent where possible, state any differences and provide a tested path for the rest. Clearly label simulations. Never fake runtime output or silently swap the requested backend for another.

### Standalone JavaScript array lessons

For small numeric arrays, inline [browser-lab.js](../scripts/browser-lab.js) verbatim in a classic script in the HTML. It creates a fresh sandboxed iframe and time-limited worker. Call after the body exists. This helper accepts a synchronous function body with the parameter `items` and expects a finite numeric array as the result.

```js
const {results, logs} = await runArrayLab('return items.filter(h => h >= 3).map(h => h * 2)', [[1,3,4], []])
const {value, trace} = results[0]
```

Display the actual returned `value`. Each recorded top-level numeric map or filter operation includes `method`, `input`, `output` and `calls` with `index`, `item` and `returned`. A filter compacts indices. Track each survivor to its next position. If the trace cannot explain the final output, show the values directly and skip unsupported inferences. Catch errors, keep the draft editable, bound preview frequency and discard stale responses.

### Local infrastructure

Own setup and service lifecycle. These are private implementation instructions for Codex. Use an existing project launcher if it meets the learner's needs. Otherwise start the necessary services yourself or build a working one-click launcher. Deliver a running, verified lesson or that launcher. Keep the lesson available through handoff. No manual commands unless executing them is the learning objective.

- Make the first action usable from a cold start. Check runtime, local context, image and port availability yourself. Wait for an actual successful exercise, request or query before claiming readiness. Reuse only the intended lesson. Never take over an unrelated process.
- When a launcher is needed, use a platform-appropriate app or trusted, narrowly scoped local controller with working start, retry and stop actions. An HTML button by itself cannot start Docker. Avoid terminal windows, fake launch buttons, public listeners and generic shell endpoints. Design every state with $frontend-design, including permission, missing dependency, timeout and recovery. Keep work on retry. Verify restart after stopping.
- Keep track of owned processes, projects and ports. Provide a safe way to stop and return to the lesson without commands. Shut down test resources and leave unrelated services untouched.

### Optional Docker runner for JavaScript or Python

For individual practice needing Node or Python, copy [start-lab.mjs](../scripts/start-lab.mjs) and [lab-server.mjs](../scripts/lab-server.mjs) beside a trusted, self-contained `index.html`. Use Node 20+ on the host and a local official Docker image. Invoke the helper privately with a stable, available lesson-specific port.

| Private invocation | Local image |
| --- | --- |
| `node start-lab.mjs javascript 8150` | `node:22-bookworm` |
| `node start-lab.mjs python 8150` | `python:3.13-slim-bookworm` |

The helper checks the lesson page and route, and emits JSON. On success use `url`, `reused` and the new server's `pid` if present. Check the actual language with a benign submission before handoff. On failure handle the `error` code privately. The helper never pulls images. On macOS, optional `--start-docker` starts Docker Desktop in the background when allowed. Verify process ownership before stopping a new server. Preserve reused sessions.

The server reads the page once on startup. Restart after editing the file. It serves only that page and a same-origin endpoint. Inline styles, scripts, SVG and data images work. Use a different project layout when additional assets, a persistent filesystem, stdin prompts, libraries or service networking are essential.

Wire Run and Check to the following request from the page. Handle rejected requests and restore controls in a finally block.

```js
async function run(code) {
  const response = await fetch('/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code })
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result // { stdout, stderr, exitCode }
}
```

Source travels over stdin to a fresh, network-disabled non-root container with read-only root, temporary scratch space, no host mounts and a five-second program deadline. Allow one run at a time and 32 KiB each for the JSON request and each output stream. Keep the server on loopback for trusted local practice. It is unsuitable for public or multi-user execution.

For function exercises, separate the learner's console output from the values used for grading. For example, generate a fresh marker with `crypto.randomUUID()` in the page, then append a test harness to the submitted source. This JavaScript example assumes a synchronous `solve(input)` returning a JSON-compatible value.

```js
const marker = 'RESULT_' + crypto.randomUUID() + '_'
const harness = `
  const results = ${JSON.stringify(inputs)}.map(input => solve(input))
  console.log("\\n" + ${JSON.stringify(marker)} + JSON.stringify(results))
`
const { stdout, stderr, exitCode } = await run(draft + '\n;{\n' + harness + '\n}')
```

Check the exit code, find the marked line in stdout, parse its JSON and validate the shape and result count. Display remaining output and diagnostics separately. Handle a missing or malformed result explicitly. Keep the expected values outside the submitted program.

### APIs, databases and other services

Build a small reproducible Docker Compose project when the exercise needs multiple processes or state between requests.

- Choose a unique lesson project name and use it consistently with `docker compose -p NAME`. Pin compatible images. Seed deterministic fictional data and lesson-only credentials. Keep secrets out of the UI, build context and logs. Use a dedicated internal network and bind only the necessary UI or gateway port to `127.0.0.1`. Keep database ports internal where possible.
- Have the browser talk to a narrowly scoped API. Use a least-privileged exercise role, query or request deadlines, result limits and a reliable restore from seed. Keep administrative reset credentials outside the learner runtime. For learner-written services use disposable, constrained containers with access only to their lesson dependencies. Never mount the Docker socket, home directory or unrelated projects.
- Include a health check that exercises readiness and wait for dependencies before seeding or enabling Run. Implement working launch, exercise reset and shutdown controls. Validate the resolved config, launch locally, test the actual request or query, reset twice, verify the original state, and check clean shutdown. Scope teardown to the lesson. Avoid global cleanup or removing user-owned volumes. Restart the requested learning environment for immediate use.

See Docker's [run flags](https://docs.docker.com/reference/cli/docker/container/run/), [network isolation](https://docs.docker.com/engine/network/drivers/none/) and [Compose readiness](https://docs.docker.com/compose/how-tos/startup-order/) for details.

## Test as a learner

Check a failing starter, a plausible wrong answer, two valid approaches where practical, malformed input and recovery. Try a long-running submission in a bounded runner. Check that editing, reset, navigation, saving and resuming work, and that a new run cannot inherit unintended state. Stop temporary test services. Report any remaining services, their URLs and how to stop them.
