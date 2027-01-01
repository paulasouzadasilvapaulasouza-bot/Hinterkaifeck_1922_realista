(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  $("game").appendChild(canvas);

  const map = [
    "#############",
    "#.....#.....#",
    "#.....#.....#",
    "#.....#.....#",
    "##.#####.####",
    "#...........#",
    "##.#####.####",
    "#.....#.....#",
    "#.....#.....#",
    "#.....#.....#",
    "#############"
  ];
  const chapters = [
    {
      title: "Capítulo I · Pegadas",
      line: "A neve guarda tudo. Alguém veio da floresta até esta casa.",
      fact: "Andreas Gruber relatou pegadas que vinham da mata até a fazenda, sem marcas de retorno.",
      at: [6, 14]
    },
    {
      title: "Capítulo II · O sótão",
      line: "As tábuas rangem acima de mim. Estou sozinho. Deveria estar.",
      fact: "Gruber falou de ruídos no sótão, uma chave desaparecida e um jornal que ninguém da casa assinava.",
      at: [18, 14]
    },
    {
      title: "Capítulo III · A chegada",
      line: "Uma mala por desfazer. Ela mal teve tempo de conhecer a casa.",
      fact: "Maria Baumgartner chegou à fazenda em 31 de março de 1922. As seis pessoas da casa foram mortas naquela noite.",
      at: [18, 6]
    },
    {
      title: "Capítulo IV · Alguém ficou",
      line: "O fogão ainda está morno. Quem fez isso não foi embora.",
      fact: "Os corpos foram encontrados em 4 de abril. O crime nunca foi solucionado; ninguém foi condenado.",
      at: [6, 6]
    }
  ];
  const fov = Math.PI / 2.85;
  const wallTexture = document.createElement("canvas");
  wallTexture.width = 256;
  wallTexture.height = 256;
  const wallCtx = wallTexture.getContext("2d");
  const random = (() => {
    let seed = 1922;
    return () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  })();
  function makeWallTexture() {
    const gradient = wallCtx.createLinearGradient(0, 0, 256, 256);
    gradient.addColorStop(0, "#827762");
    gradient.addColorStop(0.55, "#625844");
    gradient.addColorStop(1, "#473c30");
    wallCtx.fillStyle = gradient;
    wallCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 42) {
      wallCtx.fillStyle = "#2d271f";
      wallCtx.fillRect(0, y, 256, 3);
      for (let x = (y % 2) * 55 + 20; x < 256; x += 110) {
        wallCtx.fillRect(x, y, 2, 42);
      }
    }
    for (let i = 0; i < 3800; i++) {
      const shade = random() > 0.48 ? "232,208,166" : "15,12,10";
      wallCtx.fillStyle = `rgba(${shade},${random() * 0.19})`;
      wallCtx.fillRect(random() * 256, random() * 256, 1 + random() * 3, 1 + random() * 5);
    }
  }
  makeWallTexture();

  function makePaper() {
    const sprite = document.createElement("canvas");
    sprite.width = 96;
    sprite.height = 128;
    const c = sprite.getContext("2d");
    c.shadowColor = "#e0c58c";
    c.shadowBlur = 20;
    c.fillStyle = "#d1bf96";
    c.fillRect(16, 8, 64, 108);
    c.shadowBlur = 0;
    c.fillStyle = "#5b4b37";
    c.fillRect(27, 35, 42, 3);
    c.fillRect(27, 47, 35, 2);
    c.fillRect(27, 59, 39, 2);
    c.fillRect(27, 71, 28, 2);
    c.strokeStyle = "#766345";
    c.lineWidth = 2;
    c.strokeRect(16, 8, 64, 108);
    return sprite;
  }
  function makeShadow() {
    const sprite = document.createElement("canvas");
    sprite.width = 160;
    sprite.height = 240;
    const c = sprite.getContext("2d");
    c.shadowColor = "#ac6443";
    c.shadowBlur = 12;
    c.fillStyle = "#090909";
    c.beginPath();
    c.ellipse(80, 57, 34, 39, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(50, 86);
    c.quadraticCurveTo(32, 125, 44, 177);
    c.lineTo(31, 232);
    c.lineTo(62, 232);
    c.lineTo(80, 166);
    c.lineTo(101, 232);
    c.lineTo(132, 232);
    c.lineTo(116, 173);
    c.quadraticCurveTo(132, 112, 108, 86);
    c.closePath();
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = "#ad4d37";
    c.fillRect(68, 51, 7, 3);
    c.fillRect(86, 51, 7, 3);
    return sprite;
  }
  function makeCrate() {
    const sprite = document.createElement("canvas");
    sprite.width = 128;
    sprite.height = 112;
    const c = sprite.getContext("2d");
    c.fillStyle = "#483522";
    c.fillRect(9, 18, 110, 82);
    c.fillStyle = "#6b5032";
    c.fillRect(13, 22, 102, 74);
    c.strokeStyle = "#2b2118";
    c.lineWidth = 5;
    for (let y = 34; y < 95; y += 25) {
      c.beginPath(); c.moveTo(15, y); c.lineTo(113, y); c.stroke();
    }
    c.beginPath(); c.moveTo(15, 25); c.lineTo(112, 92); c.moveTo(112, 25); c.lineTo(15, 92); c.stroke();
    return sprite;
  }
  const paperSprite = makePaper();
  const shadowSprite = makeShadow();
  const crateSprite = makeCrate();
  const crates = [
    [2.8, 2.8], [9.5, 3], [21.5, 2.5], [14, 14.4],
    [21.8, 17.5], [2.4, 16.8], [10, 18.2]
  ];
  const cluePositions = chapters.map((chapter) => chapter.at);
  const doorSprite = document.createElement("canvas");
  doorSprite.width = 120;
  doorSprite.height = 240;
  const doorCtx = doorSprite.getContext("2d");
  doorCtx.fillStyle = "#251c15";
  doorCtx.fillRect(8, 5, 104, 230);
  doorCtx.fillStyle = "#593b25";
  doorCtx.fillRect(15, 12, 90, 218);
  doorCtx.strokeStyle = "#211811";
  doorCtx.lineWidth = 5;
  doorCtx.strokeRect(15, 12, 90, 218);
  doorCtx.strokeRect(25, 24, 70, 78);
  doorCtx.strokeRect(25, 115, 70, 100);
  doorCtx.fillStyle = "#d0ad6b";
  doorCtx.beginPath(); doorCtx.arc(89, 124, 5, 0, Math.PI * 2); doorCtx.fill();

  let playing = false;
  let ended = false;
  let collected = 0;
  let battery = 100;
  let flashlightOn = true;
  let crouched = false;
  let hidden = false;
  let yaw = 0;
  let pitch = 0;
  let elapsed = 0;
  let lastTime = 0;
  let nextNote = 0;
  let walking = 0;
  let soundOn = true;
  let audioContext;
  let masterGain;
  let shadow = { x: 18, z: 4, visible: false };
  let pixelRatio = 1;
  const keys = {};
  const touches = new Map();
  const player = { x: 6, y: 1.62, z: 18 };
  const depthBuffer = [];

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.min(3840, Math.round(innerWidth * ratio)));
    canvas.height = Math.max(1, Math.min(2160, Math.round(innerHeight * ratio)));
    canvas.style.width = `${innerWidth}px`;
    canvas.style.height = `${innerHeight}px`;
    pixelRatio = canvas.width / innerWidth;
    $("resolution").textContent = canvas.width >= 3840 && canvas.height >= 2160 ? "4K · 3840×2160" : `${canvas.width}×${canvas.height}`;
  }
  window.addEventListener("resize", resize);
  resize();

  function startAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (audioContext) {
      audioContext.resume();
      return;
    }
    audioContext = new Audio();
    masterGain = audioContext.createGain();
    masterGain.gain.value = soundOn ? 0.3 : 0;
    const lowPass = audioContext.createBiquadFilter();
    lowPass.type = "lowpass";
    lowPass.frequency.value = 240;
    const compressor = audioContext.createDynamicsCompressor();
    compressor.threshold.value = -24;
    compressor.ratio.value = 3;
    masterGain.connect(lowPass).connect(compressor).connect(audioContext.destination);
    [[43.65, "sine", 0.19], [65.41, "triangle", 0.035]].forEach(([frequency, type, volume]) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.value = volume;
      oscillator.connect(gain).connect(masterGain);
      oscillator.start();
    });
  }
  function note(frequency, duration = 3, volume = 0.045) {
    if (!audioContext || !soundOn) return;
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.96, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(masterGain);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.03);
  }
  function soundThud(volume = 0.17) {
    if (!audioContext || !soundOn) return;
    const size = Math.floor(audioContext.sampleRate * 0.2);
    const buffer = audioContext.createBuffer(1, size, audioContext.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / size) ** 4;
    const source = audioContext.createBufferSource();
    const gain = audioContext.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain).connect(masterGain);
    source.start();
  }
  function showPanel(title, text, button, onClose, historical = false) {
    playing = false;
    $("title").textContent = title;
    $("subtitle").textContent = historical ? "ARQUIVO · HINTERKAIFECK" : "";
    $("copy").innerHTML = text;
    $("go").textContent = button;
    $("controls").hidden = true;
    $("go").onclick = () => {
      $("overlay").hidden = true;
      $("controls").hidden = false;
      playing = !ended;
      onClose?.();
      startAudio();
    };
    $("overlay").hidden = false;
  }
  function startGame() {
    $("overlay").hidden = true;
    playing = true;
    player.x = 12;
    player.y = 1.62;
    player.z = 10;
    yaw = -Math.PI / 2;
    pitch = 0;
    startAudio();
  }
  $("go").addEventListener("click", startGame);
  $("sound").addEventListener("click", () => {
    soundOn = !soundOn;
    $("sound").textContent = soundOn ? "♫ SOM: LIGADO" : "♫ SOM: DESLIGADO";
    if (audioContext) masterGain.gain.setTargetAtTime(soundOn ? 0.3 : 0, audioContext.currentTime, 0.2);
    else if (soundOn && playing) startAudio();
  });

  function isWall(x, z) {
    const gx = Math.floor((x + 1) / 2);
    const gz = Math.floor((z + 1) / 2);
    return !map[gz] || map[gz][gx] !== ".";
  }
  function collides(x, z) {
    const radius = 0.28;
    if (isWall(x - radius, z - radius) || isWall(x + radius, z - radius) ||
        isWall(x - radius, z + radius) || isWall(x + radius, z + radius)) return true;
    return crates.some(([cx, cz]) => Math.abs(x - cx) < 0.62 && Math.abs(z - cz) < 0.62);
  }
  function raycast(angle) {
    const rayX = Math.cos(angle);
    const rayZ = Math.sin(angle);
    let cellX = Math.floor((player.x + 1) / 2);
    let cellZ = Math.floor((player.z + 1) / 2);
    const deltaX = Math.abs(2 / (rayX || 0.00001));
    const deltaZ = Math.abs(2 / (rayZ || 0.00001));
    const stepX = rayX < 0 ? -1 : 1;
    const stepZ = rayZ < 0 ? -1 : 1;
    let sideX = rayX < 0 ? (player.x - (cellX * 2 - 1)) / -rayX : ((cellX + 1) * 2 - 1 - player.x) / rayX;
    let sideZ = rayZ < 0 ? (player.z - (cellZ * 2 - 1)) / -rayZ : ((cellZ + 1) * 2 - 1 - player.z) / rayZ;
    let side = 0;
    for (let i = 0; i < 64; i++) {
      if (sideX < sideZ) {
        sideX += deltaX;
        cellX += stepX;
        side = 0;
      } else {
        sideZ += deltaZ;
        cellZ += stepZ;
        side = 1;
      }
      if (!map[cellZ] || map[cellZ][cellX] !== ".") {
        const distance = Math.max(0.01, (side === 0 ? sideX - deltaX : sideZ - deltaZ));
        const hit = side === 0 ? player.z + rayZ * distance : player.x + rayX * distance;
        const fraction = ((hit % 2) + 2) % 2 / 2;
        return { distance, fraction, side };
      }
    }
    return { distance: 45, fraction: 0.5, side: 0 };
  }
  function visibleDistance(x, z) {
    const dx = x - player.x;
    const dz = z - player.z;
    const distance = Math.hypot(dx, dz);
    let relative = Math.atan2(dz, dx) - (-yaw - Math.PI / 2);
    while (relative < -Math.PI) relative += Math.PI * 2;
    while (relative > Math.PI) relative -= Math.PI * 2;
    if (Math.abs(relative) > fov * 0.72) return null;
    const wall = raycast(Math.atan2(dz, dx));
    return wall.distance + 0.12 < distance ? null : { distance, relative };
  }
  function drawBackground() {
    const horizon = canvas.height * (0.5 + pitch * 0.4);
    const ceiling = ctx.createLinearGradient(0, 0, 0, horizon);
    ceiling.addColorStop(0, "#080b0c");
    ceiling.addColorStop(1, "#27231b");
    ctx.fillStyle = ceiling;
    ctx.fillRect(0, 0, canvas.width, horizon);
    const floor = ctx.createLinearGradient(0, horizon, 0, canvas.height);
    floor.addColorStop(0, "#362c20");
    floor.addColorStop(0.25, "#211c16");
    floor.addColorStop(1, "#08090a");
    ctx.fillStyle = floor;
    ctx.fillRect(0, horizon, canvas.width, canvas.height - horizon);
    ctx.strokeStyle = "rgba(140,113,77,.10)";
    ctx.lineWidth = Math.max(1, pixelRatio);
    for (let row = 1; row <= 13; row++) {
      const y = horizon + (canvas.height - horizon) * (row / 14) ** 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }
  function drawWorld() {
    const width = canvas.width;
    const height = canvas.height;
    const horizon = height * (0.5 + pitch * 0.4);
    const focal = width / (2 * Math.tan(fov / 2));
    drawBackground();
    const stride = width > 2300 ? 2 : 1;
    const count = Math.ceil(width / stride);
    depthBuffer.length = count;
    const tan = Math.tan(fov / 2);
    for (let ray = 0; ray < count; ray++) {
      const centerX = Math.min(width - 1, ray * stride + stride / 2);
      const cameraX = (centerX / width) * 2 - 1;
      const angle = -yaw - Math.PI / 2 + Math.atan(cameraX * tan);
      const hit = raycast(angle);
      const distance = Math.max(0.1, hit.distance * Math.cos(angle - yaw));
      depthBuffer[ray] = distance;
      const wallHeight = Math.min(height * 2, focal * 3.05 / distance);
      const wallTop = horizon - wallHeight * (1 - player.y / 3.05);
      const texX = Math.min(255, Math.floor(hit.fraction * 256));
      const beam = flashlightOn ? Math.max(0, 1 - Math.abs(cameraX) * 1.55) : 0;
      const illumination = Math.max(0.12, (0.1 + beam * 1.7) / (1 + distance * 0.095));
      const facing = hit.side ? 0.72 : 0.9;
      ctx.globalAlpha = Math.min(0.98, illumination * facing);
      ctx.drawImage(wallTexture, texX, 0, 1, 256, centerX, wallTop, stride + 1, wallHeight);
      ctx.globalAlpha = 1;
      const fog = Math.max(0, Math.min(0.86, (distance - 8) / 28));
      if (fog) {
        ctx.fillStyle = `rgba(7,10,12,${fog})`;
        ctx.fillRect(centerX, wallTop, stride + 1, wallHeight);
      }
    }
    drawSprites(focal, horizon, stride);
  }
  function drawSprites(focal, horizon, stride) {
    const sprites = crates.map(([x, z]) => ({ x, z, image: crateSprite, scale: 1.5, kind: "crate" }));
    cluePositions.forEach(([x, z], index) => {
      if (index >= collected) sprites.push({ x, z, image: paperSprite, scale: 0.66, kind: "paper" });
    });
    sprites.push({ x: 23, z: 10, image: doorSprite, scale: 3.1, kind: "door" });
    if (shadow.visible) sprites.push({ x: shadow.x, z: shadow.z, image: shadowSprite, scale: 3.0, kind: "shadow" });
    const ordered = sprites.map((sprite) => ({ ...sprite, projection: visibleDistance(sprite.x, sprite.z) }))
      .filter((sprite) => sprite.projection && sprite.projection.distance > 0.25)
      .sort((a, b) => b.projection.distance - a.projection.distance);
    for (const sprite of ordered) {
      const { distance, relative } = sprite.projection;
      const screenX = canvas.width / 2 + Math.tan(relative) * focal;
      const screenY = horizon;
      const worldHeight = sprite.kind === "paper" ? 1.12 :
        sprite.kind === "crate" ? 1.25 : sprite.kind === "door" ? 2.65 : sprite.scale;
      const drawnHeight = focal * worldHeight / distance;
      const drawnWidth = drawnHeight * sprite.image.width / sprite.image.height;
      const x = screenX - drawnWidth / 2;
      const y = screenY + focal * player.y / distance - drawnHeight;
      const depthIndex = Math.max(0, Math.min(depthBuffer.length - 1, Math.floor(screenX / stride)));
      if (distance > depthBuffer[depthIndex] + 0.4) continue;
      const centerBeam = flashlightOn ? Math.max(0, 1 - Math.abs(relative) * 1.5) : 0;
      ctx.globalAlpha = Math.min(1, (0.12 + centerBeam * 0.9) / (1 + distance * 0.035));
      if (sprite.kind === "paper") {
        ctx.globalAlpha = 0.94;
        ctx.shadowColor = "#dfba6d";
        ctx.shadowBlur = 22 * pixelRatio / Math.max(0.7, distance / 4);
      }
      ctx.drawImage(sprite.image, x, y, drawnWidth, drawnHeight);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
  }
  function isNear(position, distance) {
    return Math.hypot(player.x - position[0], player.z - position[1]) < distance;
  }
  function nearClue() {
    return collected < cluePositions.length && isNear(cluePositions[collected], 1.35);
  }
  function nearDoor() {
    return collected === chapters.length && isNear([23, 10], 2.0);
  }
  function atLocker() {
    return isNear([2, 14], 1.8);
  }
  function updatePrompt() {
    const clue = nearClue();
    const door = nearDoor();
    const locker = atLocker();
    $("interact").hidden = !(clue || door);
    $("hide").hidden = !locker;
    $("prompt").hidden = !(clue || door || locker);
    if (clue) $("prompt").textContent = "E · LER A PISTA";
    else if (door) $("prompt").textContent = "E · ABRIR A PORTA";
    else if (locker) $("prompt").textContent = hidden ? "C · SAIR DO ESCONDERIJO" : "C · ESCONDER-SE";
  }
  function discover() {
    if (!playing || ended) return;
    if (nearClue()) {
      const chapter = chapters[collected];
      collected++;
      $("clue-count").textContent = `${collected} / ${chapters.length}`;
      soundThud(0.22);
      showPanel(chapter.title,
        `<p><em>“${chapter.line}”</em></p><p><strong>Fato histórico:</strong> ${chapter.fact}</p>`,
        "GUARDAR A PISTA", () => {
          if (collected === chapters.length) {
            $("chapter").textContent = "CAPÍTULO FINAL · A SAÍDA";
            $("objective").textContent = "Volte pelo corredor e encontre a porta da frente.";
            shadow = { x: 22, z: 18, visible: true };
            note(110, 3.2, 0.11);
          } else {
            $("chapter").textContent = chapter.title.toLocaleUpperCase("pt-BR");
            $("objective").textContent = `Procure a pista ${collected + 1} de ${chapters.length}.`;
            if (collected === 2) shadow = { x: 18, z: 4, visible: true };
          }
        }, true);
      return;
    }
    if (nearDoor()) {
      ended = true;
      showPanel("A neve não esquece",
        "<p>Você sai da fazenda levando as quatro anotações. No campo, as pegadas ainda vêm da floresta. Atrás de você, a porta se fecha sozinha.</p><p>O caso real permanece sem solução. A identidade do responsável nunca foi confirmada.</p>",
        "JOGAR NOVAMENTE", () => location.reload(), true);
    }
  }
  function toggleHide() {
    if (!playing || !atLocker()) return;
    hidden = !hidden;
    crouched = hidden;
    soundThud(0.12);
    $("objective").textContent = hidden ? "Prenda a respiração. A sombra está procurando." : "Saia do esconderijo e continue procurando pistas.";
  }
  $("interact").addEventListener("click", discover);
  $("hide").addEventListener("click", toggleHide);

  function pathStep(fromX, fromZ, toX, toZ) {
    const start = [Math.round(fromX / 2), Math.round(fromZ / 2)];
    const target = [Math.round(toX / 2), Math.round(toZ / 2)];
    const queue = [start];
    const visited = new Map([[start.join(","), null]]);
    for (let i = 0; i < queue.length; i++) {
      const [x, z] = queue[i];
      if (x === target[0] && z === target[1]) break;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = [x + dx, z + dz];
        const key = next.join(",");
        if (!visited.has(key) && map[next[1]]?.[next[0]] === ".") {
          visited.set(key, [x, z]);
          queue.push(next);
        }
      }
    }
    let node = target;
    if (!visited.has(node.join(","))) return null;
    let parent = visited.get(node.join(","));
    while (parent && parent.join(",") !== start.join(",")) {
      node = parent;
      parent = visited.get(node.join(","));
    }
    return node;
  }
  function updateShadow(dt) {
    if (!shadow.visible) return;
    const distance = Math.hypot(player.x - shadow.x, player.z - shadow.z);
    if (collected < 2 || hidden || distance > 13 || distance < 1.25) return;
    const next = pathStep(shadow.x, shadow.z, player.x, player.z);
    if (!next) return;
    const targetX = next[0] * 2 + 1;
    const targetZ = next[1] * 2 + 1;
    const dx = targetX - shadow.x;
    const dz = targetZ - shadow.z;
    const length = Math.hypot(dx, dz) || 1;
    shadow.x += dx / length * dt * 0.42;
    shadow.z += dz / length * dt * 0.42;
    if (distance < 1.3 && !hidden) {
      ended = true;
      showPanel("A casa ficou em silêncio",
        "<p>Você ouviu passos no corredor. Depois, nada.</p><p>Acorda do lado de fora, na neve, sem saber como chegou ali. As pistas ficaram para trás.</p>",
        "TENTAR NOVAMENTE", () => location.reload());
    }
  }
  function move(dt) {
    const touch = [...touches.values()].find((item) => item.move);
    const forward = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + (touch ? -touch.dy / 42 : 0);
    const side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (touch ? touch.dx / 42 : 0);
    const length = Math.max(1, Math.hypot(forward, side));
    const speed = (crouched ? 1.05 : 2.5) * dt / length;
    const dx = (-Math.sin(yaw) * forward + Math.cos(yaw) * side) * speed;
    const dz = (-Math.cos(yaw) * forward - Math.sin(yaw) * side) * speed;
    if (!collides(player.x + dx, player.z)) player.x += dx;
    if (!collides(player.x, player.z + dz)) player.z += dz;
    if (touch) { touch.dx *= 0.72; touch.dy *= 0.72; }
    walking += Math.hypot(dx, dz) * 3;
    player.y = (crouched ? 1.06 : 1.62) + Math.sin(walking) * (crouched ? 0.012 : 0.03);
    pitch = Math.max(-0.9, Math.min(0.9, pitch));
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || !playing) return;
    canvas.setPointerCapture(event.pointerId);
    touches.set(event.pointerId, {
      move: event.clientX < innerWidth / 2,
      x: event.clientX, y: event.clientY, dx: 0, dy: 0
    });
  });
  canvas.addEventListener("pointermove", (event) => {
    const touch = touches.get(event.pointerId);
    if (!touch) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    if (touch.move) {
      touch.dx = Math.max(-55, Math.min(55, touch.dx + dx));
      touch.dy = Math.max(-55, Math.min(55, touch.dy + dy));
    } else {
      yaw -= dx * 0.006;
      pitch = Math.max(-0.9, Math.min(0.9, pitch - dy * 0.005));
    }
    touch.x = event.clientX;
    touch.y = event.clientY;
  });
  ["pointerup", "pointercancel"].forEach((name) =>
    canvas.addEventListener(name, (event) => touches.delete(event.pointerId)));
  document.addEventListener("mousemove", (event) => {
    if (!playing || document.pointerLockElement !== canvas) return;
    yaw -= event.movementX * 0.0025;
    pitch = Math.max(-0.9, Math.min(0.9, pitch - event.movementY * 0.0022));
  });
  canvas.addEventListener("click", () => {
    if (playing && matchMedia("(pointer:fine)").matches) canvas.requestPointerLock?.();
  });
  document.addEventListener("keydown", (event) => {
    keys[event.code] = true;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    if (event.code === "KeyE") discover();
    if (event.code === "KeyC") toggleHide();
    if (event.code === "KeyF") {
      flashlightOn = !flashlightOn;
      soundThud(0.08);
    }
    if (event.code === "ShiftLeft" || event.code === "ShiftRight") crouched = true;
  });
  document.addEventListener("keyup", (event) => {
    keys[event.code] = false;
    if (event.code === "ShiftLeft" || event.code === "ShiftRight") crouched = hidden;
  });
  window.addEventListener("blur", () => {
    Object.keys(keys).forEach((key) => keys[key] = false);
    touches.clear();
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (playing && !ended) {
      elapsed += dt;
      move(dt);
      battery = Math.max(0, battery - dt * (flashlightOn ? 0.012 : 0));
      if (battery === 0) flashlightOn = false;
      $("battery").textContent = `${Math.ceil(battery)}%`;
      updateShadow(dt);
      if (audioContext && soundOn && elapsed > nextNote) {
        const notes = [73.42, 82.41, 98, 110];
        note(notes[Math.floor(random() * notes.length)], 4, 0.035);
        nextNote = elapsed + 6 + random() * 5;
      }
      updatePrompt();
    }
    drawWorld();
  }
  requestAnimationFrame(frame);
})();
