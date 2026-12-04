/* ==========================================================================
   SINA & PRESTIGE — SCÈNE WEBGL THREE.JS « ATELIER 3D INTERACTIF »
   - PC (> 900px) : SinaBot entre en marchant depuis la droite hors écran
     jusqu'à sa place à droite (zéro rebond) + 3 cartes orbitales.
   - Mobile (<= 900px) :
     1) Écran 1 Hero 100svh : SinaBot saute du haut et atterrit pile à sa place
        (amortissement des genoux, onde de choc or/cyan, étincelles, zéro rebond).
     2) Au défilement : SinaBot glisse en transition continue vers la droite de
        l'écran « Nos expertises » (100svh) pour présenter Former / Recruter / Accompagner.
   - Regard : suit le curseur uniquement quand proche du robot.
   ========================================================================== */
(function () {
  'use strict';

  var T = window.SP_THREE;
  var storyWrap = document.querySelector('.sp-story-3d-wrap');
  var canvasTrack = storyWrap && storyWrap.querySelector('.sp-story-canvas-track');
  var stickyViewport = storyWrap && storyWrap.querySelector('.sp-story-sticky-viewport');
  var hero = storyWrap && storyWrap.querySelector('.home-atelier-3d');
  var expertisesEl = storyWrap && storyWrap.querySelector('.home-expertises-3d');
  var stage = hero && hero.querySelector('.atelier-3d-stage');
  var canvas = storyWrap && storyWrap.querySelector('.atelier-3d-canvas');
  var cards = stage ? Array.prototype.slice.call(stage.querySelectorAll('.atelier-orbit-card')) : [];

  if (!T || !storyWrap || !canvasTrack || !stickyViewport || !hero || !stage || !canvas) {
    return;
  }

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new T.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    return;
  }

  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  var scene = new T.Scene();

  try {
    var pmrem = new T.PMREMGenerator(renderer);
    var envTexture = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.72;
    pmrem.dispose();
  } catch (envErr) {
    /* Fallback sans PMREM */
  }

  var camera = new T.PerspectiveCamera(36, 1, 0.1, 60);
  camera.position.set(0, 0.08, 7.0);
  camera.lookAt(0, 0, 0);

  /* Éclairage studio haute définition */
  var hemiLight = new T.HemisphereLight(0xdbeafe, 0x031333, 1.15);
  scene.add(hemiLight);

  var keyLight = new T.DirectionalLight(0xffffff, 2.35);
  keyLight.position.set(3.4, 5.0, 5.2);
  scene.add(keyLight);

  var rimLightBlue = new T.DirectionalLight(0x38bdf8, 1.55);
  rimLightBlue.position.set(-4.4, 2.2, -3.5);
  scene.add(rimLightBlue);

  var rimLightGold = new T.DirectionalLight(0xf5b51b, 1.25);
  rimLightGold.position.set(3.2, -1.6, -2.8);
  scene.add(rimLightGold);

  var stageGroup = new T.Group();
  scene.add(stageGroup);

  /* ── Matériaux PBR ── */
  var matShellWhite = new T.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.06,
    clearcoat: 0.75,
    clearcoatRoughness: 0.14
  });

  var matShellSoft = new T.MeshPhysicalMaterial({
    color: 0xe6eef9,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.5,
    clearcoatRoughness: 0.18
  });

  var matNavyAccent = new T.MeshPhysicalMaterial({
    color: 0x0a2564,
    roughness: 0.3,
    metalness: 0.35,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2
  });

  var matJointDark = new T.MeshStandardMaterial({
    color: 0x0c1733,
    roughness: 0.42,
    metalness: 0.58
  });

  var matVisor = new T.MeshPhysicalMaterial({
    color: 0x030a1a,
    roughness: 0.08,
    metalness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05
  });

  var matCyanGlow = new T.MeshStandardMaterial({
    color: 0x5eeeff,
    emissive: 0x22d3ee,
    emissiveIntensity: 2.35,
    roughness: 0.15
  });

  var matGoldMetal = new T.MeshStandardMaterial({
    color: 0xf5b51b,
    emissive: 0xa16207,
    emissiveIntensity: 0.25,
    roughness: 0.2,
    metalness: 0.88
  });

  var matHoloScreen = new T.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.84
  });

  /* ── Sol studio & effets d'impact ── */
  var FLOOR_Y = -1.06;
  var floorGroup = new T.Group();
  floorGroup.position.y = FLOOR_Y;
  stageGroup.add(floorGroup);

  var gridMat = new T.LineBasicMaterial({ color: 0x1f4086, transparent: true, opacity: 0.16 });
  var gridHelper = new T.GridHelper(11.5, 24, 0x1f4086, 0x0d2152);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.16;
  floorGroup.add(gridHelper);

  var floorShadowMat = new T.MeshBasicMaterial({
    color: 0x020817,
    transparent: true,
    opacity: 0.48,
    depthWrite: false
  });
  var floorContactShadow = new T.Mesh(new T.CircleGeometry(0.68, 40), floorShadowMat);
  floorContactShadow.rotation.x = -Math.PI / 2;
  floorContactShadow.position.y = 0.008;
  floorGroup.add(floorContactShadow);

  var floorCyanDiscMat = new T.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.16,
    depthWrite: false
  });
  var floorGlowDisc = new T.Mesh(new T.CircleGeometry(0.95, 48), floorCyanDiscMat);
  floorGlowDisc.rotation.x = -Math.PI / 2;
  floorGlowDisc.position.y = 0.012;
  floorGroup.add(floorGlowDisc);

  var floorGoldRingMat = new T.MeshBasicMaterial({
    color: 0xf5b51b,
    transparent: true,
    opacity: 0.38,
    side: T.DoubleSide,
    depthWrite: false
  });
  var floorGoldRing = new T.Mesh(new T.RingGeometry(0.96, 1.02, 64), floorGoldRingMat);
  floorGoldRing.rotation.x = -Math.PI / 2;
  floorGoldRing.position.y = 0.016;
  floorGroup.add(floorGoldRing);

  var shockGoldMat = new T.MeshBasicMaterial({
    color: 0xf5b51b,
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    depthWrite: false
  });
  var shockRingGold = new T.Mesh(new T.RingGeometry(0.72, 0.92, 64), shockGoldMat);
  shockRingGold.rotation.x = -Math.PI / 2;
  shockRingGold.position.y = 0.025;
  floorGroup.add(shockRingGold);

  var shockCyanMat = new T.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    depthWrite: false
  });
  var shockRingCyan = new T.Mesh(new T.RingGeometry(0.55, 0.72, 64), shockCyanMat);
  shockRingCyan.rotation.x = -Math.PI / 2;
  shockRingCyan.position.y = 0.03;
  floorGroup.add(shockRingCyan);

  var sparkCount = 26;
  var sparkPos = new Float32Array(sparkCount * 3);
  var sparkVel = [];
  for (var si = 0; si < sparkCount; si++) {
    var sang = (si / sparkCount) * Math.PI * 2 + (si % 3) * 0.14;
    var sspd = 1.6 + (si % 5) * 0.45;
    sparkVel.push({
      vx: Math.cos(sang) * sspd,
      vy: 0.65 + (si % 4) * 0.42,
      vz: Math.sin(sang) * sspd
    });
  }
  var sparkGeo = new T.BufferGeometry();
  sparkGeo.setAttribute('position', new T.BufferAttribute(sparkPos, 3));
  var sparkMat = new T.PointsMaterial({
    color: 0xfbbf24,
    size: 0.085,
    transparent: true,
    opacity: 0,
    sizeAttenuation: true,
    depthWrite: false
  });
  var impactSparks = new T.Points(sparkGeo, sparkMat);
  floorGroup.add(impactSparks);

  var trailCount = 18;
  var trailPos = new Float32Array(trailCount * 3);
  var trailGeo = new T.BufferGeometry();
  trailGeo.setAttribute('position', new T.BufferAttribute(trailPos, 3));
  var trailMat = new T.PointsMaterial({
    color: 0x38bdf8,
    size: 0.095,
    transparent: true,
    opacity: 0,
    sizeAttenuation: true,
    depthWrite: false
  });
  var jumpTrail = new T.Points(trailGeo, trailMat);
  stageGroup.add(jumpTrail);

  /* ── Robot articulé SinaBot ── */
  var robotRoot = new T.Group();
  stageGroup.add(robotRoot);

  var torsoGroup = new T.Group();
  robotRoot.add(torsoGroup);

  var torsoBody = new T.Mesh(new T.RoundedBoxGeometry(0.92, 0.94, 0.72, 5, 0.28), matShellWhite);
  torsoGroup.add(torsoBody);

  var chestCollar = new T.Mesh(new T.TorusGeometry(0.32, 0.055, 16, 40), matNavyAccent);
  chestCollar.rotation.x = Math.PI / 2;
  chestCollar.position.set(0, 0.44, 0.02);
  torsoGroup.add(chestCollar);

  var chestPanel = new T.Mesh(new T.RoundedBoxGeometry(0.56, 0.46, 0.12, 4, 0.08), matShellSoft);
  chestPanel.position.set(0, 0.04, 0.31);
  torsoGroup.add(chestPanel);

  var chestCoreRing = new T.Mesh(new T.TorusGeometry(0.11, 0.016, 12, 32), matGoldMetal);
  chestCoreRing.position.set(0, 0.08, 0.375);
  torsoGroup.add(chestCoreRing);

  var chestCoreDot = new T.Mesh(new T.CircleGeometry(0.068, 24), matCyanGlow);
  chestCoreDot.position.set(0, 0.08, 0.382);
  torsoGroup.add(chestCoreDot);

  var waistBelt = new T.Mesh(new T.RoundedBoxGeometry(0.76, 0.18, 0.58, 4, 0.08), matNavyAccent);
  waistBelt.position.set(0, -0.44, 0);
  torsoGroup.add(waistBelt);

  var waistTrim = new T.Mesh(new T.TorusGeometry(0.35, 0.014, 10, 40), matGoldMetal);
  waistTrim.rotation.x = Math.PI / 2;
  waistTrim.scale.set(1.1, 0.84, 1);
  waistTrim.position.set(0, -0.44, 0);
  torsoGroup.add(waistTrim);

  var headPivot = new T.Group();
  headPivot.position.set(0, 0.5, 0);
  torsoGroup.add(headPivot);

  var neckCyl = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 0.16, 24), matJointDark);
  neckCyl.position.y = 0.05;
  headPivot.add(neckCyl);

  var headGroup = new T.Group();
  headGroup.position.set(0, 0.56, 0.02);
  headPivot.add(headGroup);

  headGroup.add(new T.Mesh(new T.RoundedBoxGeometry(1.26, 0.96, 0.98, 6, 0.38), matShellWhite));

  var crownFin = new T.Mesh(new T.RoundedBoxGeometry(0.14, 0.08, 0.42, 3, 0.04), matGoldMetal);
  crownFin.position.set(0, 0.48, -0.04);
  headGroup.add(crownFin);

  [-1, 1].forEach(function (side) {
    var earPod = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.14, 28), matNavyAccent);
    earPod.rotation.z = Math.PI / 2;
    earPod.position.set(side * 0.64, -0.01, -0.02);
    headGroup.add(earPod);

    var earGlow = new T.Mesh(new T.TorusGeometry(0.15, 0.016, 12, 28), matCyanGlow);
    earGlow.rotation.y = Math.PI / 2;
    earGlow.position.set(side * 0.715, -0.01, -0.02);
    headGroup.add(earGlow);
  });

  var visorMesh = new T.Mesh(new T.RoundedBoxGeometry(0.98, 0.66, 0.26, 5, 0.22), matVisor);
  visorMesh.position.set(0, -0.02, 0.40);
  headGroup.add(visorMesh);

  var faceGroup = new T.Group();
  faceGroup.position.set(0, -0.02, 0.538);
  headGroup.add(faceGroup);

  var leftEyeGroup = new T.Group();
  leftEyeGroup.position.set(-0.22, 0.05, 0);
  faceGroup.add(leftEyeGroup);

  var rightEyeGroup = new T.Group();
  rightEyeGroup.position.set(0.22, 0.05, 0);
  faceGroup.add(rightEyeGroup);

  [leftEyeGroup, rightEyeGroup].forEach(function (eyeGrp) {
    eyeGrp.add(new T.Mesh(new T.TorusGeometry(0.095, 0.024, 16, 36), matCyanGlow));
    var pupilMat = new T.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.26 });
    var innerPupil = new T.Mesh(new T.CircleGeometry(0.068, 24), pupilMat);
    innerPupil.position.z = -0.002;
    eyeGrp.add(innerPupil);
  });

  var smileGeo = new T.TorusGeometry(0.11, 0.015, 10, 24, Math.PI * 0.68);
  var smileMat = new T.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
    roughness: 0.2
  });
  var smileMesh = new T.Mesh(smileGeo, smileMat);
  smileMesh.position.set(0, -0.09, 0);
  smileMesh.rotation.z = Math.PI + Math.PI * 0.16;
  faceGroup.add(smileMesh);

  /* Bras d'accueil / marche */
  var waveShoulder = new T.Group();
  waveShoulder.position.set(0.57, 0.26, 0.02);
  torsoGroup.add(waveShoulder);
  waveShoulder.add(new T.Mesh(new T.SphereGeometry(0.16, 20, 20), matShellSoft));

  var waveUpperArm = new T.Mesh(new T.CapsuleGeometry(0.105, 0.26, 8, 18), matShellWhite);
  waveUpperArm.position.set(0.04, -0.21, 0);
  waveShoulder.add(waveUpperArm);

  var waveElbow = new T.Group();
  waveElbow.position.set(0.04, -0.4, 0);
  waveShoulder.add(waveElbow);
  waveElbow.add(new T.Mesh(new T.SphereGeometry(0.1, 16, 16), matJointDark));

  var waveForearm = new T.Mesh(new T.CapsuleGeometry(0.095, 0.24, 8, 18), matShellWhite);
  waveForearm.position.set(0, -0.18, 0.04);
  waveElbow.add(waveForearm);

  var waveHand = new T.Mesh(new T.RoundedBoxGeometry(0.18, 0.19, 0.14, 3, 0.06), matNavyAccent);
  waveHand.position.set(0, -0.36, 0.08);
  waveElbow.add(waveHand);

  /* Bras avec tablette holographique */
  var tabShoulder = new T.Group();
  tabShoulder.position.set(-0.57, 0.24, 0.04);
  torsoGroup.add(tabShoulder);
  tabShoulder.add(new T.Mesh(new T.SphereGeometry(0.16, 20, 20), matShellSoft));

  var tabUpperArm = new T.Mesh(new T.CapsuleGeometry(0.105, 0.26, 8, 18), matShellWhite);
  tabUpperArm.position.set(-0.04, -0.21, 0.06);
  tabUpperArm.rotation.x = -0.22;
  tabShoulder.add(tabUpperArm);

  var tabElbow = new T.Group();
  tabElbow.position.set(-0.04, -0.39, 0.12);
  tabShoulder.add(tabElbow);
  tabElbow.add(new T.Mesh(new T.SphereGeometry(0.1, 16, 16), matJointDark));

  var tabForearm = new T.Mesh(new T.CapsuleGeometry(0.095, 0.24, 8, 18), matShellWhite);
  tabForearm.position.set(0.09, 0.0, 0.21);
  tabForearm.rotation.x = -Math.PI * 0.46;
  tabForearm.rotation.z = 0.35;
  tabElbow.add(tabForearm);

  var tabHand = new T.Mesh(new T.RoundedBoxGeometry(0.17, 0.15, 0.17, 3, 0.05), matNavyAccent);
  tabHand.position.set(0.18, 0.01, 0.40);
  tabElbow.add(tabHand);

  var tabletGroup = new T.Group();
  tabletGroup.position.set(-0.14, -0.16, 0.62);
  tabletGroup.rotation.set(-0.34, 0.28, -0.05);
  torsoGroup.add(tabletGroup);

  tabletGroup.add(new T.Mesh(new T.RoundedBoxGeometry(0.76, 0.52, 0.045, 3, 0.02), matNavyAccent));
  tabletGroup.add(new T.Mesh(new T.RoundedBoxGeometry(0.71, 0.47, 0.05, 3, 0.015), matGoldMetal));

  var tabletScreen = new T.Mesh(new T.PlaneGeometry(0.64, 0.40), matHoloScreen);
  tabletScreen.position.z = 0.028;
  tabletGroup.add(tabletScreen);

  var holoBars = [];
  for (var b = 0; b < 4; b++) {
    var bh = 0.08 + b * 0.035;
    var bar = new T.Mesh(
      new T.RoundedBoxGeometry(0.065, bh, 0.018, 2, 0.008),
      new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 })
    );
    bar.position.set(-0.16 + b * 0.105, -0.02 + bh * 0.5, 0.085);
    tabletGroup.add(bar);
    holoBars.push({ mesh: bar, baseH: bh, phase: b * 0.9 });
  }

  var tabletLight = new T.PointLight(0xf5b51b, 2.2, 3.4);
  tabletLight.position.set(0, 0.14, 0.25);
  tabletGroup.add(tabletLight);

  /* Jambes articulées */
  var legs = [];
  [-1, 1].forEach(function (side, idx) {
    var legPivot = new T.Group();
    legPivot.position.set(side * 0.22, -0.52, -0.02);
    torsoGroup.add(legPivot);
    legPivot.add(new T.Mesh(new T.SphereGeometry(0.105, 16, 16), matJointDark));

    var shin = new T.Mesh(new T.CapsuleGeometry(0.115, 0.24, 8, 18), matShellWhite);
    shin.position.set(0, -0.22, 0);
    legPivot.add(shin);

    var kneeBendGroup = new T.Group();
    kneeBendGroup.position.set(0, -0.22, 0);
    legPivot.add(kneeBendGroup);

    var boot = new T.Mesh(new T.RoundedBoxGeometry(0.24, 0.15, 0.34, 4, 0.06), matNavyAccent);
    boot.position.set(0, -0.20, 0.05);
    kneeBendGroup.add(boot);

    var sole = new T.Mesh(new T.RoundedBoxGeometry(0.22, 0.04, 0.32, 2, 0.02), matGoldMetal);
    sole.position.set(0, -0.27, 0.05);
    kneeBendGroup.add(sole);

    legs.push({ pivot: legPivot, knee: kneeBendGroup, phase: idx * Math.PI });
  });

  /* ── Anneaux orbitaux dorés (Desktop uniquement ; masqués sur Mobile) ── */
  var orbitTiltGroup = new T.Group();
  orbitTiltGroup.rotation.set(0.24, -0.10, -0.11);
  orbitTiltGroup.position.set(0, 0.06, 0);
  stageGroup.add(orbitTiltGroup);

  var goldOrbitMat = new T.MeshBasicMaterial({ color: 0xf5b51b, transparent: true, opacity: 0.68 });
  var goldOrbitRing = new T.Mesh(new T.TorusGeometry(2.12, 0.013, 12, 128), goldOrbitMat);
  goldOrbitRing.rotation.x = Math.PI / 2;
  goldOrbitRing.scale.set(1.08, 0.92, 1);
  orbitTiltGroup.add(goldOrbitRing);

  var cyanOrbitMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36 });
  var cyanOrbitRing = new T.Mesh(new T.TorusGeometry(2.44, 0.008, 10, 128), cyanOrbitMat);
  cyanOrbitRing.rotation.set(Math.PI / 2 + 0.16, 0.1, 0);
  orbitTiltGroup.add(cyanOrbitRing);

  var cardOrbitSpinner = new T.Group();
  orbitTiltGroup.add(cardOrbitSpinner);

  var orbitAnchors = [];
  var anchorOffsets = [0.42, (Math.PI * 2) / 3 + 0.42, (Math.PI * 4) / 3 + 0.42];
  var orbitRadiusX = 2.28;
  var orbitRadiusZ = 1.94;
  cards.forEach(function (el, idx) {
    var a = anchorOffsets[idx % anchorOffsets.length];
    var anchor = new T.Object3D();
    anchor.position.set(Math.cos(a) * orbitRadiusX, (idx - 1) * 0.24, Math.sin(a) * orbitRadiusZ);
    cardOrbitSpinner.add(anchor);

    anchor.add(new T.Mesh(new T.SphereGeometry(0.048, 14, 14), matGoldMetal));
    orbitAnchors.push({ el: el, anchor: anchor, baseY: (idx - 1) * 0.24, phase: idx * 2.1, revealAt: idx * 0.22 });
  });

  var particleCount = 30;
  var pPositions = new Float32Array(particleCount * 3);
  var pBase = [];
  for (var i = 0; i < particleCount; i++) {
    var ang = (i / particleCount) * Math.PI * 2;
    var rad = 1.45 + (i % 5) * 0.34;
    var py = ((i % 7) - 3) * 0.36;
    var px = Math.cos(ang) * rad;
    var pz = Math.sin(ang) * rad;
    pPositions[i * 3] = px;
    pPositions[i * 3 + 1] = py;
    pPositions[i * 3 + 2] = pz;
    pBase.push({ x: px, y: py, z: pz, speed: 0.6 + (i % 4) * 0.25, phase: i * 0.7 });
  }
  var pGeo = new T.BufferGeometry();
  pGeo.setAttribute('position', new T.BufferAttribute(pPositions, 3));
  var pMat = new T.PointsMaterial({
    color: 0xfbbf24,
    size: 0.055,
    transparent: true,
    opacity: 0.72,
    sizeAttenuation: true
  });
  var particles = new T.Points(pGeo, pMat);
  orbitTiltGroup.add(particles);

  /* ── Géométrie viewport & ancrage dynamique Desktop / Mobile Story ── */
  var clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var easeOutCubic = function (x) { return 1 - Math.pow(1 - clamp(x, 0, 1), 3); };
  var easeInOutCubic = function (x) {
    var c = clamp(x, 0, 1);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  };

  var vpW = 1280;
  var vpH = 550;
  var vpRect = stickyViewport.getBoundingClientRect();
  var heroRect = hero.getBoundingClientRect();
  var stageRect = stage.getBoundingClientRect();
  var isMobileMode = window.innerWidth <= 900;

  var walkStartLocalX = 3.2;
  var jumpStartLocalY = 3.6;

  var worldFromViewportPixel = function (px, py) {
    var vFovRad = T.MathUtils.degToRad(camera.fov);
    var visH = 2 * camera.position.z * Math.tan(vFovRad / 2);
    var visW = visH * camera.aspect;
    return {
      x: ((px / Math.max(vpW, 1)) - 0.5) * visW,
      y: -((py / Math.max(vpH, 1)) - 0.5) * visH
    };
  };

  var expCardsWrap = expertisesEl ? expertisesEl.querySelector('.pillar-asymmetric-wrapper') : null;
  var carouselTrack = null;
  var carouselOrigCards = [];
  var carouselLoopSpan = 0;
  var carouselCardStep = 316;
  var carouselHovered = false;
  var carouselFocused = false;
  var pushClock = 0;
  var pushSpeedBlend = 1;
  var CYCLE_DUR = 2.6;

  if (expCardsWrap) {
    carouselOrigCards = Array.prototype.slice.call(expCardsWrap.querySelectorAll('article'));
    if (carouselOrigCards.length > 0) {
      carouselTrack = document.createElement('div');
      carouselTrack.className = 'sp-exp-carousel-track';
      carouselOrigCards.forEach(function (cardEl) {
        carouselTrack.appendChild(cardEl);
      });
      var secGrid = expCardsWrap.querySelector('.pillar-secondary-grid');
      if (secGrid && secGrid.parentNode === expCardsWrap) {
        secGrid.remove();
      }
      /* 2 jeux de clones pour couvrir sans trou jusqu'aux très grands écrans */
      for (var cCopy = 0; cCopy < 2; cCopy++) {
        carouselOrigCards.forEach(function (cardEl) {
          var clone = cardEl.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          clone.setAttribute('tabindex', '-1');
          clone.querySelectorAll('a, button').forEach(function (focusEl) {
            focusEl.setAttribute('tabindex', '-1');
          });
          carouselTrack.appendChild(clone);
        });
      }
      expCardsWrap.appendChild(carouselTrack);

      /* Délégation de clic pour les cartes clonées ([data-card-link]) */
      expCardsWrap.addEventListener('click', function (e) {
        if (e.target && e.target.closest('a, button')) return;
        var cardEl = e.target && e.target.closest ? e.target.closest('[data-card-link]') : null;
        if (!cardEl) return;
        var href = cardEl.getAttribute('data-card-link');
        if (href) window.location.href = href;
      });

      expCardsWrap.addEventListener('pointerenter', function () { carouselHovered = true; });
      expCardsWrap.addEventListener('pointerleave', function () { carouselHovered = false; });
      expCardsWrap.addEventListener('focusin', function () { carouselFocused = true; });
      expCardsWrap.addEventListener('focusout', function () { carouselFocused = false; });
      expCardsWrap.addEventListener('touchstart', function () { carouselHovered = true; }, { passive: true });
      expCardsWrap.addEventListener('touchend', function () {
        window.setTimeout(function () { carouselHovered = false; }, 1400);
      }, { passive: true });
    }
  }

  var measureCarousel = function () {
    if (!carouselTrack || !carouselOrigCards.length) return;
    var firstCard = carouselOrigCards[0];
    var cloneStart = carouselTrack.children[carouselOrigCards.length];
    if (firstCard && cloneStart) {
      var span = cloneStart.offsetLeft - firstCard.offsetLeft;
      if (span > 100) carouselLoopSpan = span;
    }
    var secondCard = carouselTrack.children[1];
    if (firstCard && secondCard) {
      var step = secondCard.offsetLeft - firstCard.offsetLeft;
      if (step > 80) carouselCardStep = step;
    }
  };

  var syncStageAnchor = function () {
    vpRect = stickyViewport.getBoundingClientRect();
    heroRect = hero.getBoundingClientRect();
    stageRect = stage.getBoundingClientRect();

    /* Progrès du scroll entre Écran 1 (Hero) et Écran 2 (Expertises) sur PC ET Mobile */
    var heroScrolled = Math.max(0, vpRect.top - heroRect.top);
    var scrollSpan = Math.max(heroRect.height * 0.78, 280);
    var storyP = clamp(heroScrolled / scrollSpan, 0, 1);
    var moveT = easeInOutCubic(storyP);

    if (!isMobileMode) {
      /* PC Position 1 : Scène droite du Hero (écran 1) */
      var d1CenterX = (stageRect.left - vpRect.left) + stageRect.width * 0.5;
      var d1CenterY = (stageRect.top - vpRect.top) + stageRect.height * 0.52;
      var d1World = worldFromViewportPixel(d1CenterX, d1CenterY);

      /* PC Position 2 : Contre le bord gauche du carrousel d'Expertises pour pousser */
      var dExpRect = expertisesEl ? expertisesEl.getBoundingClientRect() : vpRect;
      var dGridRect = expCardsWrap ? expCardsWrap.getBoundingClientRect() : dExpRect;
      var d2PxX = clamp(dGridRect.left - vpRect.left - 84, 118, vpW * 0.25);
      var d2PxY = clamp(
        (dGridRect.top - vpRect.top) + dGridRect.height * 0.54,
        vpH * 0.42,
        vpH * 0.66
      );
      var d2World = worldFromViewportPixel(d2PxX, d2PxY);

      stageGroup.position.set(
        lerp(d1World.x, d2World.x, moveT),
        lerp(d1World.y, d2World.y, moveT),
        0
      );
      stageGroup.scale.setScalar(lerp(1.0, 0.88, moveT));

      var rightEdgeWorld = worldFromViewportPixel(vpW + 140, d1CenterY);
      walkStartLocalX = Math.max(2.7, rightEdgeWorld.x - d1World.x);
      return storyP;
    }

    /* Mobile Position 1 : Centre exact de la scène du Hero (écran 1) */
    var s1CenterX = (stageRect.left - vpRect.left) + stageRect.width * 0.5;
    var s1CenterY = (stageRect.top - vpRect.top) + stageRect.height * 0.50;
    var s1World = worldFromViewportPixel(s1CenterX, s1CenterY);

    /* Mobile Position 2 : Contre le bord gauche du carrousel horizontal à droite */
    var expRect = expertisesEl ? expertisesEl.getBoundingClientRect() : vpRect;
    var mGridRect = expCardsWrap ? expCardsWrap.getBoundingClientRect() : expRect;
    var expPxX = clamp(mGridRect.left - vpRect.left - 44, 46, 86);
    var expMidPx = clamp(
      (mGridRect.top - vpRect.top) + mGridRect.height * 0.56,
      vpH * 0.42,
      vpH * 0.68
    );
    var s2World = worldFromViewportPixel(expPxX, expMidPx);

    stageGroup.position.set(
      lerp(s1World.x, s2World.x, moveT),
      lerp(s1World.y, s2World.y, moveT),
      0
    );
    stageGroup.scale.setScalar(lerp(1.0, 0.68, moveT));

    var topWorld = worldFromViewportPixel(s1CenterX, 34);
    jumpStartLocalY = Math.max(2.6, topWorld.y - s1World.y);

    return storyP;
  };

  var updateSize = function () {
    isMobileMode = window.innerWidth <= 900;
    heroRect = hero.getBoundingClientRect();
    stageRect = stage.getBoundingClientRect();

    /* Canvas sticky 100svh piloté par CSS sur PC et Mobile */
    canvasTrack.style.height = '';
    stickyViewport.style.height = '';

    vpRect = stickyViewport.getBoundingClientRect();
    vpW = Math.max(vpRect.width || window.innerWidth || 320, 260);
    vpH = Math.max(vpRect.height || 550, 320);

    var maxDpr = isMobileMode ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(vpW, vpH, false);

    camera.aspect = vpW / vpH;
    var stageH = Math.max(stageRect.height || (isMobileMode ? 280 : 480), isMobileMode ? 220 : 340);

    if (isMobileMode) {
      camera.fov = 38;
      var desiredWorldSpanM = 3.95;
      camera.position.z = (desiredWorldSpanM * (vpH / stageH)) / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
    } else {
      camera.fov = 36;
      var desiredWorldSpanD = 4.65;
      camera.position.z = (desiredWorldSpanD * (vpH / stageH)) / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
    }
    camera.position.y = 0.08;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    orbitTiltGroup.visible = false;
    measureCarousel();
    syncStageAnchor();
  };

  updateSize();
  if (typeof ResizeObserver !== 'undefined') {
    var ro = new ResizeObserver(updateSize);
    ro.observe(hero);
    ro.observe(stage);
    ro.observe(stickyViewport);
  } else {
    window.addEventListener('resize', updateSize);
  }

  /* ── Interactions souris / drag ── */
  var lastPointerClientX = -9999;
  var lastPointerClientY = -9999;
  var hasPointer = false;

  var smoothLookX = 0;
  var smoothLookY = 0;
  var smoothNearWeight = 0;

  var isDragging = false;
  var dragStartX = 0;
  var dragYaw = 0;
  var targetDragYaw = 0;
  var hasMovedDuringDrag = false;

  var orbitPaused = false;
  var waveBurstTimer = 0;

  window.addEventListener('pointermove', function (e) {
    lastPointerClientX = e.clientX;
    lastPointerClientY = e.clientY;
    hasPointer = true;
    if (isDragging) {
      var dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 4) hasMovedDuringDrag = true;
      targetDragYaw = Math.max(-0.95, Math.min(0.95, dx * 0.008));
    }
  });

  storyWrap.addEventListener('pointerleave', function () {
    hasPointer = false;
  });

  stage.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest('.atelier-orbit-card')) return;
    isDragging = true;
    hasMovedDuringDrag = false;
    dragStartX = e.clientX;
    if (stage.setPointerCapture && e.pointerId !== undefined) {
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });

  var endDrag = function () {
    if (!isDragging) return;
    if (!hasMovedDuringDrag) {
      waveBurstTimer = 2.0;
    }
    isDragging = false;
    targetDragYaw = 0;
  };

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  cards.forEach(function (card) {
    card.addEventListener('pointerenter', function () { orbitPaused = true; });
    card.addEventListener('pointerleave', function () { orbitPaused = false; });
  });

  /* ── Animation principale ── */
  var clock = new T.Clock();
  var elapsed = 0;
  var orbitAngle = 0.42;
  var blinkTimer = 2.4;
  var blinkValue = 1;
  var rafId = null;
  var isInViewport = true;

  var WALK_DURATION = 2.35;
  var JUMP_FLIGHT_DUR = 0.56;
  var JUMP_IMPACT_DUR = 0.34;

  var tmpVec = new T.Vector3();
  var tmpRobotVec = new T.Vector3();
  var tmpHeadVec = new T.Vector3();

  var updateProjectedCards = function (t, cardOriginTime) {
    if (isMobileMode || !cards.length) return;
    var offsetLeft = stageRect.left - vpRect.left;
    var offsetTop = stageRect.top - vpRect.top;
    var sW = Math.max(stageRect.width || 300, 240);
    var sH = Math.max(stageRect.height || 280, 220);

    robotRoot.getWorldPosition(tmpRobotVec);
    var robotZ = tmpRobotVec.z;

    for (var i = 0; i < orbitAnchors.length; i++) {
      var item = orbitAnchors[i];
      var sinceArrival = reducedMotion ? 99 : (t - (cardOriginTime + item.revealAt));
      var popRaw = clamp(sinceArrival / 0.48, 0, 1);
      var popEase = easeOutCubic(popRaw);

      if (popRaw <= 0.001) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        item.el.style.transform = 'translate3d(' + (sW * 0.5).toFixed(1) + 'px, ' + (sH * 0.5).toFixed(1) + 'px, 0) translate(-50%, -50%) scale(0.3)';
        continue;
      }

      item.anchor.position.y = item.baseY;
      item.anchor.getWorldPosition(tmpVec);
      var worldZ = tmpVec.z;
      tmpVec.project(camera);

      var vpPxX = (tmpVec.x * 0.5 + 0.5) * vpW;
      var vpPxY = (-tmpVec.y * 0.5 + 0.5) * vpH;
      var screenX = clamp(vpPxX - offsetLeft, 88, sW - 88);
      var screenY = clamp(vpPxY - offsetTop, 46, sH - 46);

      var depthNorm = clamp((worldZ - robotZ) / 2.1, -1, 1);
      var finalScale = (0.94 + depthNorm * 0.12) * lerp(0.45, 1.0, popEase);
      var isFront = worldZ >= robotZ - 0.12;

      item.el.style.transform =
        'translate3d(' + screenX.toFixed(1) + 'px, ' + screenY.toFixed(1) + 'px, 0) ' +
        'translate(-50%, -50%) scale(' + finalScale.toFixed(3) + ')';
      item.el.style.zIndex = isFront ? '12' : '5';
      item.el.style.opacity = ((isFront ? 1 : 0.80) * popEase).toFixed(3);
      item.el.style.pointerEvents = popRaw > 0.7 ? 'auto' : 'none';
      item.el.classList.toggle('is-back', !isFront);
    }
  };

  var renderFrame = function (dt) {
    elapsed += dt;
    var t = elapsed;

    var storyP = syncStageAnchor();
    var moveT = easeInOutCubic(storyP);
    dragYaw = lerp(dragYaw, targetDragYaw, Math.min(1, dt * 7.5));

    var ringsAppearAt = WALK_DURATION - 0.25;
    var cardsStartAt = WALK_DURATION - 0.15;

    var posX = 0;
    var posY = 0;
    var yaw = -0.16 + dragYaw;
    var torsoPitch = 0;
    var torsoRoll = 0;
    var torsoYaw = 0;
    var crouchY = 0;

    var legLRotX = 0;
    var legRRotX = 0;
    var kneeLRotX = 0;
    var kneeRRotX = 0;

    var waveArmZ = 0.22;
    var waveArmX = 0.12;
    var waveForeZ = 0.22;
    var waveForeX = -0.22;
    var tabArmZ = -0.08;
    var tabArmX = -0.10;
    var tabForeX = 0;
    var tabletScale = 1;

    var ringScale = 1;
    var ringOpacity = 1;
    var floorVis = 1 - easeOutCubic(clamp(storyP * 2.2, 0, 1));

    /* Carrousel infini synchronisé à la poussée de SinaBot */
    var pushActive = storyP > 0.62 && carouselLoopSpan > 0 && !reducedMotion;
    var wantPush = (pushActive && !carouselHovered && !carouselFocused) ? 1 : 0;
    pushSpeedBlend = lerp(pushSpeedBlend, wantPush, Math.min(1, dt * 5.2));
    pushClock += dt * pushSpeedBlend;

    var cycleIdx = Math.floor(pushClock / CYCLE_DUR);
    var u = (pushClock % CYCLE_DUR) / CYCLE_DUR;
    var pushFrac = 0;
    if (u < 0.22) {
      pushFrac = 0.06 * (u / 0.22);
    } else if (u < 0.62) {
      var w = (u - 0.22) / 0.40;
      pushFrac = 0.06 + 0.78 * (w < 0.5 ? 2 * w * w : 1 - Math.pow(-2 * w + 2, 2) / 2);
    } else {
      var w2 = (u - 0.62) / 0.38;
      pushFrac = 0.84 + 0.16 * (1 - Math.pow(1 - w2, 2));
    }

    if (carouselTrack && carouselLoopSpan > 0) {
      var totalDisp = (cycleIdx + pushFrac) * carouselCardStep;
      var wrapDisp = ((totalDisp % carouselLoopSpan) + carouselLoopSpan) % carouselLoopSpan;
      var trackX = -carouselLoopSpan + wrapDisp;
      carouselTrack.style.transform = 'translate3d(' + trackX.toFixed(2) + 'px, 0, 0)';
    }

    var pushEffort = 0;
    if (pushActive) {
      if (u < 0.14) {
        pushEffort = 0;
      } else if (u < 0.42) {
        pushEffort = easeInOutCubic((u - 0.14) / 0.28);
      } else if (u < 0.56) {
        pushEffort = 1;
      } else if (u < 0.92) {
        pushEffort = 1 - easeInOutCubic((u - 0.56) / 0.36);
      }
      pushEffort *= pushSpeedBlend;
    }

    if (!reducedMotion) {
      if (!isMobileMode && t < WALK_DURATION && storyP < 0.12) {
        /* ── PC : ENTRE DE LA DROITE HORS ÉCRAN ET MARCHE JUSQU'À SA PLACE À DROITE ── */
        var wRaw = t / WALK_DURATION;
        var wPos = easeInOutCubic(wRaw);
        posX = walkStartLocalX * (1 - wPos);
        posY = 0;

        var turnBack = easeInOutCubic(clamp((wRaw - 0.78) / 0.22, 0, 1));
        yaw = lerp(-1.08, -0.16, turnBack) + dragYaw;

        var gaitFade = 1 - Math.pow(wRaw, 5);
        var stride = Math.sin(t * 11.2) * gaitFade;
        var strideCos = Math.cos(t * 11.2) * gaitFade;

        legLRotX = stride * 0.56;
        legRRotX = -stride * 0.56;
        kneeLRotX = Math.max(0, strideCos) * 0.32;
        kneeRRotX = Math.max(0, -strideCos) * 0.32;

        waveArmX = -stride * 0.48 + 0.08;
        waveArmZ = 0.22;
        waveForeX = -0.32;
        torsoYaw = stride * 0.09;
        torsoPitch = 0.06 * gaitFade;

        floorContactShadow.position.x = posX;
        floorGlowDisc.position.x = posX;
        floorGoldRing.position.x = posX;
        var stepPulse = 1 + Math.abs(stride) * 0.12;
        floorGoldRing.scale.set(stepPulse, stepPulse, 1);

        trailMat.opacity = 0;
        shockGoldMat.opacity = 0;
        shockCyanMat.opacity = 0;
        sparkMat.opacity = 0;
      } else if (isMobileMode && t < (JUMP_FLIGHT_DUR + JUMP_IMPACT_DUR) && storyP < 0.12) {
        /* ── MOBILE : SAUT DU HAUT + RÉCEPTION PILE À SA PLACE SANS REBOND ── */
        floorContactShadow.position.x = 0;
        floorGlowDisc.position.x = 0;
        floorGoldRing.position.x = 0;

        if (t < JUMP_FLIGHT_DUR) {
          var fRaw = t / JUMP_FLIGHT_DUR;
          posY = jumpStartLocalY * (1 - Math.pow(fRaw, 1.95));

          torsoPitch = lerp(0.18, 0.26, fRaw);
          legLRotX = -0.52;
          legRRotX = -0.44;
          kneeLRotX = 0.65;
          kneeRRotX = 0.55;
          waveArmZ = 2.15;
          waveArmX = -0.25;
          tabArmZ = -0.48;

          var shadowGrow = 0.25 + fRaw * 0.75;
          floorContactShadow.scale.set(shadowGrow, shadowGrow, 1);
          floorShadowMat.opacity = (0.12 + fRaw * 0.36) * floorVis;
          floorGlowDisc.scale.set(shadowGrow, shadowGrow, 1);
          floorGoldRing.scale.set(shadowGrow, shadowGrow, 1);

          var trArr = trailGeo.attributes.position.array;
          for (var ti = 0; ti < trailCount; ti++) {
            trArr[ti * 3] = ((ti % 5) - 2) * 0.18;
            trArr[ti * 3 + 1] = posY + 0.4 + (ti / trailCount) * 1.45;
            trArr[ti * 3 + 2] = (((ti * 3) % 5) - 2) * 0.12 - 0.12;
          }
          trailGeo.attributes.position.needsUpdate = true;
          trailMat.opacity = 0.78 * (1 - fRaw * 0.25);

          shockGoldMat.opacity = 0;
          shockCyanMat.opacity = 0;
          sparkMat.opacity = 0;
        } else {
          var impT = (t - JUMP_FLIGHT_DUR) / JUMP_IMPACT_DUR;
          posY = 0;

          var compress = impT < 0.28
            ? easeOutCubic(impT / 0.28)
            : 1 - easeInOutCubic((impT - 0.28) / 0.72);

          crouchY = -0.24 * compress;
          torsoPitch = 0.22 * compress;
          legLRotX = -0.34 * compress;
          legRRotX = -0.34 * compress;
          kneeLRotX = 0.68 * compress;
          kneeRRotX = 0.68 * compress;
          waveArmZ = lerp(0.85, 0.22, 1 - compress);
          waveArmX = -0.28 * compress;
          tabArmZ = lerp(-0.38, -0.08, 1 - compress);

          camera.position.y = 0.08 - 0.075 * compress;
          camera.lookAt(0, -0.03 * compress, 0);

          floorContactShadow.scale.set(1 + 0.16 * compress, 1 + 0.16 * compress, 1);
          floorShadowMat.opacity = 0.48 * floorVis;
          trailMat.opacity = Math.max(0, 0.5 * (1 - impT * 3.5));

          var waveProg = clamp(impT * 1.15, 0, 1);
          var gScale = 0.4 + easeOutCubic(waveProg) * 2.75;
          shockRingGold.scale.set(gScale, gScale, 1);
          shockGoldMat.opacity = (1 - waveProg) * 0.92 * floorVis;

          var cWave = clamp((impT - 0.06) * 1.25, 0, 1);
          var cScale = 0.35 + easeOutCubic(cWave) * 2.35;
          shockRingCyan.scale.set(cScale, cScale, 1);
          shockCyanMat.opacity = (1 - cWave) * 0.85 * floorVis;

          var spArr = sparkGeo.attributes.position.array;
          var spT = clamp(impT * 1.15, 0, 1);
          for (var sIdx = 0; sIdx < sparkCount; sIdx++) {
            var sv = sparkVel[sIdx];
            spArr[sIdx * 3] = sv.vx * spT;
            spArr[sIdx * 3 + 1] = Math.max(0.02, sv.vy * spT - 1.9 * spT * spT + 0.15);
            spArr[sIdx * 3 + 2] = sv.vz * spT;
          }
          sparkGeo.attributes.position.needsUpdate = true;
          sparkMat.opacity = (1 - spT) * 0.95 * floorVis;
        }
      } else {
        /* ── ÉTAT POSÉ / TRANSITION SCROLL MOBILE VERS EXPERTISES ── */
        camera.position.y = 0.08;
        camera.lookAt(0, 0, 0);
        posX = 0;
        posY = 0;

        floorContactShadow.position.x = 0;
        floorGlowDisc.position.x = 0;
        floorGoldRing.position.x = 0;
        floorContactShadow.scale.set(1, 1, 1);
        floorGlowDisc.scale.set(1, 1, 1);
        floorGoldRing.scale.set(1, 1, 1);

        trailMat.opacity = 0;
        shockGoldMat.opacity = 0;
        shockCyanMat.opacity = 0;
        sparkMat.opacity = 0;

        if (storyP > 0.02) {
          /* Posture de poussée active vers la droite contre la tranche du carrousel */
          var pushPose = clamp((moveT - 0.18) / 0.82, 0, 1);
          tabletScale = lerp(1.0, 0.001, clamp((moveT - 0.10) / 0.42, 0, 1));

          yaw = lerp(-0.16, 1.06, pushPose) + dragYaw * (1 - moveT);
          posX = lerp(-0.08, 0.26, pushEffort) * pushPose;
          torsoPitch = lerp(0.16, 0.34, pushEffort) * pushPose;
          torsoRoll = 0;
          crouchY = (-0.08 + 0.05 * Math.sin(pushEffort * Math.PI)) * pushPose;

          legLRotX = (-0.28 - pushEffort * 0.24) * pushPose;
          legRRotX = (0.24 + pushEffort * 0.32) * pushPose;
          kneeLRotX = (0.36 + pushEffort * 0.18) * pushPose;
          kneeRRotX = (0.16 + pushEffort * 0.16) * pushPose;

          waveArmX = lerp(0.10, lerp(-0.82, -1.52, pushEffort), pushPose);
          waveArmZ = lerp(0.20, lerp(-0.12, -0.06, pushEffort), pushPose);
          waveForeX = lerp(-0.20, lerp(-1.12, -0.18, pushEffort), pushPose);
          waveForeZ = lerp(0.22, -0.05, pushPose);

          tabArmX = lerp(-0.10, lerp(-0.35, -1.42, pushEffort), pushPose);
          tabArmZ = lerp(-0.08, 0.06, pushPose);
          tabForeX = lerp(0, lerp(0.18, 1.24, pushEffort), pushPose);
        } else {
          var arrivedElapsed = t - WALK_DURATION;
          var welcomeWave = !isMobileMode && arrivedElapsed >= 0 && arrivedElapsed < 1.9;
          waveBurstTimer -= dt;
          var waveStrength = (waveBurstTimer > 0 || welcomeWave) ? 1 : 0;

          waveArmZ = lerp(0.20, 2.02 + Math.sin(t * 6.4) * 0.22, waveStrength);
          waveArmX = lerp(0.10, -0.32, waveStrength);
          waveForeZ = lerp(0.22, 0.52 + Math.sin(t * 6.4 + 0.5) * 0.30, waveStrength);
          waveForeX = waveStrength ? -0.35 : -0.20;
        }
      }
    }

    /* Opacité du sol studio (disparaît proprement sur l'écran clair Expertises) */
    gridHelper.material.opacity = 0.16 * floorVis;
    floorShadowMat.opacity = 0.48 * floorVis;
    floorCyanDiscMat.opacity = 0.16 * floorVis;
    floorGoldRingMat.opacity = 0.38 * floorVis;

    robotRoot.position.set(posX, posY, 0);
    robotRoot.rotation.y = yaw;
    torsoGroup.position.y = crouchY;
    torsoGroup.rotation.set(torsoPitch, torsoYaw, torsoRoll);

    legs[0].pivot.rotation.x = legLRotX;
    legs[1].pivot.rotation.x = legRRotX;
    legs[0].knee.rotation.x = kneeLRotX;
    legs[1].knee.rotation.x = kneeRRotX;

    waveShoulder.rotation.z = lerp(waveShoulder.rotation.z, waveArmZ, Math.min(1, dt * 11));
    waveShoulder.rotation.x = lerp(waveShoulder.rotation.x, waveArmX, Math.min(1, dt * 11));
    waveElbow.rotation.z = lerp(waveElbow.rotation.z, waveForeZ, Math.min(1, dt * 11));
    waveElbow.rotation.x = lerp(waveElbow.rotation.x, waveForeX, Math.min(1, dt * 11));

    tabShoulder.rotation.z = lerp(tabShoulder.rotation.z, tabArmZ, Math.min(1, dt * 11));
    tabShoulder.rotation.x = lerp(tabShoulder.rotation.x, tabArmX, Math.min(1, dt * 11));
    tabElbow.rotation.x = lerp(tabElbow.rotation.x, tabForeX, Math.min(1, dt * 11));
    tabletGroup.scale.setScalar(tabletScale);

    /* ── Regard : suit le curseur quand proche de SinaBot ── */
    headGroup.getWorldPosition(tmpHeadVec);
    tmpHeadVec.project(camera);
    var headClientX = vpRect.left + (tmpHeadVec.x * 0.5 + 0.5) * vpW;
    var headClientY = vpRect.top + (-tmpHeadVec.y * 0.5 + 0.5) * vpH;

    var nearRadius = isMobileMode ? 210 : 340;
    var targetLX = 0;
    var targetLY = 0;
    var targetNear = 0;

    if (hasPointer && !reducedMotion) {
      var dxP = lastPointerClientX - headClientX;
      var dyP = lastPointerClientY - headClientY;
      var distP = Math.sqrt(dxP * dxP + dyP * dyP);
      if (distP < nearRadius) {
        targetNear = Math.pow(1 - distP / nearRadius, 0.45);
        targetLX = clamp(dxP / 170, -1, 1);
        targetLY = clamp(-dyP / 140, -0.85, 0.85);
      }
    }

    smoothNearWeight = lerp(smoothNearWeight, targetNear, Math.min(1, dt * 5.5));
    smoothLookX = lerp(smoothLookX, targetLX * smoothNearWeight, Math.min(1, dt * 7.5));
    smoothLookY = lerp(smoothLookY, targetLY * smoothNearWeight, Math.min(1, dt * 7.5));

    var lookEnabled = (isMobileMode ? t > JUMP_FLIGHT_DUR : t > WALK_DURATION * 0.85) ? 1 : 0.25;
    headGroup.rotation.y = smoothLookX * 0.62 * lookEnabled;
    headGroup.rotation.x = -smoothLookY * 0.46 * lookEnabled;
    headGroup.rotation.z = -smoothLookX * 0.12 * lookEnabled;

    faceGroup.position.x = clamp(smoothLookX * 0.08 * lookEnabled, -0.07, 0.07);
    faceGroup.position.y = -0.02 + clamp(smoothLookY * 0.05 * lookEnabled, -0.045, 0.045);

    blinkTimer -= dt;
    if (blinkTimer <= 0) {
      var cyclePos = -blinkTimer;
      if (cyclePos < 0.15) {
        blinkValue = Math.max(0.08, Math.abs(Math.cos((cyclePos / 0.15) * Math.PI)));
      } else {
        blinkValue = 1;
        blinkTimer = 2.8 + (Math.sin(t * 2.7) + 1) * 1.1;
      }
    } else {
      blinkValue = 1;
    }
    leftEyeGroup.scale.y = blinkValue;
    rightEyeGroup.scale.y = blinkValue;

    tabletGroup.rotation.y = 0.28 + smoothLookX * 0.12;
    tabletLight.intensity = (2.0 + Math.sin(t * 3.0) * 0.3) * tabletScale;
    for (var k = 0; k < holoBars.length; k++) {
      var hb = holoBars[k];
      var sVal = 0.72 + Math.sin(t * 2.6 + hb.phase) * 0.34;
      hb.mesh.scale.y = sVal;
      hb.mesh.position.y = -0.02 + (hb.baseH * sVal) * 0.5;
    }

    if (orbitTiltGroup.visible) {
      orbitTiltGroup.scale.setScalar(ringScale);
      goldOrbitMat.opacity = 0.68 * ringOpacity;
      cyanOrbitMat.opacity = 0.36 * ringOpacity;
      pMat.opacity = 0.72 * ringOpacity;

      if (!orbitPaused && ringOpacity > 0.05) {
        orbitAngle += dt * 0.24;
      }
      cardOrbitSpinner.rotation.y = orbitAngle + dragYaw * 0.45;
      cyanOrbitRing.rotation.z = t * 0.15;

      var posArr = pGeo.attributes.position.array;
      for (var pIdx = 0; pIdx < particleCount; pIdx++) {
        var pb = pBase[pIdx];
        posArr[pIdx * 3 + 1] = pb.y + Math.sin(t * pb.speed + pb.phase) * 0.14;
      }
      pGeo.attributes.position.needsUpdate = true;
      particles.rotation.y = t * 0.08 + dragYaw * 0.3;
    }

    stageGroup.rotation.y = isMobileMode ? 0 : dragYaw * 0.22 * (1 - moveT);

    renderer.render(scene, camera);
    if (orbitTiltGroup.visible) {
      updateProjectedCards(t, cardsStartAt);
    }
  };

  renderFrame(0.016);
  storyWrap.classList.add('is-webgl-ready');
  hero.classList.add('is-webgl-ready');

  var tick = function () {
    if (!isInViewport || document.hidden || reducedMotion) {
      rafId = null;
      return;
    }
    var dt = Math.min(clock.getDelta(), 0.05);
    renderFrame(dt);
    rafId = window.requestAnimationFrame(tick);
  };

  var startLoop = function () {
    if (reducedMotion || document.hidden || !isInViewport) return;
    if (rafId === null) {
      clock.getDelta();
      rafId = window.requestAnimationFrame(tick);
    }
  };

  var stopLoop = function () {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  if (typeof IntersectionObserver !== 'undefined') {
    var io = new IntersectionObserver(function (entries) {
      isInViewport = entries[0] ? entries[0].isIntersecting : true;
      if (isInViewport) startLoop();
      else stopLoop();
    }, { threshold: 0.02 });
    io.observe(storyWrap);
  }

  startLoop();
}());
