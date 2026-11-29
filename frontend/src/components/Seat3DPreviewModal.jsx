import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  X,
  RotateCcw,
  Eye,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
} from 'lucide-react';

export default function Seat3DPreviewModal({
  show,
  movie,
  seat,
  allSeats = [],
  matrix,
  onClose,
  onSelectSeat,
}) {
  const mountRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const animFrameIdRef = useRef(null);

  // Interaction state
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const cameraRotationRef = useRef({ yaw: 0, pitch: 0 });
  const [houseLights, setHouseLights] = useState(true); // Default to lit so user immediately sees theater
  const houseLightsRef = useRef(true);
  const [currentSeat, setCurrentSeat] = useState(seat);

  // Sync internal seat state when prop changes
  useEffect(() => {
    if (seat) setCurrentSeat(seat);
  }, [seat]);

  // Derive seat row index and col index
  const rowLabels = matrix?.rows?.filter((r) => !r.isWalkway).map((r) => r.rowLabel) || [
    'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K'
  ];
  const currentRowIdx = Math.max(0, rowLabels.indexOf(currentSeat?.seatRow || 'E'));
  const totalRows = Math.max(1, rowLabels.length);

  // Current row seats to navigate left/right
  const seatsInCurrentRow = allSeats
    .filter((s) => s.seatRow === currentSeat?.seatRow)
    .sort((a, b) => Number(a.seatNumber) - Number(b.seatNumber));

  const currentSeatNum = Number(currentSeat?.seatNumber || 8);
  const totalColsInRow = Math.max(1, seatsInCurrentRow.length || 18);
  const currentColIdx = seatsInCurrentRow.findIndex(
    (s) => Number(s.seatNumber) === currentSeatNum
  ) >= 0
    ? seatsInCurrentRow.findIndex((s) => Number(s.seatNumber) === currentSeatNum)
    : Math.floor(totalColsInRow / 2);

  // Compute Sightline Metrics
  const centerColIdx = (totalColsInRow - 1) / 2;
  const colOffsetFromCenter = Math.abs(currentColIdx - centerColIdx);
  const angleDegrees = Math.round(
    Math.atan2(colOffsetFromCenter * 0.95, (currentRowIdx + 3) * 1.5) * (180 / Math.PI)
  );
  const distanceMeters = (7 + currentRowIdx * 1.5).toFixed(1);

  let viewingCategory = 'Optimal Reference Sightline';
  let viewingBadgeColor = '#10b981'; // Green
  let viewingDescription =
    'Centered THX/IMAX sweet spot. Direct stereo imaging and optimal 40° field of view without neck strain.';

  if (currentRowIdx <= 1) {
    viewingCategory = 'Extreme Front Immersive';
    viewingBadgeColor = '#f59e0b'; // Amber
    viewingDescription =
      'Massive screen scale filling 100% peripheral vision with an upward neck angle of ~18°. Best for action enthusiasts!';
  } else if (currentRowIdx >= totalRows - 2) {
    viewingCategory = 'Elevated Panoramic Lounge';
    viewingBadgeColor = '#818cf8'; // Indigo
    viewingDescription =
      'Elevated stadium vantage looking gently down across the auditorium. Relaxed posture and zero obstruction.';
  } else if (angleDegrees > 18) {
    viewingCategory = 'Side Wing Perspective';
    viewingBadgeColor = '#fbbf24'; // Yellow
    viewingDescription =
      'Slight off-axis angle toward the screen center (~' +
      angleDegrees +
      '°). Screen curvature ensures complete visibility.';
  }

  const toggleHouseLights = () => {
    setHouseLights((prev) => {
      const next = !prev;
      houseLightsRef.current = next;
      return next;
    });
  };

  const resetCamera = () => {
    cameraRotationRef.current = { yaw: 0, pitch: 0 };
    if (cameraRef.current) {
      updateCameraPosition(currentRowIdx, currentColIdx, totalColsInRow);
    }
  };

  const updateCameraPosition = (rowIdx, colIdx, totalCols) => {
    if (!cameraRef.current) return;
    const seatWidth = 0.95;
    const rowSpacing = 1.45;
    const stepElevation = 0.42;
    const eyeHeight = 1.35;
    const baseDist = 6.5;

    const x = (colIdx - (totalCols - 1) / 2) * seatWidth;
    const y = rowIdx * stepElevation + eyeHeight;
    const z = baseDist + rowIdx * rowSpacing;

    cameraRef.current.position.set(x, y, z);
    cameraRotationRef.current = { yaw: 0, pitch: -0.04 };
    applyCameraRotation();
  };

  const applyCameraRotation = () => {
    if (!cameraRef.current) return;
    const euler = new THREE.Euler(
      cameraRotationRef.current.pitch,
      cameraRotationRef.current.yaw,
      0,
      'YXZ'
    );
    cameraRef.current.quaternion.setFromEuler(euler);
  };

  const handlePrevSeat = () => {
    const idx = seatsInCurrentRow.findIndex((s) => s.seatId === currentSeat?.seatId);
    if (idx > 0) {
      const target = seatsInCurrentRow[idx - 1];
      setCurrentSeat(target);
      onSelectSeat?.(target);
    }
  };

  const handleNextSeat = () => {
    const idx = seatsInCurrentRow.findIndex((s) => s.seatId === currentSeat?.seatId);
    if (idx >= 0 && idx < seatsInCurrentRow.length - 1) {
      const target = seatsInCurrentRow[idx + 1];
      setCurrentSeat(target);
      onSelectSeat?.(target);
    }
  };

  const handlePrevRow = () => {
    if (currentRowIdx > 0) {
      const targetRowLabel = rowLabels[currentRowIdx - 1];
      const match =
        allSeats.find(
          (s) => s.seatRow === targetRowLabel && Number(s.seatNumber) === currentSeatNum
        ) || allSeats.find((s) => s.seatRow === targetRowLabel);
      if (match) {
        setCurrentSeat(match);
        onSelectSeat?.(match);
      }
    }
  };

  const handleNextRow = () => {
    if (currentRowIdx < totalRows - 1) {
      const targetRowLabel = rowLabels[currentRowIdx + 1];
      const match =
        allSeats.find(
          (s) => s.seatRow === targetRowLabel && Number(s.seatNumber) === currentSeatNum
        ) || allSeats.find((s) => s.seatRow === targetRowLabel);
      if (match) {
        setCurrentSeat(match);
        onSelectSeat?.(match);
      }
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // 1. SCENE
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0e121d); // Deep cinema navy, not pitch black

    // 2. CAMERA
    const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 80);
    cameraRef.current = camera;
    updateCameraPosition(currentRowIdx, currentColIdx, totalColsInRow);

    // 3. RENDERER
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. BRIGHT, VIBRANT LIGHTING
    // Ambient light so shadows are soft and seats/rows are clearly visible
    const ambientLight = new THREE.AmbientLight(0x8da2c0, 1.8);
    scene.add(ambientLight);

    // Screen projector key light shining from the screen into the room
    const projectorLight = new THREE.DirectionalLight(0xfff1dc, 2.8);
    projectorLight.position.set(0, 5, 1);
    projectorLight.target.position.set(0, 2, 14);
    scene.add(projectorLight);
    scene.add(projectorLight.target);

    // Warm ceiling downlights
    const houseLight = new THREE.PointLight(0xffdfa9, 3.2, 35, 1.0);
    houseLight.position.set(0, 9, 10);
    scene.add(houseLight);

    // Side wall ambient sconces
    [-9.5, 9.5].forEach((xSide) => {
      for (let zPos = 4; zPos <= 22; zPos += 4.5) {
        const sconce = new THREE.PointLight(0x38bdf8, 1.2, 8, 1.5);
        sconce.position.set(xSide, 4.5, zPos);
        scene.add(sconce);

        const fixture = new THREE.Mesh(
          new THREE.BoxGeometry(0.15, 0.6, 0.2),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        fixture.position.set(xSide, 4.5, zPos);
        scene.add(fixture);
      }
    });

    // 5. CURVED CINEMA SCREEN (Constructed with DoubleSide & bright Canvas Texture)
    const screenWidth = 22;
    const screenHeight = 9.2;
    const screenSegments = 40;
    const screenCurveRadius = 24;

    // Generate curved screen geometry
    const screenGeo = new THREE.PlaneGeometry(screenWidth, screenHeight, screenSegments, 1);
    const pos = screenGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      // Curve edges forward toward viewer
      const zOffset = (x * x) / (2 * screenCurveRadius);
      pos.setZ(i, -zOffset);
    }
    screenGeo.computeVertexNormals();

    // Screen Canvas Texture
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const drawScreen = () => {
      // Vivid cinematic gradient backdrop
      const grad = ctx.createLinearGradient(0, 0, 1024, 512);
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.3, '#3b0764');
      grad.addColorStop(0.7, '#1e3a8a');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 512);

      // Glowing spotlight aura
      const radial = ctx.createRadialGradient(512, 256, 40, 512, 256, 460);
      radial.addColorStop(0, 'rgba(234, 179, 8, 0.6)');
      radial.addColorStop(0.5, 'rgba(56, 189, 248, 0.35)');
      radial.addColorStop(1, 'rgba(0, 0, 0, 0.4)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, 1024, 512);

      // Top format badge
      ctx.fillStyle = '#b88d5e';
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✦ TRIO CINEMAS • 4K DUAL LASER PROJECTION • DOLBY ATMOS 7.1 ✦', 512, 60);

      // Main Movie Title
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 50px sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 18;
      ctx.fillText(movie?.title || 'NOW SHOWING BLOCKBUSTER', 512, 220);

      // Details Subtitle
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(`${show?.screenName || 'SCREEN 1 - AUDITORIUM'} • ${show?.showTime || '7:30 PM'}`, 512, 275);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 22px sans-serif';
      ctx.fillText(`${movie?.genre || 'Action / Drama'} • Duration: ${movie?.duration || '165 min'}`, 512, 320);

      // Bottom bar
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(0, 440, 1024, 72);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('● SCREEN LIVE • EYE-LEVEL SIGHTLINE ACTIVE', 512, 485);
    };

    drawScreen();

    const screenTexture = new THREE.CanvasTexture(canvas);
    screenTexture.needsUpdate = true;

    // Load poster image if present
    if (movie?.posterUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          ctx.drawImage(img, 60, 90, 220, 310);
          ctx.strokeStyle = '#b88d5e';
          ctx.lineWidth = 4;
          ctx.strokeRect(60, 90, 220, 310);
          screenTexture.needsUpdate = true;
        } catch {
          // ignore CORS canvas taint
        }
      };
      img.src = movie.posterUrl;
    }

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTexture,
      side: THREE.DoubleSide,
    });

    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 5.2, 0);
    scene.add(screenMesh);

    // Screen frame border
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1f2438, roughness: 0.5 });
    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(screenWidth + 0.4, 0.35, 0.5), frameMat);
    topFrame.position.set(0, 9.9, 0);
    scene.add(topFrame);

    const bottomFrame = new THREE.Mesh(new THREE.BoxGeometry(screenWidth + 0.4, 0.35, 0.5), frameMat);
    bottomFrame.position.set(0, 0.5, 0);
    scene.add(bottomFrame);

    // 6. AUDITORIUM WALLS, CEILING & FLOOR
    // Left & Right Walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x151928, roughness: 0.8 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 14, 30), wallMat);
    leftWall.position.set(-10, 6, 12);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 14, 30), wallMat);
    rightWall.position.set(10, 6, 12);
    scene.add(rightWall);

    // Ceiling
    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.3, 30),
      new THREE.MeshStandardMaterial({ color: 0x0f121d, roughness: 0.9 })
    );
    ceiling.position.set(0, 13, 12);
    scene.add(ceiling);

    // 7. TIERED STADIUM SEATING & VELVET CHAIRS
    const seatWidth = 0.95;
    const rowSpacing = 1.45;
    const stepElevation = 0.42;
    const baseDist = 6.5;

    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x1a1e2e, roughness: 0.85 });
    const aisleRunnerMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });

    for (let r = 0; r < totalRows; r++) {
      const stepWidth = 19;
      const stepDepth = rowSpacing;
      const stepHeight = stepElevation;
      const stepY = r * stepElevation;
      const stepZ = baseDist + r * rowSpacing;

      // Concrete Tier Platform
      const stepMesh = new THREE.Mesh(
        new THREE.BoxGeometry(stepWidth, stepHeight, stepDepth),
        carpetMat
      );
      stepMesh.position.set(0, stepY + stepHeight / 2 - 0.05, stepZ);
      scene.add(stepMesh);

      // Aisle glowing runner strip
      const leftRunner = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.05, stepDepth),
        aisleRunnerMat
      );
      leftRunner.position.set(-8.2, stepY + stepHeight + 0.01, stepZ);
      scene.add(leftRunner);

      const rightRunner = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.05, stepDepth),
        aisleRunnerMat
      );
      rightRunner.position.set(8.2, stepY + stepHeight + 0.01, stepZ);
      scene.add(rightRunner);

      // CHAIRS IN THIS ROW
      const seatsCount = 18;
      for (let c = 0; c < seatsCount; c++) {
        // Leave aisles open
        if (c === 3 || c === 14) continue;

        const chairX = (c - (seatsCount - 1) / 2) * seatWidth;
        const chairY = stepY + stepHeight;
        const chairZ = stepZ;

        const isCurrentActiveSeat = r === currentRowIdx && c === currentColIdx;

        // Seat color: Emerald for current seat, Gold for VIP back rows, Deep Cinema Red for standard
        let chairColor = 0xb91c1c; // Deep Cinema Velvet Red
        if (r >= totalRows - 2) chairColor = 0xd97706; // Amber/Gold VIP
        if (isCurrentActiveSeat) chairColor = 0x10b981; // Neon Emerald Active

        const chairMat = new THREE.MeshStandardMaterial({
          color: chairColor,
          roughness: isCurrentActiveSeat ? 0.2 : 0.6,
          emissive: isCurrentActiveSeat ? new THREE.Color(0x10b981) : new THREE.Color(0x000000),
          emissiveIntensity: isCurrentActiveSeat ? 0.8 : 0,
        });

        // Cushion
        const chair = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.6), chairMat);
        chair.position.set(chairX, chairY + 0.26, chairZ);
        scene.add(chair);

        // Backrest
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.75, 0.16), chairMat);
        back.position.set(chairX, chairY + 0.66, chairZ + 0.22);
        scene.add(back);

        // Headrest
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.24, 0.18), chairMat);
        head.position.set(chairX, chairY + 1.1, chairZ + 0.22);
        scene.add(head);

        // Armrests
        const armMat = new THREE.MeshStandardMaterial({ color: 0x181c2a, roughness: 0.7 });
        const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.36, 0.5), armMat);
        leftArm.position.set(chairX - 0.38, chairY + 0.42, chairZ);
        scene.add(leftArm);

        const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.36, 0.5), armMat);
        rightArm.position.set(chairX + 0.38, chairY + 0.42, chairZ);
        scene.add(rightArm);
      }
    }

    // 8. ANIMATION LOOP
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      // House lights toggle smooth fade
      const targetIntensity = houseLightsRef.current ? 3.2 : 0.6;
      houseLight.intensity += (targetIntensity - houseLight.intensity) * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    // 9. MOUSE / TOUCH LOOK-AROUND
    const onMouseDown = (e) => {
      isDraggingRef.current = true;
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e) => {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - previousMousePositionRef.current.x;
      const deltaY = e.clientY - previousMousePositionRef.current.y;

      const sensitivity = 0.0035;
      cameraRotationRef.current.yaw -= deltaX * sensitivity;
      cameraRotationRef.current.pitch -= deltaY * sensitivity;

      cameraRotationRef.current.pitch = Math.max(-0.55, Math.min(0.65, cameraRotationRef.current.pitch));
      cameraRotationRef.current.yaw = Math.max(-1.3, Math.min(1.3, cameraRotationRef.current.yaw));

      applyCameraRotation();
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      window.removeEventListener('resize', handleResize);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);

      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  useEffect(() => {
    if (cameraRef.current) {
      updateCameraPosition(currentRowIdx, currentColIdx, totalColsInRow);
    }
  }, [currentSeat?.seatId, currentRowIdx, currentColIdx, totalColsInRow]);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        backgroundColor: 'rgba(3, 5, 10, 0.94)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '1240px',
          height: '90vh',
          maxHeight: '850px',
          backgroundColor: '#0a0d16',
          borderRadius: '16px',
          border: '1px solid rgba(184, 141, 94, 0.35)',
          boxShadow: '0 25px 65px -12px rgba(0, 0, 0, 0.8), 0 0 35px rgba(184, 141, 94, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* HEADER BAR */}
        <div
          style={{
            padding: '1rem 1.5rem',
            backgroundColor: '#0d111d',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: 'rgba(184, 141, 94, 0.18)',
                border: '1px solid #b88d5e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#b88d5e',
              }}
            >
              <Eye size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h3
                  style={{
                    fontSize: '1.08rem',
                    fontWeight: 800,
                    color: 'var(--foreground)',
                    margin: 0,
                    letterSpacing: '-0.02em',
                  }}
                >
                  3D Sightline Simulator &bull; Seat{' '}
                  <span style={{ color: '#10b981' }}>
                    {currentSeat?.seatRow}
                    {currentSeat?.seatNumber}
                  </span>
                </h3>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '20px',
                    backgroundColor: 'rgba(184, 141, 94, 0.16)',
                    color: '#d4c4a1',
                    border: '1px solid rgba(184, 141, 94, 0.35)',
                    textTransform: 'uppercase',
                  }}
                >
                  {currentSeat?.seatType || 'PRIME'} TIER
                </span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', marginTop: '2px' }}>
                {movie?.title} &bull; {show?.screenName || 'Auditorium 1 (Dolby Atmos)'}
              </div>
            </div>
          </div>

          {/* CONTROLS */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={resetCamera}
              className="btn btn-secondary button-xsm"
              title="Reset view straight ahead"
              style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', padding: '6px 10px' }}
            >
              <RotateCcw size={13} />
              Reset View
            </button>

            <button
              type="button"
              onClick={toggleHouseLights}
              className="btn btn-secondary button-xsm"
              title="Toggle Auditorium House Lights"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.75rem',
                padding: '6px 10px',
                color: houseLights ? '#fbbf24' : 'var(--muted-foreground)',
              }}
            >
              {houseLights ? <Sun size={13} color="#fbbf24" /> : <Moon size={13} />}
              {houseLights ? 'House Lights On' : 'Cinema Dark'}
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border)',
                color: 'var(--muted-foreground)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-label="Close 3D View"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 3D WEBGL VIEWPORT */}
        <div
          ref={mountRef}
          style={{
            flex: 1,
            position: 'relative',
            cursor: 'grab',
            overflow: 'hidden',
          }}
          onMouseDown={(e) => {
            e.currentTarget.style.cursor = 'grabbing';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.cursor = 'grab';
          }}
        >
          {/* FLOATING INSTRUCTION OVERLAY */}
          <div
            style={{
              position: 'absolute',
              top: '1rem',
              left: '1rem',
              zIndex: 5,
              background: 'rgba(10, 13, 22, 0.85)',
              backdropFilter: 'blur(10px)',
              padding: '6px 12px',
              borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              fontSize: '0.75rem',
              color: '#cbd5e1',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              pointerEvents: 'none',
              boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
            }}
          >
            <Compass size={14} color="#38bdf8" />
            <span>Click &amp; drag anywhere to look around the auditorium</span>
          </div>

          {/* SIGHTLINE METRICS HUD */}
          <div
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              zIndex: 5,
              background: 'rgba(10, 13, 22, 0.88)',
              backdropFilter: 'blur(12px)',
              padding: '12px 16px',
              borderRadius: '12px',
              border: `1px solid ${viewingBadgeColor}55`,
              maxWidth: '300px',
              boxShadow: `0 8px 24px rgba(0,0,0,0.6), 0 0 16px ${viewingBadgeColor}22`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: viewingBadgeColor,
                  boxShadow: `0 0 8px ${viewingBadgeColor}`,
                }}
              />
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: viewingBadgeColor, letterSpacing: '0.04em' }}>
                {viewingCategory}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.72rem', color: '#cbd5e1', lineHeight: 1.45 }}>
              {viewingDescription}
            </p>

            <div
              style={{
                marginTop: '10px',
                paddingTop: '8px',
                borderTop: '1px solid rgba(255,255,255,0.08)',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                fontSize: '0.7rem',
              }}
            >
              <div>
                <span style={{ color: 'var(--muted-foreground)' }}>Screen Dist:</span>{' '}
                <strong style={{ color: '#f8fafc' }}>{distanceMeters} m</strong>
              </div>
              <div>
                <span style={{ color: 'var(--muted-foreground)' }}>Off-Axis:</span>{' '}
                <strong style={{ color: '#f8fafc' }}>{angleDegrees}°</strong>
              </div>
            </div>
          </div>

          {/* BOTTOM LEFT VIGNETTE */}
          <div
            style={{
              position: 'absolute',
              bottom: '1rem',
              left: '1rem',
              zIndex: 5,
              background: 'rgba(10, 13, 22, 0.85)',
              backdropFilter: 'blur(10px)',
              padding: '8px 14px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              fontSize: '0.72rem',
              color: 'var(--muted-foreground)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Film size={13} color="#b88d5e" />
              <span>4K Laser Screen</span>
            </div>
            <span>&bull;</span>
            <div style={{ color: '#10b981', fontWeight: 700 }}>
              Live Seat: {currentSeat?.seatRow}{currentSeat?.seatNumber}
            </div>
          </div>
        </div>

        {/* BOTTOM SEAT SWITCHER FOOTER BAR */}
        <div
          style={{
            padding: '0.85rem 1.5rem',
            backgroundColor: '#0d111d',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button
                type="button"
                onClick={handlePrevRow}
                disabled={currentRowIdx === 0}
                className="btn btn-secondary button-xsm"
                style={{ padding: '5px 8px', fontSize: '0.72rem' }}
                title="Move one row closer to screen"
              >
                <ChevronLeft size={13} /> Row Down
              </button>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  color: 'var(--foreground)',
                  padding: '4px 10px',
                  background: 'rgba(255,255,255,0.04)',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                }}
              >
                Row {currentSeat?.seatRow}
              </span>
              <button
                type="button"
                onClick={handleNextRow}
                disabled={currentRowIdx === totalRows - 1}
                className="btn btn-secondary button-xsm"
                style={{ padding: '5px 8px', fontSize: '0.72rem' }}
                title="Move one row higher"
              >
                Row Up <ChevronRight size={13} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button
                type="button"
                onClick={handlePrevSeat}
                disabled={seatsInCurrentRow.findIndex((s) => s.seatId === currentSeat?.seatId) <= 0}
                className="btn btn-secondary button-xsm"
                style={{ padding: '5px 8px', fontSize: '0.72rem' }}
                title="Move one seat left"
              >
                <ChevronLeft size={13} /> Left
              </button>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  color: '#10b981',
                  padding: '4px 10px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  borderRadius: '6px',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                }}
              >
                Seat #{currentSeat?.seatNumber}
              </span>
              <button
                type="button"
                onClick={handleNextSeat}
                disabled={
                  seatsInCurrentRow.findIndex((s) => s.seatId === currentSeat?.seatId) >=
                  seatsInCurrentRow.length - 1
                }
                className="btn btn-secondary button-xsm"
                style={{ padding: '5px 8px', fontSize: '0.72rem' }}
                title="Move one seat right"
              >
                Right <ChevronRight size={13} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
              Price:{' '}
              <strong style={{ color: 'var(--foreground)', fontSize: '0.9rem' }}>
                ₹{currentSeat?.price || 250}
              </strong>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-primary button-sm"
              style={{
                backgroundColor: '#b88d5e',
                color: '#000000',
                fontWeight: 800,
                fontSize: '0.8rem',
                padding: '7px 16px',
              }}
            >
              Select &amp; Return to Seat Map
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
