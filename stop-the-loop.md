# How to stop a JavaScript exercise that never finishes

The first exercise in our [ticket checkout](https://gilmargnj.github.io/rulebench-examples/) multiplies a price by a quantity. A beginner can change the formula, run it and check three orders. That sounds simple until somebody tries this experiment.

```js
let tickets = 3
while (tickets > 0) {
  // Forgot to subtract one.
}
```

In the linked exercise, the page stays responsive. You can press Reset right away. If you wait, the editor stops the attempt and shows a hint. Try this only inside the exercise, where the code runs in a disposable worker. Pasting an endless loop into a page's own console can freeze that tab.

## Who gets to stop the loop?

An early design might put a timeout next to the code it supervises.

```js
setTimeout(showHint, 2000)
runExercise()
```

The timer schedules a callback. The current task still has to give the browser a chance to run it. An endless synchronous loop on that same thread never gets that far. Wrapping the exercise in a promise would still leave the work on the same thread.

Here's a more useful division of labor. The page owns the buttons, output and timer. A [dedicated worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) owns one attempt. The two exchange small messages. Only the page decides which result to display.

## Give each attempt an identity

The easiest version to reason about creates one worker per press of Run. That way, variables from the last exercise can't leak into the next attempt. This simplified controller takes an already constructed worker.

```js
let active = null
let deadline

function stop() {
  clearTimeout(deadline)
  active?.terminate()
  active = null
}

function begin(worker, source, show) {
  stop()
  active = worker

  function finish(text) {
    if (worker !== active) return
    stop()
    show(text)
  }

  worker.onmessage = event => finish(String(event.data))
  worker.onerror = () => finish('Could not run this example.')
  deadline = setTimeout(() => finish('Check for an endless loop.'), 2000)
  worker.postMessage({ source })
}
```

The small comparison in `finish` does a surprising amount of work. Imagine you stop attempt A and start B. Any late callback belonging to A has to ask whether A is still current **before** it clears the timer or changes the output. If it cleaned up first, it could cancel B's deadline.

The Reset button calls the same `stop` function and restores the original text. A syntax error, a result and a timeout are simply three ways to finish an attempt.

## Give the browser a chance to prove you wrong

[The browser test](test_lesson.cjs) checks the original answer, a wrong solution and a corrected one. Then it deliberately runs the endless loop and waits for the timeout message. There's one more test worth keeping.

1. Start a second endless loop and immediately press Reset.
2. Run the restored example and confirm it prints 24.
3. Wait until the cancelled attempt's original deadline has passed.
4. Check that the page still says 24.

Step three is the interesting one. A test that stops as soon as it sees 24 can pass even when an old timeout is about to replace that answer. Waiting here is part of the behavior under test. Other assertions wait for the output itself.

To run the test locally, install Chrome and use a temporary checkout with Node.js and Playwright installed.

```sh
npm install --no-save --no-package-lock playwright@1.62.1
node test_lesson.cjs
```

## What a worker can and can't promise

The timer may fire later than requested, especially in background tabs. [Termination](https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate) is immediate once requested. The worker gets no final cleanup turn. Keep any state that must survive a timeout in the parent.

The [complete page](index.html) builds a worker from a local Blob so that the lesson can run from a single file. It bounds the displayed output and blocks network connections with a content security policy. A worker alone does not make arbitrary third-party code safe. This example is for a learner's own short snippets. A service running submissions from strangers needs isolation and resource controls designed for that purpose.

The grading code and the worker solve different problems. A program that prints the wrong total should get a useful example. A program that never prints anything should still leave its author a working Reset button.

---

*Independent engineering example created with OpenAI Codex. The exercise and its browser test run locally.*
