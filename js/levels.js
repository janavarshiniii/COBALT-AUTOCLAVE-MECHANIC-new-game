const LEVELS = [
  {
    id: "abandoned-mine",
    name: "THE ABANDONED MINE",
    sector: "SECTOR 01",
    subtitle: "Restore power and activate Autoclave One",
    accent: "#00e5ff",
    sky: "#0a1726",
    ground: "#334453",
    spawn: { x: 90, y: 620 },
    objectives: [
      { id: "power-cell", label: "Collect the missing power cell", target: 1, count: 0 },
      { id: "generator", label: "Install cell and activate generator", target: 1, count: 0 },
      { id: "valve-a", label: "Open Steam Valve A", target: 1, count: 0 },
      { id: "valve-b", label: "Open Steam Valve B", target: 1, count: 0 },
      { id: "tray", label: "Sterilize the sealed cobalt tray", target: 1, count: 0 },
      { id: "exit", label: "Reach the exit door", target: 1, count: 0 }
    ],
    platforms: [
      [0, 660, 1280, 60],
      [170, 565, 210, 24],
      [470, 500, 190, 24],
      [760, 575, 170, 24],
      [1020, 505, 260, 24]
    ],
    collectibles: [
      { id: "power-cell", x: 535, y: 455, collected: false }
    ],
    interactables: [
      { id: "generator", x: 210, y: 533, w: 70, h: 32, label: "Install cell & activate", active: false, requires: "power-cell" },
      { id: "valve-a", x: 470, y: 468, w: 46, h: 36, label: "Open Valve A", active: false, requires: "generator" },
      { id: "valve-b", x: 820, y: 543, w: 46, h: 36, label: "Open Valve B", active: false, requires: "valve-a" },
      { id: "tray", x: 1080, y: 473, w: 84, h: 32, label: "Sterilize cobalt tray", active: false, requires: "valve-b" },
      { id: "exit", x: 1190, y: 473, w: 58, h: 32, label: "Exit the mine", active: false, requires: "tray" }
    ],
    hazards: [{ x: 690, y: 640, w: 90, h: 20, kind: "steam" }]
  },
  {
    id: "pressure-facility",
    name: "THE PRESSURE CONTROL FACILITY",
    sector: "SECTOR 02",
    subtitle: "Route steam and activate three processing chambers",
    accent: "#f58220",
    sky: "#19172a",
    ground: "#42444e",
    spawn: { x: 70, y: 620 },
    objectives: [
      { id: "switch-a", label: "Activate Pressure Switch 1", target: 1, count: 0 },
      { id: "switch-b", label: "Activate Pressure Switch 2", target: 1, count: 0 },
      { id: "switch-c", label: "Activate Pressure Switch 3", target: 1, count: 0 },
      { id: "pipe-route", label: "Complete the pipe-routing puzzle", target: 1, count: 0 },
      { id: "repair-a", label: "Repair Leak A", target: 1, count: 0 },
      { id: "repair-b", label: "Repair Leak B", target: 1, count: 0 },
      { id: "repair-c", label: "Repair Leak C", target: 1, count: 0 },
      { id: "tray-a", label: "Sterilize Chamber 1 tray", target: 1, count: 0 },
      { id: "tray-b", label: "Sterilize Chamber 2 tray", target: 1, count: 0 },
      { id: "tray-c", label: "Sterilize Chamber 3 tray", target: 1, count: 0 },
      { id: "door", label: "Unlock the final security door", target: 1, count: 0 }
    ],
    platforms: [
      [0, 660, 1280, 60],
      [130, 540, 170, 24],
      [390, 510, 180, 24],
      [650, 540, 170, 24],
      [890, 500, 180, 24],
      [1080, 420, 200, 24]
    ],
    collectibles: [],
    interactables: [
      { id: "switch-a", x: 190, y: 508, w: 48, h: 32, label: "Activate Switch 1", active: false },
      { id: "switch-b", x: 455, y: 478, w: 48, h: 32, label: "Activate Switch 2", active: false, requires: "switch-a" },
      { id: "switch-c", x: 955, y: 468, w: 48, h: 32, label: "Activate Switch 3", active: false, requires: "switch-b" },
      { id: "pipe-route", x: 705, y: 508, w: 62, h: 32, label: "Open pipe-routing console", active: false, requires: "switch-c" },
      { id: "repair-a", x: 300, y: 628, w: 50, h: 32, label: "Repair Leak A", active: false, requires: "pipe-route" },
      { id: "repair-b", x: 690, y: 628, w: 50, h: 32, label: "Repair Leak B", active: false, requires: "repair-a" },
      { id: "repair-c", x: 1030, y: 628, w: 50, h: 32, label: "Repair Leak C", active: false, requires: "repair-b" },
      { id: "tray-a", x: 250, y: 508, w: 70, h: 32, label: "Sterilize Tray 1", active: false, requires: "repair-c" },
      { id: "tray-b", x: 620, y: 508, w: 70, h: 32, label: "Sterilize Tray 2", active: false, requires: "tray-a" },
      { id: "tray-c", x: 1120, y: 388, w: 70, h: 32, label: "Sterilize Tray 3", active: false, requires: "tray-b" },
      { id: "door", x: 1190, y: 388, w: 58, h: 32, label: "Unlock security door", active: false, requires: "tray-c" }
    ],
    hazards: [
      { x: 340, y: 640, w: 110, h: 20, kind: "steam" },
      { x: 580, y: 640, w: 110, h: 20, kind: "steam" },
      { x: 970, y: 640, w: 120, h: 20, kind: "steam" }
    ]
  },
  {
    name: "SEALED CHAMBERS",
    sector: "SECTOR 03",
    subtitle: "Restore the cobalt processing line",
    accent: "#10b981",
    sky: "#102126",
    ground: "#2d4141",
    spawn: { x: 70, y: 620 },
    objectives: [
      { id: "collect-3", label: "Recover 3 cobalt seals", target: 3, count: 0 },
      { id: "chamber", label: "Unlock processing chamber", target: 1, count: 0 }
    ],
    platforms: [
      [0, 660, 1280, 60], [120, 560, 160, 24], [350, 470, 180, 24],
      [610, 380, 170, 24], [830, 510, 190, 24], [1080, 430, 200, 24]
    ],
    collectibles: [
      { x: 170, y: 515, collected: false }, { x: 675, y: 335, collected: false },
      { x: 1135, y: 385, collected: false }
    ],
    interactables: [
      { id: "chamber", x: 1190, y: 398, w: 62, h: 32, label: "Unlock chamber", active: false, requires: "collect-3" }
    ],
    hazards: [{ x: 530, y: 640, w: 180, h: 20, kind: "lava" }, { x: 820, y: 640, w: 150, h: 20, kind: "lava" }]
  },
  {
    name: "FLOODED DRIFT",
    sector: "SECTOR 04",
    subtitle: "Drain the lower extraction tunnel",
    accent: "#38bdf8",
    sky: "#0d1b2a",
    ground: "#263948",
    spawn: { x: 70, y: 620 },
    objectives: [
      { id: "pump-a", label: "Activate west pump", target: 1, count: 0 },
      { id: "pump-b", label: "Activate east pump", target: 1, count: 0 },
      { id: "gate", label: "Lower flood gate", target: 1, count: 0 }
    ],
    platforms: [
      [0, 660, 1280, 60], [170, 550, 220, 24], [470, 470, 170, 24],
      [730, 550, 170, 24], [980, 445, 300, 24]
    ],
    collectibles: [],
    interactables: [
      { id: "pump-a", x: 260, y: 518, w: 48, h: 32, label: "Activate west pump", active: false },
      { id: "pump-b", x: 800, y: 518, w: 48, h: 32, label: "Activate east pump", active: false, requires: "pump-a" },
      { id: "gate", x: 1170, y: 413, w: 58, h: 32, label: "Lower flood gate", active: false, requires: "pump-b" }
    ],
    hazards: [{ x: 390, y: 640, w: 180, h: 20, kind: "water" }, { x: 900, y: 640, w: 80, h: 20, kind: "water" }]
  },
  {
    name: "THE DEEP CORE",
    sector: "SECTOR 05",
    subtitle: "Stabilize the central autoclave",
    accent: "#ef4444",
    sky: "#1b1222",
    ground: "#47333f",
    spawn: { x: 70, y: 620 },
    objectives: [
      { id: "coolant-1", label: "Install coolant rod 1", target: 1, count: 0 },
      { id: "coolant-2", label: "Install coolant rod 2", target: 1, count: 0 },
      { id: "core", label: "Stabilize deep core", target: 1, count: 0 }
    ],
    platforms: [
      [0, 660, 1280, 60], [150, 545, 160, 24], [390, 455, 180, 24],
      [650, 555, 180, 24], [900, 460, 180, 24], [1120, 560, 160, 24]
    ],
    collectibles: [],
    interactables: [
      { id: "coolant-1", x: 220, y: 513, w: 48, h: 32, label: "Install coolant rod", active: false },
      { id: "coolant-2", x: 1030, y: 428, w: 48, h: 32, label: "Install coolant rod", active: false, requires: "coolant-1" },
      { id: "core", x: 1185, y: 528, w: 72, h: 32, label: "Stabilize core", active: false, requires: "coolant-2" }
    ],
    hazards: [{ x: 330, y: 640, w: 120, h: 20, kind: "lava" }, { x: 570, y: 640, w: 150, h: 20, kind: "lava" }, { x: 830, y: 640, w: 120, h: 20, kind: "lava" }]
  }
];

