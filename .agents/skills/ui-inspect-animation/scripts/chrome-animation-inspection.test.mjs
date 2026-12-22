import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

import {
  animationTargetLayoutDeltas,
  assertAnimationInspectionReady,
  buildAnimationInspectionMarkdown,
  captureAnimationInspectionTimeline,
  captureAnimationPreFrame,
  captureNoMotionEvidence,
  cleanupAnimationInspection,
  createAnimationInspectionReportData,
  discoverAnimationInspection,
  evaluateByValue,
  maxRectDelta,
  measureLiveAnimationInspection,
  prepareAnimationInspectionTarget,
  prepareChromeCdp
} from "./chrome-animation-inspection.mjs";

test("maxRectDelta reports movement and size changes from the first frame", () => {
  assert.deepEqual(
    maxRectDelta([
      { rootRect: { height: 40, width: 100, x: 10, y: 20 } },
      { rootRect: { height: 35, width: 110, x: 14, y: 18 } }
    ]),
    { height: 5, width: 10, x: 4, y: 2 }
  );
});

test("animationTargetLayoutDeltas reports each selected target independently", () => {
  assert.deepEqual(
    animationTargetLayoutDeltas([
      {
        animations: [
          {
            candidateIndex: 0,
            rect: { height: 20, width: 100, x: 0, y: 0 }
          },
          {
            candidateIndex: 1,
            rect: { height: 20, width: 20, x: 5, y: 5 }
          }
        ]
      },
      {
        animations: [
          {
            candidateIndex: 0,
            rect: { height: 25, width: 100, x: 10, y: 0 }
          },
          {
            candidateIndex: 1,
            rect: { height: 20, width: 18, x: 5, y: 8 }
          }
        ]
      }
    ]),
    {
      0: { height: 5, width: 0, x: 10, y: 0 },
      1: { height: 0, width: 2, x: 0, y: 3 }
    }
  );
});

function finishedInspection() {
  return {
    discovery: {
      candidates: [{ index: 0, signature: "first" }, { index: 1, signature: "second" }],
      infinite: []
    },
    live: { animationCount: 2, candidateSignatures: ["first", "second"], status: "finished" },
    pre: { file: "00-pre.png" },
    timeline: {
      candidateSignatures: ["first", "second"],
      frames: [0, 0.25, 0.5, 0.75, 1].map((progress) => ({
        animations: [{ candidateIndex: 0 }, { candidateIndex: 1 }],
        file: `${progress}.png`,
        progress
      }))
    }
  };
}

test("readiness requires all five captured positions, including when extra samples are requested", () => {
  const ready = finishedInspection();
  const { frames } = ready.timeline;
  frames.splice(1, 0, { ...frames[0], file: "extra.png", progress: 0.1 });
  assert.doesNotThrow(() => assertAnimationInspectionReady(ready));
  frames[3].progress = 0.75;
  assert.throws(() => assertAnimationInspectionReady(ready), /checkpoint/);
  frames.splice(1);
  assert.throws(() => assertAnimationInspectionReady(ready), /checkpoint/);
});

test("readiness rejects missing screenshots and missing or substituted candidates on any frame", () => {
  const ready = finishedInspection();
  const last = ready.timeline.frames.at(-1);
  last.file = "";
  assert.throws(() => assertAnimationInspectionReady(ready), /screenshot/);
  last.file = "last.png";
  last.animations.pop();
  assert.throws(() => assertAnimationInspectionReady(ready), /incomplete/);
  last.animations.push({ candidateIndex: 0 });
  assert.throws(() => assertAnimationInspectionReady(ready), /incomplete/);
  last.animations[1].candidateIndex = 42;
  assert.throws(() => assertAnimationInspectionReady(ready), /incomplete/);
});

test("readiness rejects signatures outside discovery, duplicate selections and unfinished measurements", () => {
  const ready = finishedInspection();
  for (const status of ["missing", "cancelled", "timeout"]) {
    assert.throws(
      () => assertAnimationInspectionReady({ ...ready, live: { animationCount: 2, status } }),
      /did not finish/
    );
  }
  for (const invalid of ["unknown", "first"]) {
    ready.timeline.candidateSignatures[1] = invalid;
    assert.throws(() => assertAnimationInspectionReady(ready), /signature/);
  }
});

test("readiness compares the measured signatures with the timeline even at equal counts", () => {
  const ready = finishedInspection();
  ready.live.candidateSignatures = ["second", "first"];
  assert.doesNotThrow(() => assertAnimationInspectionReady(ready));
  for (const invalid of [undefined, ["first", "first"], ["first", "other"]]) {
    ready.live.candidateSignatures = invalid;
    assert.throws(() => assertAnimationInspectionReady(ready), /signature/);
  }
});

test("animation inspection reuses the supplied CDP binding without reacquiring or enabling it", async () => {
  const commands = [];
  const cdp = {
    async send(method, params) {
      commands.push([method, params]);
      return { result: { value: {} } };
    }
  };
  const tab = { capabilities: { get: () => assert.fail("CDP was already prepared") } };
  const target = await prepareAnimationInspectionTarget(tab, {
    cdp,
    height: 600,
    rootSelector: "#test",
    width: 720
  });
  assert.equal(target.cdp, cdp);
  assert.equal(target.tab, tab);
  assert.deepEqual(commands.filter(([method]) => method !== "Runtime.evaluate"), [
    ["Emulation.setDeviceMetricsOverride", { deviceScaleFactor: 1, height: 600, mobile: false, width: 720 }]
  ]);
});

test("tab-only callers still enable the capability once and preserve viewport options", async () => {
  const calls = [];
  const cdp = {
    async send(method, params) {
      if (method === "Runtime.evaluate") return { result: { value: {} } };
      calls.push([method, params]);
    }
  };
  const tab = { capabilities: { get: (name) => { calls.push(name); return cdp; } } };
  const options = { deviceScaleFactor: 3, height: 844, mobile: true, width: 390 };
  await prepareChromeCdp(tab, options);
  assert.deepEqual(calls, [
    "cdp", ["Page.enable", {}], ["Runtime.enable", {}], ["Emulation.setDeviceMetricsOverride", options]
  ]);
});

test("failure to clean up discovery prevents the live trigger", async () => {
  let reset = false;
  const cdp = { send: async () => { throw new Error("cleanup failed"); } };
  await assert.rejects(measureLiveAnimationInspection({ cdp }, {
    candidateSignatures: ["first"],
    reset() { reset = true; },
    trigger() { assert.fail("unexpected trigger"); }
  }), /cleanup failed/);
  assert.equal(reset, false);
});

function simulatedCdp(globals) {
  const context = createContext({
    clearTimeout, performance, setTimeout,
    requestAnimationFrame: (callback) => setTimeout(callback, 1),
    cancelAnimationFrame: clearTimeout,
    ...globals
  });
  return {
    async send(method, { expression }) {
      assert.equal(method, "Runtime.evaluate");
      return { result: { value: await runInContext(expression, context) } };
    }
  };
}

test("cleanup releases remaining animations and inspection state before reporting a failed cancellation", async () => {
  let cancelled = false;
  const window = {
    __POWERCOACH_ANIMATION_INSPECTION__: {
      animations: [
        { animation: { cancel() { throw new Error("cancel failed"); } } },
        { animation: { cancel() { cancelled = true; } } }
      ]
    },
    __POWERCOACH_ANIMATION_INSPECTION_TRIGGERED__: true
  };
  await assert.rejects(cleanupAnimationInspection({ cdp: simulatedCdp({ window }) }), /cancel failed/);
  assert.equal(cancelled, true);
  assert.deepEqual(window, {});
});

test("discovery and live measurement share signatures for repeated and sequential animations", async () => {
  let visible = [];
  let tick = 0;
  const root = {
    children: [],
    contains: (target) => visible.some((animation) => animation.effect.target === target),
    getAnimations: () => visible.slice(0, ++tick)
  };
  const byPath = { parentElement: root, tagName: "SPAN" };
  root.children.push(byPath);
  const cdp = simulatedCdp({
    document: { querySelector: () => root },
    performance: { now: () => tick },
    setTimeout,
    window: {}
  });
  function animation(target, activeDuration = 200) {
    return {
      cancel() {},
      effect: {
        getComputedTiming: () => ({ activeDuration }),
        getKeyframes: () => [{ offset: 1, opacity: 1, transform: "none" }],
        target
      },
      finished: Promise.resolve(),
      pause() {}
    };
  }
  function trigger() {
    tick = 0;
    visible = [
      animation(byPath, Infinity),
      animation(byPath),
      animation(byPath),
      animation({ id: "host" }),
      animation({ getAttribute: () => "reveal", tagName: "DIV" })
    ];
  }
  const prepared = { cdp, rootSelector: "#test" };
  const options = { pollMs: 1, timeoutMs: 10, trigger };
  const discovery = await discoverAnimationInspection(prepared, options);
  const signatures = Array.from(discovery.candidates, (candidate) => candidate.signature);
  assert.equal(discovery.infinite.length, 1);
  assert.equal(new Set(signatures).size, 4);
  assert.equal(
    signatures[0],
    '{"targetKey":"path::scope > span:nth-child(1)","targetId":null,"dataMotion":null,"properties":["opacity","transform"]}#0'
  );
  assert.match(signatures[1], /#1$/);
  assert.match(signatures[2], /id:host/);
  assert.match(signatures[3], /data-motion:reveal:div/);
  const live = await measureLiveAnimationInspection(prepared, {
    ...options,
    candidateSignatures: signatures,
    reset() { visible = []; }
  });
  assert.equal(live.status, "finished");
  assert.equal(live.animationCount, signatures.length);
  assert.deepEqual(Array.from(live.candidateSignatures), signatures);
});

function collectionTarget(getAnimations) {
  const window = {};
  const root = { getAnimations };
  const cdp = simulatedCdp({ document: { querySelector: () => root }, window });
  return { prepared: { cdp, rootSelector: "#target" }, window };
}

function opacityTransition(duration = 180) {
  return {
    playState: "running",
    startTime: 10,
    currentTime: 40,
    playbackRate: 1,
    effect: {
      getComputedTiming: () => ({ activeDuration: duration }),
      getKeyframes: () => [{ opacity: 0 }, { opacity: 1 }]
    },
    finished: Promise.resolve(),
    pause() {},
    cancel() {}
  };
}

const fade = '{"targetKey":"path::scope","targetId":null,"dataMotion":null,"properties":["opacity"]}#0';
const liveOptions = { candidateSignatures: [fade], pollMs: 1, timeoutMs: 40 };

test("waits for a reset to settle before discovery and replay without waiting for a spinner", async () => {
  const spinner = opacityTransition(Infinity);
  let visible = [spinner];
  const { prepared } = collectionTarget(() => visible);
  function reset() {
    const exit = opacityTransition();
    visible = [spinner, exit];
    setTimeout(() => { exit.playState = "finished"; }, 5);
  }
  function trigger() {
    assert.equal(visible[1].playState, "finished");
    visible.push(opacityTransition(250));
  }
  reset();
  const options = { trigger, pollMs: 1, timeoutMs: 100 };
  const { candidates, infinite } = await discoverAnimationInspection(prepared, options);
  assert.deepEqual(Array.from(candidates, (item) => item.signature), [fade]);
  assert.equal(infinite.length, 1);
  const live = await measureLiveAnimationInspection(prepared, {
    ...options, reset, candidateSignatures: [fade]
  });
  assert.equal(live.status, "finished");
  assert.deepEqual(Array.from(live.durations), [250]);
});

test("the pre-frame waits for a reset that starts on the next render", async (t) => {
  const outDir = await mkdtemp(path.join(tmpdir(), "animation-pre-"));
  t.after(() => rm(outDir, { force: true, recursive: true }));
  const exit = opacityTransition();
  let frame = 0;
  const root = {
    getAnimations: () => frame ? [exit] : [],
    getBoundingClientRect: () => ({ height: 20, width: 20, x: 0, y: 0 })
  };
  const runtime = simulatedCdp({
    document: { querySelector: () => root },
    requestAnimationFrame(callback) {
      return setTimeout(() => {
        if (++frame === 2) exit.playState = "finished";
        callback();
      }, 1);
    }
  });
  let captured = false;
  const cdp = {
    async send(method, params) {
      if (method !== "Page.captureScreenshot") return runtime.send(method, params);
      assert.equal(exit.playState, "finished");
      captured = true;
      return { data: "" };
    }
  };
  await captureAnimationPreFrame({ cdp, rootSelector: "#field" }, { outDir });
  assert.ok(captured);
});

test("a stuck finite reset blocks the trigger within the timeout", async () => {
  const exit = opacityTransition();
  exit.finished = new Promise(() => {});
  const { prepared, window } = collectionTarget(() => [exit]);
  await assert.rejects(measureLiveAnimationInspection(prepared, {
    ...liveOptions, trigger() { assert.fail("triggered before reset settled"); }
  }), /reset.*timed out/i);
  assert.deepEqual(window, {});
});

test("a missing render frame times out and releases the pending callback", async () => {
  const root = { getAnimations: () => [] };
  let cancelled;
  const cdp = simulatedCdp({
    document: { querySelector: () => root },
    requestAnimationFrame: () => 42,
    cancelAnimationFrame(id) { cancelled = id; }
  });
  await assert.rejects(discoverAnimationInspection({ cdp, rootSelector: "#field" }, {
    timeoutMs: 20,
    trigger() { assert.fail("triggered without a render"); }
  }), /reset.*timed out/i);
  assert.equal(cancelled, 42);
});

test("a continuing reset cannot supply discovery or live evidence even during rapid interaction", async () => {
  const exit = opacityTransition();
  const { prepared, window } = collectionTarget(() => [exit]);
  const options = {
    ...liveOptions, allowInterruption: true,
    trigger() { exit.currentTime += 15; }
  };
  await assert.rejects(discoverAnimationInspection(prepared, options), /No browser/);
  const live = await measureLiveAnimationInspection(prepared, {
    ...options, trigger() { exit.playState = "finished"; }
  });
  assert.equal(live.status, "missing");
  assert.deepEqual(window, {});
});

test("a pending reset acquiring its start time is not a replay", async () => {
  const exit = opacityTransition();
  exit.startTime = null;
  const { prepared } = collectionTarget(() => [exit]);
  const live = await measureLiveAnimationInspection(prepared, {
    ...liveOptions, allowInterruption: true,
    trigger() { exit.startTime = 18; }
  });
  assert.equal(live.status, "missing");
});

test("a new transition with the same properties wins over an in-flight reset", async () => {
  const visible = [opacityTransition()];
  const { prepared } = collectionTarget(() => visible);
  const live = await measureLiveAnimationInspection(prepared, {
    ...liveOptions, allowInterruption: true,
    trigger() { visible.push(opacityTransition(300)); }
  });
  assert.equal(live.status, "finished");
  assert.deepEqual(Array.from(live.durations), [300]);
});

test("intentional reversals and restarts can reuse a running browser animation", async () => {
  for (const change of [
    { playbackRate: -1 },
    { currentTime: 0, startTime: 50 }
  ]) {
    const motion = opacityTransition();
    const { prepared } = collectionTarget(() => [motion]);
    const options = {
      ...liveOptions, allowInterruption: true,
      trigger() { Object.assign(motion, change); }
    };
    const { candidates } = await discoverAnimationInspection(prepared, options);
    assert.equal(candidates[0].signature, fade);
    Object.assign(motion, opacityTransition());
    const live = await measureLiveAnimationInspection(prepared, options);
    assert.equal(live.status, "finished");
  }
});

test("a replaced root invalidates discovery and live measurement, including during completion", async () => {
  for (const collect of [discoverAnimationInspection, measureLiveAnimationInspection]) {
    const window = {};
    let visible = [];
    let root = { getAnimations: () => visible };
    const cdp = simulatedCdp({ document: { querySelector: () => root }, window });
    const motion = opacityTransition();
    const ended = Promise.withResolvers();
    motion.finished = ended.promise;
    await assert.rejects(collect({ cdp, rootSelector: "#field" }, {
      ...liveOptions,
      trigger() {
        visible = [motion];
        setTimeout(() => {
          root = { getAnimations: () => [] };
          ended.resolve();
        }, 8);
      }
    }), /root was replaced/i);
    assert.deepEqual(window, {});
  }
});

test("live measurement rejects a replaced child even if its old effect completes", async () => {
  const window = {};
  const motion = opacityTransition();
  let active = false;
  const root = {
    getAnimations: () => active ? [motion] : [],
    contains: (element) => root.children.includes(element)
  };
  const target = { parentElement: root, tagName: "SPAN" };
  root.children = [target];
  motion.effect.target = target;
  const cdp = simulatedCdp({ document: { querySelector: () => root }, window });
  await assert.rejects(measureLiveAnimationInspection({ cdp, rootSelector: "#field" }, {
    ...liveOptions,
    candidateSignatures: [fade.replace("path::scope", "path::scope > span:nth-child(1)")],
    trigger() {
      active = true;
      motion.finished = new Promise((resolve) => setTimeout(() => {
        root.children = [{ ...target }];
        resolve();
      }, 8));
    }
  }), /target/i);
  assert.deepEqual(window, {});
});

test("a completed exit may unmount while another selected transition is still running", async () => {
  const exit = opacityTransition();
  const enter = opacityTransition();
  const child = { id: "indicator" };
  exit.effect.target = child;
  let mounted = true;
  let visible = [];
  const root = {
    contains: (element) => element === child && mounted,
    getAnimations: () => visible
  };
  const cdp = simulatedCdp({ document: { querySelector: () => root }, window: {} });
  const live = await measureLiveAnimationInspection({ cdp, rootSelector: "#tabs" }, {
    ...liveOptions,
    candidateSignatures: [
      fade.replace('"path::scope","targetId":null', '"id:indicator","targetId":"indicator"'),
      fade
    ],
    trigger() {
      visible = [exit, enter];
      enter.finished = new Promise((resolve) => setTimeout(() => {
        mounted = false;
        visible = [enter];
        resolve();
      }, 10));
    }
  });
  assert.equal(live.status, "finished");
  assert.equal(live.fulfilledCount, 2);
});

test("a cancelled or stalled live transition still reports the correct outcome", async () => {
  for (const status of ["cancelled", "timeout"]) {
    const motion = opacityTransition();
    const ended = Promise.withResolvers();
    motion.finished = ended.promise;
    let active = false;
    const { prepared, window } = collectionTarget(() => {
      if (!active) return [];
      if (status === "cancelled") queueMicrotask(() => ended.reject(new Error("cancelled")));
      return [motion];
    });
    const live = await measureLiveAnimationInspection(prepared, {
      ...liveOptions, trigger() { active = true; }
    });
    assert.equal(live.status, status);
    if (status === "cancelled") assert.equal(live.rejectedCount, 1);
    assert.deepEqual(window, {});
  }
});

test("a failed trigger stops discovery and live polling before caller cleanup", async () => {
  for (const collect of [discoverAnimationInspection, measureLiveAnimationInspection]) {
    const sampled = Promise.withResolvers();
    let polls = 0;
    let paused = false;
    const animation = {
      effect: { getComputedTiming: () => ({ activeDuration: 100 }) },
      pause() { paused = true; }
    };
    const { prepared, window } = collectionTarget(() => {
      polls++;
      sampled.resolve();
      return [animation];
    });
    try {
      await assert.rejects(collect(prepared, {
        candidateSignatures: ["unmatched"],
        pollMs: 1,
        timeoutMs: 30,
        async trigger() {
          await sampled.promise;
          throw new Error("trigger failed");
        }
      }), /trigger failed/);
    } finally {
      await cleanupAnimationInspection(prepared);
    }
    const stoppedAt = polls;
    await new Promise((resolve) => setTimeout(resolve, 45));
    assert.deepEqual(window, {});
    assert.equal(polls, stoppedAt);
    assert.equal(paused, false);
  }
});

test("a finished effect from before the trigger cannot stand in for a replay", async () => {
  const animation = {
    cancel() {},
    effect: { getComputedTiming: () => ({ activeDuration: 100 }) },
    finished: Promise.resolve(),
    pause() {},
    playState: "finished"
  };
  const { prepared, window } = collectionTarget(() => [animation]);
  const options = { pollMs: 1, timeoutMs: 20, trigger() { animation.finished = Promise.resolve(); } };
  const { candidates } = await discoverAnimationInspection(prepared, options);
  const live = { ...options, candidateSignatures: [candidates[0].signature] };
  const idle = await measureLiveAnimationInspection(prepared, { ...live, trigger() {} });
  assert.equal(idle.status, "missing");
  assert.equal((await measureLiveAnimationInspection(prepared, live)).status, "finished");
  await assert.rejects(discoverAnimationInspection(prepared, { ...options, trigger() {} }), /No browser/);
  assert.deepEqual(window, {});
});

test("live measurement requires the browser's completion promise for every match", async () => {
  const animation = { cancel() {}, effect: { getComputedTiming: () => ({ activeDuration: 100 }) }, pause() {} };
  let visible = [];
  const { prepared, window } = collectionTarget(() => visible);
  const options = { pollMs: 1, timeoutMs: 10, trigger() { visible = [animation]; } };
  const { candidates } = await discoverAnimationInspection(prepared, options);
  await assert.rejects(measureLiveAnimationInspection(prepared, {
    ...options,
    reset() { visible = []; },
    candidateSignatures: [candidates[0].signature]
  }), /finished/);
  assert.deepEqual(window, {});
});

test("normal motion requires positive finite duration and distinguishes zero from infinite", async () => {
  for (const [durations, reason] of [
    [[], /No browser-exposed/],
    [[0], /zero.duration/i],
    [[Infinity], /infinite/i],
    [[undefined], /unavailable/i]
  ]) {
    const animations = durations.map((activeDuration) => ({
      effect: { getComputedTiming: () => ({ activeDuration }) }
    }));
    const { prepared } = collectionTarget(() => animations);
    try {
      await assert.rejects(discoverAnimationInspection(prepared, {
        pollMs: 1,
        timeoutMs: 10,
        trigger() {}
      }), reason);
    } finally {
      await cleanupAnimationInspection(prepared);
    }
  }
});

test("an explicit no-motion check captures the change and reports any motion without pausing it", async (t) => {
  const outDir = await mkdtemp(path.join(tmpdir(), "no-motion-"));
  t.after(() => rm(outDir, { force: true, recursive: true }));
  const window = {};
  let visible = [];
  let value = "before";
  const root = {
    getAnimations: () => visible,
    getBoundingClientRect: () => ({ height: 20, width: 20, x: 0, y: 0 })
  };
  let tick = 0;
  let activeRoot = root;
  const runtime = simulatedCdp({
    document: { querySelector: () => activeRoot },
    performance: { now: () => tick++ },
    window
  });
  const frames = [];
  const cdp = {
    async send(method, params) {
      if (method === "Page.captureScreenshot") {
        frames.push(value);
        return { data: Buffer.from(value).toString("base64") };
      }
      return runtime.send(method, params);
    }
  };
  const prepared = { cdp, rootSelector: "#target" };
  const options = {
    outDir,
    pollMs: 1,
    readState: () => value,
    timeoutMs: 10,
    trigger() { value = "after"; }
  };
  const result = await captureNoMotionEvidence(prepared, options);
  assert.deepEqual(frames, ["before", "after"]);
  assert.equal(result.pre.state, "before");
  assert.equal(result.post.state, "after");
  assert.equal(path.basename(result.pre.file), "00-pre.png");
  assert.equal(path.basename(result.post.file), "01-post.png");
  assert.equal(result.discovery.total, 0);
  assert.deepEqual(window, {});

  value = "before";
  visible = [0, Infinity, 80].map((activeDuration) => ({
    effect: { getComputedTiming: () => ({ activeDuration }) },
    pause() { assert.fail("inspection changed the rendered outcome"); }
  }));
  const { discovery } = await captureNoMotionEvidence(prepared, options);
  assert.equal(discovery.zeroDuration.length, 1);
  assert.equal(discovery.infinite.length, 1);
  assert.equal(discovery.candidates.length, 1);
  assert.deepEqual(window, {});
  await assert.rejects(captureNoMotionEvidence(prepared, {
    ...options, readState: () => ""
  }), /state/i);
  await assert.rejects(captureNoMotionEvidence(prepared, {
    ...options, trigger() { tick += options.timeoutMs; }
  }), /observation window/i);
  await assert.rejects(captureNoMotionEvidence(prepared, {
    ...options, trigger() { activeRoot = { ...root }; }
  }), /root was replaced/i);
  assert.deepEqual(window, {});
});

test("timeline samples must show the selected target at the requested time", async (t) => {
  const outDir = await mkdtemp(path.join(tmpdir(), "animation-timeline-"));
  t.after(() => rm(outDir, { force: true, recursive: true }));
  const root = {
    contains: (element) => element === target,
    getBoundingClientRect: () => ({ height: 40, width: 120, x: 0, y: 0 })
  };
  const target = { getBoundingClientRect: root.getBoundingClientRect, parentElement: root };
  let activeRoot = root;
  let time = 0;
  let seekable = true;
  let duration = 200;
  const animation = {
    get currentTime() { return time; },
    set currentTime(value) { if (seekable) time = value; },
    effect: {
      getComputedTiming: () => ({ activeDuration: duration, delay: 10 }),
      target
    },
    pause() {}
  };
  const state = { animations: [{ animation, index: 0, signature: "fade" }], root };
  const runtime = simulatedCdp({
    document: { querySelector: () => activeRoot },
    getComputedStyle: () => ({ overflow: "visible", overflowX: "visible", overflowY: "visible" }),
    requestAnimationFrame: (fn) => fn(),
    window: { __POWERCOACH_ANIMATION_INSPECTION__: state }
  });
  const captured = [];
  const cdp = {
    async send(method, params) {
      if (method === "Page.captureScreenshot") {
        captured.push(time);
        return { data: Buffer.from("sample").toString("base64") };
      }
      return runtime.send(method, params);
    }
  };
  const capture = () => captureAnimationInspectionTimeline(
    { cdp, rootSelector: "#target" },
    { candidateSignatures: ["fade"], outDir }
  );
  await capture();
  assert.deepEqual(captured, [10, 60, 110, 160, 210]);

  seekable = false;
  await assert.rejects(capture(), /seek/i);
  seekable = true;
  duration = Infinity;
  await assert.rejects(capture(), /duration/i);
  duration = 200;
  animation.effect.target = null;
  await assert.rejects(capture(), /target/i);
  animation.effect.target = { ...target };
  await assert.rejects(capture(), /target/i);
  animation.effect.target = target;
  activeRoot = { ...root };
  await assert.rejects(capture(), /root/i);
  assert.equal(captured.length, 5);
});

test("evaluateByValue surfaces CDP runtime exceptions", async () => {
  const cdp = {
    async send() {
      return { exceptionDetails: { text: "page failure" } };
    }
  };

  await assert.rejects(
    evaluateByValue(cdp, "broken()"),
    /page failure/
  );
});

test("the inspection report names Brave only when identified by the target", async () => {
  for (const detected of [true, false, undefined]) {
    const cdp = {
      async send(method, { expression }) {
        if (method !== "Runtime.evaluate") return {};
        const value = expression.includes("isBrave") ? detected : { href: "http://localhost:6006" };
        return { result: { value } };
      }
    };
    const prepared = await prepareChromeCdp({ capabilities: { get: () => cdp } });
    const report = createAnimationInspectionReportData({ ...finishedInspection(), prepared });
    assert.equal(report.browser, detected ? "Brave" : "External browser via CDP");
  }
});

test("report creation blocks incomplete live inspection", () => {
  assert.throws(
    () => createAnimationInspectionReportData({
      ...finishedInspection(),
      live: { animationCount: 0, status: "missing" },
      prepared: { viewport: { href: "http://localhost:6006" } },
      target: "[data-motion]",
      trigger: "click"
    }),
    /did not finish: missing/
  );
});

test("a report needs the pre-interaction screenshot as well as the timeline", () => {
  const prepared = { viewport: { href: "http://localhost:6006" } };
  assert.throws(
    () => createAnimationInspectionReportData({ ...finishedInspection(), pre: {}, prepared }),
    /pre-interaction screenshot/
  );
});

test("the Markdown report keeps timing and computed visual evidence", () => {
  const markdown = buildAnimationInspectionMarkdown({
    browser: "Brave",
    candidates: [
      {
        activeDuration: 200,
        delay: 10,
        easing: "ease-out",
        endDelay: 0,
        index: 0,
        iterations: 1,
        properties: ["opacity"],
        target: { dataMotion: "reveal", tagName: "div" }
      }
    ],
    frames: [
      {
        animations: [
          {
            candidateIndex: 0,
            rect: { height: 20, left: 0, top: 0, width: 100 },
            style: {
              backgroundColor: "rgb(0, 0, 0)",
              clipPath: "none",
              color: "rgb(255, 255, 255)",
              height: "20px",
              opacity: "0.5",
              transform: "none",
              width: "100px"
            }
          }
        ],
        file: "/tmp/01-000pct.png",
        progress: 0
      }
    ],
    layoutDelta: { height: 0, width: 0, x: 0, y: 0 },
    limitations: [],
    live: { elapsedMs: 215, status: "finished" },
    observations: [],
    pre: { file: "/tmp/00-pre.png" },
    target: "[data-motion]",
    targetLayoutDeltas: {
      0: { height: 0, width: 0, x: 2, y: 0 }
    },
    trigger: "click",
    url: "http://localhost:6006",
    viewport: { innerHeight: 900, innerWidth: 1440 }
  });

  assert.match(markdown, /Browser: Brave/);
  assert.match(markdown, /Active duration/);
  assert.match(markdown, /ease-out/);
  assert.match(markdown, /Opacity/);
  assert.match(markdown, /0\.5/);
  assert.match(markdown, /rgb\(0, 0, 0\)/);
  assert.match(markdown, /100px/);
  assert.match(markdown, /candidate 0: x 2/);
});
