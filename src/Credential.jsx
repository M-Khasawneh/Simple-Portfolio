import { useEffect, useId, useRef, useSyncExternalStore } from 'react';

const motionPreference = '(prefers-reduced-motion: reduce)';
const restingAngle = { pitch: 6, yaw: -14 };
const keyDirections = {
  ArrowUp: [-6, 0],
  ArrowDown: [6, 0],
  ArrowLeft: [0, -6],
  ArrowRight: [0, 6],
};

function subscribeToMotionPreference(onChange) {
  const preference = window.matchMedia(motionPreference);
  preference.addEventListener('change', onChange);
  return () => preference.removeEventListener('change', onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(motionPreference).matches;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export default function Credential({ portrait }) {
  const reduceMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion);
  const hintId = useId();
  const stage = useRef(null);
  const target = useRef(restingAngle);
  const current = useRef({ ...restingAngle });
  const velocity = useRef({ pitch: 0, yaw: 0 });
  const drag = useRef(null);
  const animationFrame = useRef(0);
  const lastTime = useRef(0);

  useEffect(() => {
    if (reduceMotion) {
      const activeDrag = drag.current;
      drag.current = null;
      if (activeDrag?.handle.hasPointerCapture(activeDrag.id)) {
        activeDrag.handle.releasePointerCapture(activeDrag.id);
      }
      target.current = restingAngle;
      current.current = { ...restingAngle };
      velocity.current = { pitch: 0, yaw: 0 };
      stage.current?.removeAttribute('data-dragging');
      stage.current?.style.removeProperty('--pitch');
      stage.current?.style.removeProperty('--yaw');
    }
    return () => {
      cancelAnimationFrame(animationFrame.current);
      animationFrame.current = 0;
      lastTime.current = 0;
    };
  }, [reduceMotion]);

  function advance(time) {
    if (!stage.current) {
      animationFrame.current = 0;
      lastTime.current = 0;
      return;
    }
    const delta = lastTime.current ? Math.min((time - lastTime.current) / 1000, 0.025) : 1 / 60;
    lastTime.current = time;
    const angles = current.current;
    const speeds = velocity.current;
    const destination = target.current;
    let moving = false;

    for (const axis of ['pitch', 'yaw']) {
      const displacement = destination[axis] - angles[axis];
      const acceleration = displacement * 190 - speeds[axis] * 21;
      speeds[axis] += acceleration * delta;
      angles[axis] += speeds[axis] * delta;

      if (Math.abs(displacement) > 0.035 || Math.abs(speeds[axis]) > 0.3) {
        moving = true;
      } else {
        angles[axis] = destination[axis];
        speeds[axis] = 0;
      }
    }

    stage.current.style.setProperty('--pitch', `${angles.pitch}deg`);
    stage.current.style.setProperty('--yaw', `${angles.yaw}deg`);
    animationFrame.current = moving ? requestAnimationFrame(advance) : 0;
    if (!moving) lastTime.current = 0;
  }

  function animateTo(pitch, yaw) {
    target.current = { pitch: clamp(pitch, -25, 28), yaw: clamp(yaw, -42, 34) };
    if (!animationFrame.current) animationFrame.current = requestAnimationFrame(advance);
  }

  function beginDrag(event) {
    if (reduceMotion || event.pointerType === 'touch' || event.button !== 0 || drag.current) return;

    const handle = event.currentTarget;
    drag.current = {
      id: event.pointerId,
      handle,
      x: event.clientX,
      y: event.clientY,
      ...current.current,
    };
    handle.setPointerCapture(event.pointerId);
    stage.current.dataset.dragging = 'true';
    animateTo(current.current.pitch, current.current.yaw);
  }

  function moveCard(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    animateTo(start.pitch - (event.clientY - start.y) * 0.2, start.yaw + (event.clientX - start.x) * 0.26);
  }

  function finishDrag(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    delete stage.current.dataset.dragging;
    if (start.handle.hasPointerCapture(event.pointerId)) start.handle.releasePointerCapture(event.pointerId);
    animateTo(restingAngle.pitch, restingAngle.yaw);
  }

  function useArrowKeys(event) {
    if (reduceMotion || event.target !== event.currentTarget || !Object.hasOwn(keyDirections, event.key)) return;
    event.preventDefault();
    const [pitch, yaw] = keyDirections[event.key];
    animateTo(target.current.pitch + pitch, target.current.yaw + yaw);
  }

  return (
    <div className="credential-view" data-reveal>
      <div
        className="credential-stage"
        ref={stage}
        role={reduceMotion ? undefined : 'group'}
        tabIndex={reduceMotion ? undefined : 0}
        aria-label={reduceMotion ? undefined : 'Interactive developer badge'}
        aria-describedby={reduceMotion ? undefined : hintId}
        onKeyDown={useArrowKeys}
      >
        <div
          className="credential-dragger"
          aria-hidden="true"
          onPointerDown={beginDrag}
          onPointerMove={moveCard}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onLostPointerCapture={finishDrag}
        >
          <div className="credential">
            <span className="credential-strap" />
            <div className="credential-back" />
            <div className="credential-face">
              <div className="credential-top"><span>MK</span><span>.NET / REACT</span></div>
              <img className="credential-portrait" src={portrait} alt="" loading="lazy" draggable={false} />
              <div className="credential-bottom"><p>Mohammad<br />Khasawneh</p><span>FULL-STACK DEVELOPER</span></div>
            </div>
            <span className="credential-clip" />
          </div>
        </div>
      </div>
      {!reduceMotion && (
        <div className="credential-controls">
          <p id={hintId}>Drag or use arrow keys to rotate</p>
          <button type="button" onClick={() => animateTo(restingAngle.pitch, restingAngle.yaw)}>Reset angle</button>
        </div>
      )}
    </div>
  );
}
