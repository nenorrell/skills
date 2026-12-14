// Inline in a standalone HTML lesson. For personal practice with small numeric arrays.
// await runArrayLab('return items.map(n => n * 2)', [[1, 4], [], [0]])
;(() => {
  // This function's source runs in a disposable worker, never in the lesson page.
  function arrayWorker() {
    self.onmessage = ({ data: { source, cases }, ports }) => {
      const send = ports[0].postMessage.bind(ports[0])
      const encode = JSON.stringify
      const results = [], logs = []
      let trace, depth = 0

      function inspect(value) {
        if (typeof value === 'string') return value.slice(0, 180)
        try {
          if (Array.isArray(value) && value.length > 128) return '[…]'
          return (encode(value) ?? String(value)).slice(0, 180)
        } catch { return '[value]' }
      }
      for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
        console[level] = (...values) => {
          if (logs.length < 20) logs.push(Array.from(values.slice(0, 8), inspect).join(' ').slice(0, 300))
        }
      }

      // Wrap the native operation so callbacks run exactly once, with their real
      // arguments and thisArg. Copy each stage before a later edit can mutate it.
      for (const method of ['map', 'filter']) {
        const original = Array.prototype[method]
        Array.prototype[method] = function (callback, thisArg) {
          'use strict'
          if (depth || typeof callback !== 'function' || !Array.isArray(this) ||
              this.length > 128 || trace.length >= 16 || !this.every(Number.isFinite)) {
            return original.call(this, callback, thisArg)
          }
          const input = this.slice(), calls = []
          depth++
          try {
            const output = original.call(this, (item, index, array) => {
              const v = Reflect.apply(callback, thisArg, [item, index, array])
              const returned = typeof v === 'string' ? v.slice(0, 100)
                : Number.isFinite(v) || typeof v === 'boolean' ? v : Boolean(v)
              calls.push({ index, item, returned })
              return v
            })
            if (output.every(Number.isFinite)) trace.push({ method, input, output: output.slice(), calls })
            return output
          } finally { depth-- }
        }
      }

      try {
        const solve = new Function('items', '"use strict";\n' + source)
        for (const items of cases) {
          trace = []
          const value = solve(items)
          if (value === undefined) throw Error('Nothing came back. Start with return and put the array expression on the same line.')
          if (!Array.isArray(value)) throw Error('Return an array of numbers. This code returned ' + inspect(value) + '.')
          if (value.length > 128) throw Error('Try a smaller result with at most 128 numbers.')
          for (let i = 0; i < value.length; i++) {
            if (value[i] === undefined) throw Error('Item ' + (i + 1) + ' is missing. Check that your callback returns a value.')
            if (!Number.isFinite(value[i])) throw Error('Item ' + (i + 1) + ' should be a finite number. Got ' + String(value[i]).slice(0, 60) + '.')
          }
          results.push({ value: value.slice(), trace })
        }
        const reply = encode({ results, logs })
        if (reply.length > 256000) throw Error('This run produced too much data. Try fewer operations.')
        send(reply)
      } catch (error) {
        send(encode({ error: String(error?.message || error || 'The program stopped.').slice(0, 350) }))
      }
    }
  }

  // Create the worker inside an opaque origin so it inherits this frame's CSP.
  // Only a private message port carries results. The draft never enters the HTML.
  function bridge() {
    window.onmessage = event => {
      if (event.source !== parent || !event.ports.length) return
      window.onmessage = null
      const port = event.ports[0]
      let worker, url, timer
      function finish(reply) {
        clearTimeout(timer)
        worker?.terminate()
        if (url) URL.revokeObjectURL(url)
        port.postMessage(reply)
        port.close()
      }
      try {
        const { script, source, cases } = event.data
        url = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }))
        worker = new Worker(url)
        const channel = new MessageChannel()
        channel.port1.onmessage = ({ data }) => finish(data)
        worker.onerror = () => finish('{"error":"The code runner stopped unexpectedly. Try again."}')
        timer = setTimeout(() => finish('{"error":"Time limit reached. Check for a loop that never ends."}'), 1600)
        worker.postMessage({ source, cases }, [channel.port2])
      } catch {
        finish('{"error":"This browser blocked the code runner. Open the HTML file in a current browser."}')
      }
    }
  }

  window.runArrayLab = async (source, cases) => {
    if (typeof source !== 'string' || source.length > 16000) throw Error('Use at most 16,000 characters of JavaScript.')
    if (!Array.isArray(cases) || !cases.length || cases.length > 32 ||
        !cases.every(a => Array.isArray(a) && a.length <= 128 && a.every(Number.isFinite))) {
      throw Error('Use 1–32 test arrays with up to 128 numbers each.')
    }
    const frame = document.createElement('iframe')
    frame.hidden = true
    frame.title = 'Isolated code runner'
    frame.setAttribute('sandbox', 'allow-scripts')
    frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy"
      content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; connect-src 'none'; worker-src blob:; child-src blob:; base-uri 'none'; form-action 'none'">
      <script>(${bridge})()<\/script>`
    const channel = new MessageChannel()
    let timer
    try {
      const reply = await new Promise((resolve, reject) => {
        timer = setTimeout(() => reject(Error('The browser did not start the code runner. Open the file in a current browser.')), 4500)
        channel.port1.onmessage = ({ data }) => resolve(data)
        frame.onload = () => {
          frame.onload = null
          frame.contentWindow.postMessage({ script: '(' + arrayWorker + ')()', source, cases }, '*', [channel.port2])
        }
        document.body.append(frame)
      })
      const result = JSON.parse(reply)
      if (result.error) throw Error(result.error)
      return result
    } finally {
      clearTimeout(timer)
      frame.remove()
      channel.port1.close()
    }
  }
})();
