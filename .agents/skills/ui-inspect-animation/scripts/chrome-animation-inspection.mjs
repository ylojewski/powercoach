import { Buffer } from "node:buffer";
import fs from "node:fs/promises";
import path from "node:path";

export const DEFAULT_CHECKPOINTS = [0, 0.25, 0.5, 0.75, 1];

const STATE_NAME = "__POWERCOACH_ANIMATION_INSPECTION__";
const TRIGGER_STATE_NAME = "__POWERCOACH_ANIMATION_INSPECTION_TRIGGERED__";

function round(value, precision = 3) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

function escapeTable(value) {
  return String(value ?? "").replaceAll("|", "\\|").replaceAll("\n", " ");
}

function formatRect(rect) {
  if (!rect) return "unavailable";
  return `${round(rect.left)}, ${round(rect.top)}, ${round(rect.width)} x ${round(rect.height)}`;
}

function formatBorder(style) {
  if (!style) return "";
  const widths = [
    style.borderTopWidth,
    style.borderRightWidth,
    style.borderBottomWidth,
    style.borderLeftWidth
  ].join(" / ");
  const colors = [
    style.borderTopColor,
    style.borderRightColor,
    style.borderBottomColor,
    style.borderLeftColor
  ].join(" / ");
  return `${widths}; ${colors}`;
}

function formatOutline(style) {
  if (!style) return "";
  return `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}; offset ${style.outlineOffset}`;
}

export function maxRectDelta(frames, key = "rootRect") {
  const rects = frames.map((frame) => frame[key]).filter(Boolean);
  if (rects.length < 2) {
    return { height: 0, width: 0, x: 0, y: 0 };
  }

  const first = rects[0];
  return rects.reduce(
    (result, rect) => ({
      height: Math.max(result.height, Math.abs(rect.height - first.height)),
      width: Math.max(result.width, Math.abs(rect.width - first.width)),
      x: Math.max(result.x, Math.abs(rect.x - first.x)),
      y: Math.max(result.y, Math.abs(rect.y - first.y))
    }),
    { height: 0, width: 0, x: 0, y: 0 }
  );
}

export function animationTargetLayoutDeltas(frames) {
  const candidateIndexes = [
    ...new Set(
      frames.flatMap((frame) =>
        frame.animations.map((animation) => animation.candidateIndex)
      )
    )
  ];

  return Object.fromEntries(
    candidateIndexes.map((candidateIndex) => {
      const targetFrames = frames
        .map((frame) => ({
          rect: frame.animations.find(
            (animation) => animation.candidateIndex === candidateIndex
          )?.rect
        }))
        .filter((frame) => frame.rect);
      return [candidateIndex, maxRectDelta(targetFrames, "rect")];
    })
  );
}

export function assertAnimationInspectionReady({
  discovery,
  timeline,
  live
}) {
  if (!discovery?.candidates?.length) {
    throw new Error("No finite animation candidate was discovered");
  }
  if (!timeline?.candidateSignatures?.length) {
    throw new Error("No animation candidate was selected");
  }
  const indexes = new Map(discovery.candidates.map(({ signature, index }) => [signature, index]));
  const selected = new Set(timeline.candidateSignatures.map((signature) => indexes.get(signature)));
  if (selected.has(undefined) || selected.size !== timeline.candidateSignatures.length) {
    throw new Error("Unknown or duplicate animation signature");
  }
  const frames = timeline.frames ?? [];
  const positions = new Set(frames.map((frame) => frame.progress));
  if (!DEFAULT_CHECKPOINTS.every((progress) => positions.has(progress))) {
    throw new Error("Missing required timeline checkpoint");
  }
  for (const { file, animations } of frames) {
    if (!file) throw new Error("Missing timeline screenshot");
    const captured = new Set(animations?.map(({ candidateIndex }) => candidateIndex));
    if (animations?.length !== selected.size || ![...selected].every((index) => captured.has(index))) {
      throw new Error("Selected animation candidates are incomplete in the timeline");
    }
  }
  if (live?.status !== "finished") {
    throw new Error(
      `Live animation inspection did not finish: ${live?.status ?? "missing"}`
    );
  }
  if (live.animationCount !== timeline.candidateSignatures.length) {
    throw new Error("Live animation candidate count does not match the timeline");
  }
  if (!Array.isArray(live.candidateSignatures)
    || live.candidateSignatures.length !== selected.size
    || !timeline.candidateSignatures.every((signature) => live.candidateSignatures.includes(signature))) {
    throw new Error("Live animation signatures do not match the timeline");
  }
}

export async function evaluateByValue(cdp, expression) {
  const result = await cdp.send("Runtime.evaluate", {
    awaitPromise: true,
    expression,
    returnByValue: true
  });

  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text || "Runtime.evaluate failed");
  }

  return result.result?.value;
}

export async function prepareChromeCdp(
  tab,
  {
    cdp,
    width = 1440,
    height = 900,
    deviceScaleFactor = 1,
    mobile = false
  } = {}
) {
  if (!cdp) {
    cdp = await tab.capabilities.get("cdp");
    await cdp.send("Page.enable", {});
    await cdp.send("Runtime.enable", {});
  }
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    deviceScaleFactor,
    height,
    mobile,
    width
  });

  const viewport = await evaluateByValue(cdp, `(() => ({
    href: location.href,
    title: document.title,
    readyState: document.readyState,
    innerWidth,
    innerHeight,
    devicePixelRatio
  }))()`);

  const brave = await evaluateByValue(cdp, 'navigator.brave?.isBrave?.()');
  return { browser: brave === true ? "Brave" : undefined, cdp, viewport };
}

export async function prepareAnimationInspectionTarget(
  tab,
  {
    rootSelector,
    ...options
  } = {}
) {
  if (!tab) throw new Error("prepareAnimationInspectionTarget requires tab");
  if (!rootSelector) {
    throw new Error("prepareAnimationInspectionTarget requires rootSelector");
  }

  const prepared = await prepareChromeCdp(tab, options);
  const root = await evaluateByValue(prepared.cdp, `(() => {
    const element = document.querySelector(${JSON.stringify(rootSelector)});
    if (!element) throw new Error("Animation inspection root not found");
    const rect = element.getBoundingClientRect();
    return {
      rect: {
        x: rect.x,
        y: rect.y,
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height
      },
      tagName: element.tagName.toLowerCase(),
      id: element.id,
      className: typeof element.className === "string" ? element.className : "",
      dataMotion: element.getAttribute("data-motion")
    };
  })()`);

  return {
    ...prepared,
    root,
    rootSelector,
    tab
  };
}

async function captureScreenshot(cdp, { file }) {
  const result = await cdp.send("Page.captureScreenshot", {
    captureBeyondViewport: false,
    format: "png",
    fromSurface: true
  });
  await fs.writeFile(file, Buffer.from(result.data, "base64"));
  return file;
}

export async function captureAnimationPreFrame(prepared, { outDir, ...options }) {
  if (!outDir) throw new Error("captureAnimationPreFrame requires outDir");
  await waitForReset(prepared, options);
  return captureInteractionFrame(prepared, outDir, "00-pre.png");
}

async function captureInteractionFrame(prepared, outDir, name) {
  await fs.mkdir(outDir, { recursive: true });
  const file = path.join(outDir, name);
  await captureScreenshot(prepared.cdp, {
    file
  });
  const rootRect = await evaluateByValue(prepared.cdp, `(() => {
    const element = document.querySelector(${JSON.stringify(prepared.rootSelector)});
    if (!element) throw new Error("Animation inspection root not found");
    const rect = element.getBoundingClientRect();
    return {
      x: rect.x,
      y: rect.y,
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height
    };
  })()`);
  return { file, rootRect };
}

// Both CDP evaluations need the same target identity and occurrence ordering.
// Keep these functions self-contained so they can run in the target document.
function animationIdentity(target, root) {
  const targetId = target?.id || null;
  const dataMotion = target?.getAttribute?.("data-motion") ?? null;

  function targetPath() {
    if (!target || target === root) return ":scope";
    const parts = [];
    let current = target;
    while (current && current !== root) {
      const parent = current.parentElement;
      if (!parent) break;
      const index = Array.from(parent.children).indexOf(current) + 1;
      parts.unshift(`${current.tagName.toLowerCase()}:nth-child(${index})`);
      current = parent;
    }
    return current === root ? `:scope > ${parts.join(" > ")}` : null;
  }

  return {
    dataMotion,
    targetId,
    targetKey: targetId
      ? `id:${targetId}`
      : dataMotion
        ? `data-motion:${dataMotion}:${target?.tagName?.toLowerCase?.() ?? "unknown"}`
        : `path:${targetPath()}`
  };
}

function animationSignature(animation, identity, counts) {
  const properties = animation.effect?.getKeyframes?.()
    ?.flatMap((frame) => Object.keys(frame))
    .filter((key, index, values) =>
      !["offset", "easing", "composite", "computedOffset"].includes(key)
      && values.indexOf(key) === index
    )?.sort() ?? [];
  // Preserve the serialized field order used by saved inspection results.
  const base = JSON.stringify({ ...identity, properties }, [
    "targetKey", "targetId", "dataMotion", "properties"
  ]);
  const occurrence = counts.get(base) ?? 0;
  counts.set(base, occurrence + 1);
  return { properties, signature: `${base}#${occurrence}` };
}

async function waitForReset(
  { cdp, rootSelector },
  { allowInterruption = false, timeoutMs = 2000, pollMs = 16 }
) {
  if (!(Number.isFinite(timeoutMs) && timeoutMs > 0 && Number.isFinite(pollMs) && pollMs > 0)) {
    throw new Error("Animation inspection requires a positive polling interval and timeout");
  }
  if (allowInterruption === true) return;
  await evaluateByValue(cdp, `(async () => {
    const findRoot = () => document.querySelector(${JSON.stringify(rootSelector)});
    const root = findRoot();
    if (!root) throw new Error("Animation inspection root not found");
    function inFlight(animation) {
      if (animation.playState !== "running" || animation.playbackRate === 0) return false;
      const duration = animation.effect?.getComputedTiming?.().activeDuration;
      return Number.isFinite(duration) && duration > 0;
    }
    let frame;
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Animation reset timed out before the trigger")), ${timeoutMs});
    });
    try {
      // A reset can schedule its first transition for the next render.
      do {
        const rendered = new Promise(resolve => { frame = requestAnimationFrame(resolve); });
        await Promise.race([rendered, timeout]);
        if (findRoot() !== root) throw new Error("Animation inspection root was replaced");
      } while (root.getAnimations({ subtree: true }).some(inFlight));
    } finally {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    }
  })()`);
}

// Arm sampling in the page before the interaction. The page owns its promise
// until it settles, including when the trigger or a later CDP call fails.
async function collectDuringTrigger(prepared, trigger, collect) {
  const { cdp, rootSelector } = prepared;
  const key = JSON.stringify(TRIGGER_STATE_NAME);
  const triggerAt = Date.now();
  await evaluateByValue(cdp, `(() => {
    ${animationIdentity}
    ${animationSignature}
    const findRoot = () => document.querySelector(${JSON.stringify(rootSelector)});
    const root = findRoot();
    if (!root) throw new Error("Animation inspection root not found");
    if (window[${key}]) throw new Error("Animation collection already running");
    const initial = new Map();
    for (const animation of root.getAnimations({ subtree: true })) {
      const { playState, playbackRate, startTime, currentTime } = animation;
      const finished = playState === "finished" ? animation.finished : undefined;
      initial.set(animation, { playState, playbackRate, startTime, currentTime, finished });
    }
    function verifyRoot() {
      if (findRoot() !== root) throw new Error("Animation inspection root was replaced");
    }
    function sampledAnimations(observeAll = false) {
      verifyRoot();
      return root.getAnimations({ subtree: true }).filter((animation) => {
        const before = initial.get(animation);
        if (!before) return true;
        const { playState, playbackRate, startTime, currentTime } = animation;
        if (playState === "idle") return false;
        if (before.playState === "finished") {
          return playState !== "finished" || animation.finished !== before.finished;
        }
        // Keep diagnostics, but never count normal progression as a new trigger.
        const duration = animation.effect?.getComputedTiming?.().activeDuration;
        if (observeAll || !Number.isFinite(duration) || duration <= 0) return true;
        if (before.playState === "paused" && playState === "running") return true;
        if (playbackRate * before.playbackRate < 0) return true;
        if (Number.isFinite(startTime) && Number.isFinite(before.startTime)
            && playbackRate === before.playbackRate && startTime !== before.startTime) return true;
        return Number.isFinite(currentTime) && Number.isFinite(before.currentTime)
          && (currentTime - before.currentTime) * before.playbackRate < 0;
      });
    }
    const run = { cancelled: false, verifyRoot };
    const stopped = new Promise((resolve) => {
      run.stop = () => { run.cancelled = true; resolve("stopped"); };
    });
    run.pending = (async () => { ${collect} })().then(
      value => ({ value }), error => ({ error: String(error) })
    );
    window[${key}] = run;
  })()`);
  try {
    await trigger();
    const result = await evaluateByValue(cdp, `(async () => {
      const run = window[${key}];
      run.triggered = true;
      const result = await run.pending;
      run.verifyRoot();
      return result;
    })()`);
    if (result.error) throw new Error(result.error);
    return { ...result.value, triggerAt };
  } finally {
    await evaluateByValue(cdp, `(async () => {
      const run = window[${key}];
      if (!run) return;
      run.stop();
      await run.pending;
      delete window[${key}];
    })()`);
  }
}

async function scanAnimations(prepared, { trigger, timeoutMs = 2000, pollMs = 16 }, pause) {
  if (typeof trigger !== "function") throw new Error("Animation inspection requires trigger");
  return collectDuringTrigger(prepared, trigger, `
    const animations = [];
    const seenAnimations = new Set();
    let sampledAfterTrigger = false;
    const deadline = performance.now() + ${Number(timeoutMs)};
    while (performance.now() < deadline) {
      if (run.cancelled) return;
      if (run.triggered) sampledAfterTrigger = true;
      for (const animation of sampledAnimations(${!pause})) {
        if (seenAnimations.has(animation)) continue;
        seenAnimations.add(animation);
        animations.push({
          animation,
          identity: animationIdentity(animation.effect?.target, root)
        });
      }
      await new Promise((resolve) => setTimeout(resolve, ${Number(pollMs)}));
    }

    if (run.cancelled) return;
    verifyRoot();
    if (!${pause} && !sampledAfterTrigger) {
      throw new Error("Observation window missed the trigger");
    }
    const finite = [];
    const infinite = [];
    const zeroDuration = [];
    const finiteSignatureCounts = new Map();
    const otherSignatureCounts = new Map();

    for (const item of animations) {
      const { animation, identity } = item;
      const timing = animation.effect?.getComputedTiming?.() ?? {};
      const target = animation.effect?.target ?? null;
      const activeDuration = timing.activeDuration == null ? NaN : Number(timing.activeDuration);
      if (Number.isNaN(activeDuration) || activeDuration < 0) {
        throw new Error("Animation duration unavailable");
      }
      const isFiniteAnimation = Number.isFinite(activeDuration) && activeDuration > 0;
      const { signature, properties } = animationSignature(
        animation,
        identity,
        isFiniteAnimation ? finiteSignatureCounts : otherSignatureCounts
      );
      const descriptor = {
        index: -1,
        signature,
        playState: animation.playState,
        startTime: animation.startTime,
        currentTime: animation.currentTime,
        activeDuration: Number.isFinite(activeDuration) ? activeDuration : null,
        delay: Number(timing.delay) || 0,
        endDelay: Number(timing.endDelay) || 0,
        iterations: timing.iterations,
        direction: timing.direction,
        easing: timing.easing,
        fill: timing.fill,
        target: target ? {
          tagName: target.tagName?.toLowerCase?.() ?? null,
          id: identity.targetId || "",
          className: typeof target.className === "string" ? target.className : "",
          dataMotion: identity.dataMotion
        } : null,
        properties
      };

      if (isFiniteAnimation) {
        descriptor.index = finite.length;
        finite.push({ animation, descriptor });
      } else if (activeDuration === 0) {
        zeroDuration.push(descriptor);
      } else {
        infinite.push(descriptor);
      }
    }

    if (${pause} && finite.length) {
      const state = { animations: [], root };
      window[${JSON.stringify(STATE_NAME)}] = state;
      for (const { animation, descriptor } of finite) {
        state.animations.push({ animation, index: descriptor.index, signature: descriptor.signature });
        animation.pause();
      }
    }
    return {
      candidates: finite.map((item) => item.descriptor),
      infinite,
      zeroDuration,
      total: animations.length
    };
  `);
}

export async function discoverAnimationInspection(prepared, options = {}) {
  await waitForReset(prepared, options);
  const discovery = await scanAnimations(prepared, options, true);
  if (!discovery.candidates.length) {
    if (discovery.zeroDuration.length) {
      throw new Error("Zero-duration animation found without a seekable candidate");
    }
    throw new Error(
      discovery.infinite.length > 0
        ? "Only infinite animations were exposed by the target"
        : "No browser-exposed animation was found under the target"
    );
  }
  return discovery;
}

// Only the caller knows whether the approved scenario expects no motion.
// Preserve unexpected animations and the rendered outcome for that decision.
export async function captureNoMotionEvidence(prepared, { outDir, readState, ...options }) {
  if (!outDir || typeof readState !== "function") {
    throw new Error("No-motion inspection requires outDir and readState");
  }
  async function snapshot(file) {
    const state = await readState();
    if (typeof state !== "string" || !state.trim()) throw new Error("Missing observable state");
    const frame = await captureInteractionFrame(prepared, outDir, file);
    return { ...frame, state };
  }
  await waitForReset(prepared, options);
  const pre = await snapshot("00-pre.png");
  const discovery = await scanAnimations(prepared, options, false);
  const post = await snapshot("01-post.png");
  return { discovery, post, pre };
}

export async function captureAnimationInspectionTimeline(
  prepared,
  {
    outDir,
    candidateSignatures,
    checkpoints = DEFAULT_CHECKPOINTS
  }
) {
  if (!outDir) {
    throw new Error("captureAnimationInspectionTimeline requires outDir");
  }
  if (!Array.isArray(candidateSignatures) || candidateSignatures.length === 0) {
    throw new Error(
      "captureAnimationInspectionTimeline requires selected candidateSignatures"
    );
  }
  await fs.mkdir(outDir, { recursive: true });
  const frames = [];

  for (let index = 0; index < checkpoints.length; index += 1) {
    const progress = checkpoints[index];
    const sample = await evaluateByValue(prepared.cdp, `(async () => {
      const state = window[${JSON.stringify(STATE_NAME)}];
      if (!state) throw new Error("Animation inspection state is unavailable");
      const requested = ${JSON.stringify(candidateSignatures)};
      const selected = requested
        .map((signature) =>
          state.animations.find((item) => item.signature === signature)
        )
        .filter(Boolean);
      if (selected.length !== requested.length) {
        throw new Error("A selected animation candidate is unavailable");
      }

      const samples = selected.map(({ animation, index }) => {
        const timing = animation.effect?.getComputedTiming?.() ?? {};
        const delay = Number(timing.delay) || 0;
        const activeDuration = Number(timing.activeDuration);
        if (!Number.isFinite(activeDuration) || activeDuration <= 0) {
          throw new Error("Selected animation lost its finite positive duration");
        }
        const target = animation.effect.target;
        const time = delay + activeDuration * ${Number(progress)};
        animation.pause();
        animation.currentTime = time;
        return { animation, candidateIndex: index, target, time };
      });

      await new Promise((resolve) => requestAnimationFrame(() =>
        requestAnimationFrame(resolve)
      ));

      function rectOf(element) {
        const rect = element.getBoundingClientRect();
        return {
          x: rect.x,
          y: rect.y,
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height
        };
      }

      function styleOf(element) {
        const style = getComputedStyle(element);
        return {
          opacity: style.opacity,
          transform: style.transform,
          clipPath: style.clipPath,
          overflow: style.overflow,
          overflowX: style.overflowX,
          overflowY: style.overflowY,
          visibility: style.visibility,
          display: style.display,
          position: style.position,
          zIndex: style.zIndex,
          filter: style.filter,
          backgroundColor: style.backgroundColor,
          color: style.color,
          borderTopColor: style.borderTopColor,
          borderRightColor: style.borderRightColor,
          borderBottomColor: style.borderBottomColor,
          borderLeftColor: style.borderLeftColor,
          borderTopStyle: style.borderTopStyle,
          borderRightStyle: style.borderRightStyle,
          borderBottomStyle: style.borderBottomStyle,
          borderLeftStyle: style.borderLeftStyle,
          borderTopWidth: style.borderTopWidth,
          borderRightWidth: style.borderRightWidth,
          borderBottomWidth: style.borderBottomWidth,
          borderLeftWidth: style.borderLeftWidth,
          outlineColor: style.outlineColor,
          outlineOffset: style.outlineOffset,
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          width: style.width,
          height: style.height
        };
      }

      function clippingAncestorsOf(element) {
        const ancestors = [];
        let current = element.parentElement;
        while (current && ancestors.length < 12) {
          const style = getComputedStyle(current);
          if (
            style.overflow !== "visible"
            || style.overflowX !== "visible"
            || style.overflowY !== "visible"
          ) {
            ancestors.push({
              tagName: current.tagName.toLowerCase(),
              id: current.id || "",
              overflow: style.overflow,
              overflowX: style.overflowX,
              overflowY: style.overflowY,
              rect: rectOf(current)
            });
          }
          current = current.parentElement;
        }
        return ancestors;
      }

      if (document.querySelector(${JSON.stringify(prepared.rootSelector)}) !== state.root) {
        throw new Error("Animation inspection root was replaced");
      }
      return {
        progress: ${Number(progress)},
        rootRect: rectOf(state.root),
        rootStyle: styleOf(state.root),
        animations: samples.map(({ animation, candidateIndex, target, time }) => {
          if (!target || animation.effect?.target !== target || !state.root.contains(target)) {
            throw new Error("Selected animation target is no longer under the inspection root");
          }
          // Allow a microsecond of rounding when reading browser time in milliseconds.
          const currentTime = animation.currentTime;
          if (!Number.isFinite(currentTime) || Math.abs(currentTime - time) > 0.001) {
            throw new Error("Selected animation did not seek to the requested time");
          }
          return {
            candidateIndex,
            currentTime,
            playState: animation.playState,
            rect: rectOf(target),
            style: styleOf(target),
            clippingAncestors: clippingAncestorsOf(target)
          };
        })
      };
    })()`);

    const percent = String(Math.round(progress * 100)).padStart(3, "0");
    const file = path.join(
      outDir,
      `${String(index + 1).padStart(2, "0")}-${percent}pct.png`
    );
    await captureScreenshot(prepared.cdp, {
      file
    });
    frames.push({ ...sample, file });
  }

  return {
    candidateSignatures,
    checkpoints,
    frames,
    layoutDelta: maxRectDelta(frames),
    targetLayoutDeltas: animationTargetLayoutDeltas(frames)
  };
}

export async function cleanupAnimationInspection(
  prepared,
  {
    cancel = true
  } = {}
) {
  return await evaluateByValue(prepared.cdp, `(() => {
    const state = window[${JSON.stringify(STATE_NAME)}];
    if (!state) {
      delete window[${JSON.stringify(TRIGGER_STATE_NAME)}];
      return { cleaned: false };
    }
    let failure;
    for (const { animation } of state.animations ?? []) {
      try {
        if (${Boolean(cancel)}) animation.cancel();
        else animation.play();
      } catch (error) {
        failure ??= error;
      }
    }
    delete window[${JSON.stringify(STATE_NAME)}];
    delete window[${JSON.stringify(TRIGGER_STATE_NAME)}];
    if (failure) throw failure;
    return { cleaned: true };
  })()`);
}

export async function measureLiveAnimationInspection(
  prepared,
  {
    reset,
    trigger,
    candidateSignatures,
    allowInterruption = false,
    timeoutMs = 10000,
    pollMs = 16
  }
) {
  if (typeof trigger !== "function") {
    throw new Error("measureLiveAnimationInspection requires trigger");
  }
  if (!Array.isArray(candidateSignatures) || candidateSignatures.length === 0) {
    throw new Error(
      "measureLiveAnimationInspection requires selected candidateSignatures"
    );
  }

  await cleanupAnimationInspection(prepared);
  if (typeof reset === "function") await reset();
  await waitForReset(prepared, { allowInterruption, timeoutMs, pollMs });
  return collectDuringTrigger(prepared, trigger, `
    const startedAt = performance.now();
    const deadline = startedAt + ${Number(timeoutMs)};
    const requested = ${JSON.stringify(candidateSignatures)};
    const seenAnimations = new Set();
    const signatureCounts = new Map();
    const matchedAnimations = new Map();
    const completions = [];

    while (performance.now() < deadline) {
      if (run.cancelled) return;
      for (const animation of sampledAnimations()) {
        if (seenAnimations.has(animation)) continue;
        const activeDuration = Number(
          animation.effect?.getComputedTiming?.().activeDuration
        );
        if (!Number.isFinite(activeDuration) || activeDuration <= 0) continue;
        seenAnimations.add(animation);

        const identity = animationIdentity(animation.effect?.target, root);
        const { signature } = animationSignature(animation, identity, signatureCounts);
        if (requested.includes(signature)) {
          const target = animation.effect?.target;
          const finished = animation.finished;
          if (typeof finished?.then !== "function") {
            throw new Error("Animation finished promise unavailable");
          }
          // An exit target may legitimately unmount after its own completion.
          completions.push(finished.then(() => {
            if (animation.effect?.target !== target || (target && !root.contains(target))) {
              return "replaced";
            }
            return "finished";
          }, () => "cancelled"));
          matchedAnimations.set(signature, animation);
        }
      }
      if (matchedAnimations.size === requested.length) break;
      await new Promise((resolve) => setTimeout(resolve, ${Number(pollMs)}));
    }

    const animations = requested
      .map((signature) => matchedAnimations.get(signature))
      .filter(Boolean);

    if (animations.length !== requested.length) {
      return {
        status: "missing",
        animationCount: animations.length,
        expectedAnimationCount: requested.length,
        elapsedMs: performance.now() - startedAt
      };
    }

    const durations = animations.map((animation) => {
      const timing = animation.effect?.getComputedTiming?.() ?? {};
      return Number(timing.activeDuration);
    });

    const finished = Promise.all(completions);
    let timer;
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve("timeout"), ${Number(timeoutMs)});
    });
    const completion = await Promise.race([finished, timeout, stopped]);
    clearTimeout(timer);
    if (run.cancelled) return;

    if (completion === "timeout") {
      return {
        status: "timeout",
        animationCount: animations.length,
        durations,
        elapsedMs: performance.now() - startedAt
      };
    }

    if (completion.includes("replaced")) throw new Error("Animation inspection target was replaced");
    const fulfilledCount = completion.filter((item) => item === "finished").length;
    const rejectedCount = completion.length - fulfilledCount;

    return {
      status: rejectedCount > 0 ? "cancelled" : "finished",
      animationCount: animations.length,
      candidateSignatures: [...matchedAnimations.keys()],
      fulfilledCount,
      rejectedCount,
      durations,
      elapsedMs: performance.now() - startedAt
    };
  `);
}

export function createAnimationInspectionReportData({
  prepared,
  pre,
  discovery,
  timeline,
  live,
  target,
  trigger,
  observations = [],
  limitations = []
}) {
  assertAnimationInspectionReady({ discovery, live, timeline });
  if (!pre?.file) throw new Error("Missing pre-interaction screenshot");

  const infiniteLimitations = discovery.infinite.map((animation) =>
    `Infinite animation on ${animation.target?.tagName ?? "unknown target"}`
  );

  return {
    browser: prepared.browser ?? "External browser via CDP",
    candidates: timeline.candidateSignatures
      .map((signature) =>
        discovery.candidates.find((candidate) => candidate.signature === signature)
      )
      .filter(Boolean),
    frames: timeline.frames,
    infiniteAnimations: discovery.infinite,
    layoutDelta: timeline.layoutDelta,
    limitations: [...infiniteLimitations, ...limitations],
    live,
    observations,
    pre,
    target,
    targetLayoutDeltas: timeline.targetLayoutDeltas,
    trigger,
    url: prepared.viewport.href,
    viewport: prepared.viewport
  };
}

export function buildAnimationInspectionMarkdown(report) {
  const frameRows = report.frames
    .flatMap((frame) =>
      frame.animations.map((animation, index) => {
        const image = index === 0
          ? `![${Math.round(frame.progress * 100)}%](./${path.basename(frame.file)})`
          : "";
        return `| ${Math.round(frame.progress * 100)}% | ${animation.candidateIndex} | ${formatRect(animation.rect)} | ${escapeTable(animation.style?.opacity)} | ${escapeTable(animation.style?.clipPath)} | ${escapeTable(animation.style?.overflow)} | ${animation.clippingAncestors?.length ?? 0} | ${escapeTable(animation.style?.transform)} | ${escapeTable(animation.style?.backgroundColor)} | ${escapeTable(animation.style?.color)} | ${escapeTable(formatBorder(animation.style))} | ${escapeTable(formatOutline(animation.style))} | ${escapeTable(animation.style?.width)} | ${escapeTable(animation.style?.height)} | ${image} |`;
      })
    )
    .join("\n");
  const candidateRows = report.candidates
    .map((candidate) =>
      `| ${candidate.index} | ${escapeTable(candidate.target?.tagName)} | ${escapeTable(candidate.target?.dataMotion)} | ${escapeTable(candidate.properties.join(", "))} | ${escapeTable(candidate.delay)} | ${escapeTable(candidate.activeDuration)} | ${escapeTable(candidate.endDelay)} | ${escapeTable(candidate.iterations)} | ${escapeTable(candidate.easing)} |`
    )
    .join("\n");
  const observations = report.observations.length
    ? report.observations.map((item) => `- ${item}`).join("\n")
    : "- None recorded.";
  const limitations = report.limitations.length
    ? report.limitations.map((item) => `- ${item}`).join("\n")
    : "- None.";
  const targetLayoutDeltas = Object.entries(report.targetLayoutDeltas ?? {})
    .map(([candidate, delta]) =>
      `candidate ${candidate}: x ${round(delta.x)}, y ${round(delta.y)}, width ${round(delta.width)}, height ${round(delta.height)}`
    )
    .join("; ") || "none";

  return `# Animation Inspection

- Browser: ${report.browser}
- URL: ${report.url}
- Target: ${report.target}
- Trigger: ${report.trigger}
- Viewport: ${report.viewport.innerWidth} x ${report.viewport.innerHeight}
- Live status: ${report.live.status}
- Live elapsed: ${round(report.live.elapsedMs)} ms
- Layout delta: x ${round(report.layoutDelta.x)}, y ${round(report.layoutDelta.y)}, width ${round(report.layoutDelta.width)}, height ${round(report.layoutDelta.height)}
- Target layout deltas: ${targetLayoutDeltas}

## Candidates

| Index | Host | data-motion | Properties | Delay | Active duration | End delay | Iterations | Easing |
|---:|---|---|---|---:|---:|---:|---:|---|
${candidateRows}

## Timeline

![Pre-interaction](./${path.basename(report.pre.file)})

| Progress | Candidate | Rectangle | Opacity | clip-path | Overflow | Clipping ancestors | Transform | Background | Color | Border | Outline | Width | Height | Frame |
|---:|---:|---|---|---|---|---:|---|---|---|---|---|---|---|---|
${frameRows}

## Observations

${observations}

## Limitations

${limitations}
`;
}

export async function writeAnimationInspectionReport({
  outDir,
  report
}) {
  if (!outDir) throw new Error("writeAnimationInspectionReport requires outDir");
  if (!report) throw new Error("writeAnimationInspectionReport requires report");
  await fs.mkdir(outDir, { recursive: true });
  const file = path.join(outDir, "report.md");
  await fs.writeFile(file, buildAnimationInspectionMarkdown(report), "utf8");
  return file;
}
