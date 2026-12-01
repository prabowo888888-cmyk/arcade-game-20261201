// EMBERFALL — keyboard and mouse input. The keeper answers in the same
// frame: mouse position is read straight from the pointer event, keys set a
// held-direction flag that the world reads every update, no buffering.
export function createInput(canvas) {
  const input = {
    left: false,
    right: false,
    mouseX: null, // null until the pointer first moves over the canvas
    mouseActive: false,
    restartPressed: false,
    anyKeyPressed: false,
    mutePressed: false,
  };

  const KEY_ACTIONS = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
  };

  function onKeyDown(event) {
    const action = KEY_ACTIONS[event.code];
    if (action) {
      input[action] = true;
      event.preventDefault();
    }
    if (event.code === 'KeyR' || event.code === 'Enter' || event.code === 'Space') {
      input.restartPressed = true;
      event.preventDefault();
    }
    if (event.code === 'KeyM') input.mutePressed = true;
    input.anyKeyPressed = true;
  }

  function onKeyUp(event) {
    const action = KEY_ACTIONS[event.code];
    if (action) input[action] = false;
  }

  function canvasX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * canvas.width;
  }

  function onPointerMove(event) {
    input.mouseX = canvasX(event.clientX);
    input.mouseActive = true;
  }

  function onPointerDown(event) {
    input.mouseX = canvasX(event.clientX);
    input.mouseActive = true;
    input.restartPressed = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);

  // Consumed once per frame by the world so a single press never double-fires.
  input.consumeRestart = function consumeRestart() {
    const pressed = input.restartPressed;
    input.restartPressed = false;
    return pressed;
  };
  input.consumeMute = function consumeMute() {
    const pressed = input.mutePressed;
    input.mutePressed = false;
    return pressed;
  };
  input.consumeAnyKey = function consumeAnyKey() {
    const pressed = input.anyKeyPressed;
    input.anyKeyPressed = false;
    return pressed;
  };

  return input;
}
