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
    id: "magnetic-ore",
    name: "THE MAGNETIC ORE ZONE",
    sector: "SECTOR 03",
    subtitle: "Stabilize magnetic disturbances and restore the autoclave",
    accent: "#8b5cf6",
    sky: "#10182b",
    ground: "#394255",
    spawn: { x: 70, y: 620 },
    objectives: [
      { id: "components", label: "Collect 3 stabilizer components", target: 3, count: 0 },
      { id: "magnet", label: "Activate the magnetic control machine", target: 1, count: 0 },
      { id: "repair-puzzle", label: "Repair 3 power connections", target: 1, count: 0 },
      { id: "autoclave", label: "Activate the autoclave", target: 1, count: 0 },
      { id: "tray-a", label: "Sterilize Tray 1", target: 1, count: 0 },
      { id: "tray-b", label: "Sterilize Tray 2", target: 1, count: 0 },
      { id: "exit", label: "Reach the next facility", target: 1, count: 0 }
    ],
    platforms: [
      [0, 660, 1280, 60],
      [150, 560, 180, 24],
      [410, 470, 190, 24],
      [680, 560, 180, 24],
      [930, 470, 170, 24],
      [1120, 560, 160, 24]
    ],
    collectibles: [
      { id: "component-a", type: "stabilizer", x: 210, y: 515, collected: false },
      { id: "component-b", type: "stabilizer", x: 720, y: 515, collected: false },
      { id: "component-c", type: "stabilizer", x: 1000, y: 425, collected: false }
    ],
    interactables: [
      { id: "magnet", x: 470, y: 438, w: 76, h: 32, label: "Activate stabilizer", active: false, requires: "components" },
      { id: "repair-puzzle", x: 760, y: 528, w: 82, h: 32, label: "Open repair puzzle", active: false, requires: "magnet" },
      { id: "autoclave", x: 1140, y: 528, w: 72, h: 32, label: "Activate autoclave", active: false, requires: "repair-puzzle" },
      { id: "tray-a", x: 950, y: 438, w: 68, h: 32, label: "Sterilize Tray 1", active: false, requires: "autoclave" },
      { id: "tray-b", x: 1080, y: 438, w: 68, h: 32, label: "Sterilize Tray 2", active: false, requires: "tray-a" },
      { id: "exit", x: 1190, y: 528, w: 58, h: 32, label: "Enter next facility", active: false, requires: "tray-b" }
    ],
    movingObstacles: [
      { x: 520, y: 620, baseX: 520, range: 110, speed: 0.9, w: 42, h: 42 },
      { x: 820, y: 620, baseX: 820, range: 95, speed: 1.1, w: 42, h: 42 }
    ],
    hazards: [{ x: 620, y: 640, w: 75, h: 20, kind: "lava" }]
  },
  {
    id: "collapsed-plant",
    name: "THE COLLAPSED PROCESSING PLANT",
    sector: "SECTOR 04",
    subtitle: "Repair the plant and restore the full autoclave network",
    accent: "#ffb44a",
    sky: "#1b1b20",
    ground: "#4a4b50",
    spawn: { x: 70, y: 620 },
    objectives: [
      { id: "components", label: "Collect repair components", target: 3, count: 0 },
      { id: "pipe-a", label: "Repair Steam Pipe A", target: 1, count: 0 },
      { id: "pipe-b", label: "Repair Steam Pipe B", target: 1, count: 0 },
      { id: "conveyor", label: "Restore the conveyor belt", target: 1, count: 0 },
      { id: "switch-a", label: "Activate Electrical Switch 1", target: 1, count: 0 },
      { id: "switch-b", label: "Activate Electrical Switch 2", target: 1, count: 0 },
      { id: "switch-c", label: "Activate Electrical Switch 3", target: 1, count: 0 },
      { id: "switch-d", label: "Activate Electrical Switch 4", target: 1, count: 0 },
      { id: "tray-a", label: "Sterilize Plant Tray 1", target: 1, count: 0 },
      { id: "tray-b", label: "Sterilize Plant Tray 2", target: 1, count: 0 },
      { id: "exit", label: "Activate the emergency exit", target: 1, count: 0 }
    ],
    platforms: [
      [0, 660, 1280, 60],
      [140, 565, 210, 24],
      [430, 485, 180, 24],
      [690, 565, 220, 24],
      [990, 485, 180, 24],
      [1140, 390, 140, 24]
    ],
    collectibles: [
      { id: "component-a", type: "repair-kit", x: 205, y: 520, collected: false },
      { id: "component-b", type: "repair-kit", x: 760, y: 520, collected: false },
      { id: "component-c", type: "repair-kit", x: 1040, y: 440, collected: false }
    ],
    interactables: [
      { id: "pipe-a", x: 310, y: 533, w: 58, h: 32, label: "Repair Steam Pipe A", active: false, requires: "components" },
      { id: "pipe-b", x: 760, y: 533, w: 58, h: 32, label: "Repair Steam Pipe B", active: false, requires: "pipe-a" },
      { id: "conveyor", x: 520, y: 453, w: 72, h: 32, label: "Restore conveyor", active: false, requires: "pipe-b" },
      { id: "switch-a", x: 170, y: 628, w: 44, h: 32, label: "Activate Switch 1", active: false, requires: "conveyor" },
      { id: "switch-b", x: 430, y: 628, w: 44, h: 32, label: "Activate Switch 2", active: false, requires: "switch-a" },
      { id: "switch-c", x: 870, y: 628, w: 44, h: 32, label: "Activate Switch 3", active: false, requires: "switch-b" },
      { id: "switch-d", x: 1060, y: 628, w: 44, h: 32, label: "Activate Switch 4", active: false, requires: "switch-c" },
      { id: "tray-a", x: 630, y: 453, w: 68, h: 32, label: "Sterilize Plant Tray 1", active: false, requires: "switch-d" },
      { id: "tray-b", x: 1010, y: 453, w: 68, h: 32, label: "Sterilize Plant Tray 2", active: false, requires: "tray-a" },
      { id: "exit", x: 1180, y: 358, w: 62, h: 32, label: "Activate emergency exit", active: false, requires: "tray-b" }
    ],
    hazards: [
      { x: 360, y: 640, w: 80, h: 20, kind: "steam" },
      { x: 720, y: 640, w: 90, h: 20, kind: "lava" },
      { x: 960, y: 640, w: 70, h: 20, kind: "steam" }
    ],
    conveyor: { x: 690, y: 565, w: 220, h: 24, speed: 70 }
  },
  {
    id: "deep-core",
    name: "THE DEEP CORE CHAMBER",
    sector: "SECTOR 05",
    subtitle: "Restore the central core and save the mining facility",
    accent: "#ff4d8d",
    sky: "#211426",
    ground: "#4b3a50",
    spawn: { x: 70, y: 620 },
    objectives: [
      { id: "generator", label: "Restore the main power generator", target: 1, count: 0 },
      { id: "energy-puzzle", label: "Activate Energy Nodes A-D", target: 1, count: 0 },
      { id: "pipe-route", label: "Complete the steam network", target: 1, count: 0 },
      { id: "magnetic", label: "Stabilize magnetic disturbances", target: 1, count: 0 },
      { id: "chambers", label: "Balance all four chambers", target: 1, count: 0 },
      { id: "sterilization", label: "Run the final sterilization sequence", target: 1, count: 0 },
      { id: "core", label: "Activate the cobalt-alloy autoclave", target: 1, count: 0 },
      { id: "exit", label: "Reach emergency extraction", target: 1, count: 0 }
    ],
    platforms: [
      [0, 660, 1280, 60],
      [120, 540, 180, 24],
      [360, 450, 170, 24],
      [610, 540, 170, 24],
      [820, 450, 170, 24],
      [1040, 540, 240, 24]
    ],
    collectibles: [],
    interactables: [
      { id: "generator", x: 210, y: 508, w: 68, h: 32, label: "Restore main generator", active: false },
      { id: "energy-puzzle", x: 430, y: 418, w: 82, h: 32, label: "Open energy-node control", active: false, requires: "generator" },
      { id: "pipe-route", x: 680, y: 508, w: 82, h: 32, label: "Route steam network", active: false, requires: "energy-puzzle" },
      { id: "magnetic", x: 890, y: 418, w: 76, h: 32, label: "Stabilize magnetic field", active: false, requires: "pipe-route" },
      { id: "chambers", x: 1100, y: 508, w: 76, h: 32, label: "Balance four chambers", active: false, requires: "magnetic" },
      { id: "sterilization", x: 760, y: 418, w: 82, h: 32, label: "Start final sterilization", active: false, requires: "chambers" },
      { id: "core", x: 1000, y: 508, w: 82, h: 32, label: "Activate cobalt-alloy core", active: false, requires: "sterilization" },
      { id: "exit", x: 1190, y: 508, w: 62, h: 32, label: "Enter extraction lift", active: false, requires: "core" }
    ],
    hazards: [
      { x: 300, y: 640, w: 95, h: 20, kind: "lava" },
      { x: 530, y: 640, w: 100, h: 20, kind: "lava" },
      { x: 780, y: 640, w: 100, h: 20, kind: "steam" },
      { x: 940, y: 640, w: 100, h: 20, kind: "lava" }
    ],
    movingObstacles: [
      { x: 470, y: 620, baseX: 470, range: 80, speed: 0.8, w: 44, h: 44 },
      { x: 840, y: 620, baseX: 840, range: 90, speed: 1, w: 44, h: 44 }
    ]
  }
];

