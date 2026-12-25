// 5 Progressive Levels for COBALT: THE DEEP CORE
function createLevels() {
  return [
    // LEVEL 1: MINING ENTRANCE
    {
      id: 1,
      badge: 'SECTOR 01',
      title: 'MINING ENTRANCE',
      story: 'Power down in the entry shaft. Restore the main generators and gather initial cobalt ore.',
      summary: 'Generator room online. Entry conveyor systems and mining drills operational.',
      theme: 'entrance',
      width: 1750,
      spawn: { x: 80, y: 560 },
      props: [
        { type: 'drill', x: 180, y: 510 },
        { type: 'fan', x: 460, y: 180 },
        { type: 'panel', x: 760, y: 560 },
        { type: 'drill', x: 1120, y: 510 },
        { type: 'fan', x: 1420, y: 180 }
      ],
      platforms: [
        { x: 0, y: 650, w: 1750, h: 70 },
        { x: 260, y: 540, w: 210, h: 24 },
        { x: 550, y: 440, w: 230, h: 24 },
        { x: 880, y: 520, w: 220, h: 24 },
        { x: 1200, y: 420, w: 230, h: 24 }
      ],
      conveyors: [
        { x: 540, y: 632, w: 270, h: 18, speed: 95 }
      ],
      barriers: [],
      hazards: [
        { x: 940, y: 626, w: 70, h: 24 }
      ],
      machines: [
        { id: 'relay1', type: 'relay', puzzle: 'timing', x: 630, y: 382, w: 48, h: 58, activated: false, label: 'Calibrate Generator A', hint: 'Timing Calibration' },
        { id: 'relay2', type: 'relay', puzzle: 'instant', x: 1290, y: 362, w: 48, h: 58, activated: false, label: 'Activate Relay Beta', hint: 'Quick Switch' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 1600, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Sector Exit' }
      ],
      ores: [
        { x: 350, y: 500, collected: false },
        { x: 970, y: 480, collected: false }
      ]
    },

    // LEVEL 2: COOLANT PROCESSING BAY
    {
      id: 2,
      badge: 'SECTOR 02',
      title: 'COOLANT PROCESSING BAY',
      story: 'Coolant pressure is critical. Balance the tank valves and disable the security lock.',
      summary: 'Coolant tanks stabilized and high-pressure pipelines routed to lower strata.',
      theme: 'coolant',
      width: 1950,
      spawn: { x: 70, y: 560 },
      props: [
        { type: 'tank', x: 160, y: 470 },
        { type: 'tank', x: 660, y: 470 },
        { type: 'fan', x: 980, y: 160 },
        { type: 'tank', x: 1220, y: 470 },
        { type: 'panel', x: 1640, y: 560 }
      ],
      platforms: [
        { x: 0, y: 650, w: 1950, h: 70 },
        { x: 240, y: 540, w: 180, h: 24 },
        { x: 500, y: 440, w: 200, h: 24 },
        { x: 820, y: 350, w: 210, h: 24 },
        { x: 1120, y: 460, w: 240, h: 24 },
        { x: 1460, y: 540, w: 210, h: 24 }
      ],
      conveyors: [
        { x: 420, y: 632, w: 280, h: 18, speed: -115 },
        { x: 1020, y: 632, w: 300, h: 18, speed: 125 }
      ],
      barriers: [
        { id: 'b1', x: 1400, y: 480, w: 18, h: 170, open: false }
      ],
      hazards: [
        { x: 760, y: 626, w: 80, h: 24 },
        { x: 1330, y: 626, w: 60, h: 24 }
      ],
      machines: [
        { id: 'term1', type: 'terminal', puzzle: 'instant', x: 895, y: 292, w: 48, h: 58, activated: false, opensBarrier: 'b1', label: 'Disable Security Barrier', hint: 'Security Override' },
        { id: 'auto1', type: 'autoclave', puzzle: 'timing', x: 1530, y: 450, w: 72, h: 90, activated: false, label: 'Balance Coolant Pressure', hint: 'Timing Calibration' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 1820, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Sector Exit' }
      ],
      ores: [
        { x: 310, y: 500, collected: false },
        { x: 580, y: 400, collected: false },
        { x: 1220, y: 420, collected: false }
      ]
    },

    // LEVEL 3: SAMPLE RECOVERY ZONE
    {
      id: 3,
      badge: 'SECTOR 03',
      title: 'SAMPLE RECOVERY ZONE',
      story: 'Recover high-grade cobalt samples from the storage racks and realign the scanners.',
      summary: 'Sample transport systems synced and all cobalt specimens cataloged.',
      theme: 'recovery',
      width: 2100,
      spawn: { x: 70, y: 560 },
      props: [
        { type: 'rack', x: 150, y: 490 },
        { type: 'scanner', x: 640, y: 510 },
        { type: 'rack', x: 980, y: 490 },
        { type: 'fan', x: 1280, y: 160 },
        { type: 'scanner', x: 1680, y: 510 }
      ],
      platforms: [
        { x: 0, y: 650, w: 2100, h: 70 },
        { x: 220, y: 530, w: 180, h: 24 },
        { x: 480, y: 420, w: 180, h: 24 },
        { x: 760, y: 320, w: 220, h: 24 },
        { x: 1080, y: 430, w: 200, h: 24 },
        { x: 1380, y: 340, w: 220, h: 24 },
        { x: 1680, y: 470, w: 200, h: 24 }
      ],
      conveyors: [
        { x: 420, y: 632, w: 240, h: 18, speed: 135 },
        { x: 1120, y: 632, w: 260, h: 18, speed: -135 }
      ],
      barriers: [
        { id: 'b1', x: 1620, y: 480, w: 18, h: 170, open: false }
      ],
      hazards: [
        { x: 320, y: 626, w: 70, h: 24 },
        { x: 740, y: 626, w: 90, h: 24 },
        { x: 980, y: 626, w: 80, h: 24 },
        { x: 1460, y: 626, w: 90, h: 24 }
      ],
      machines: [
        { id: 'relay1', type: 'relay', puzzle: 'timing', x: 840, y: 262, w: 48, h: 58, activated: false, label: 'Align Sample Scanner', hint: 'Timing Calibration' },
        { id: 'term1', type: 'terminal', puzzle: 'instant', x: 1460, y: 282, w: 48, h: 58, activated: false, opensBarrier: 'b1', label: 'Unlock Transport Gate', hint: 'Gate Override' },
        { id: 'relay2', type: 'relay', puzzle: 'timing', x: 1750, y: 412, w: 48, h: 58, activated: false, label: 'Sync Recovery Belt', hint: 'Timing Calibration' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 1970, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Sector Exit' }
      ],
      ores: [
        { x: 290, y: 490, collected: false },
        { x: 550, y: 380, collected: false },
        { x: 1160, y: 390, collected: false }
      ]
    },

    // LEVEL 4: AUTOCLAVE CHAMBER
    {
      id: 4,
      badge: 'SECTOR 04',
      title: 'AUTOCLAVE CHAMBER',
      story: 'Pressurize the dual autoclave chambers to refine raw cobalt slurry under extreme heat.',
      summary: 'Autoclave chambers pressurized. Refined cobalt routed to the Deep Core.',
      theme: 'autoclave',
      width: 2250,
      spawn: { x: 70, y: 560 },
      props: [
        { type: 'tank', x: 180, y: 470 },
        { type: 'fan', x: 560, y: 160 },
        { type: 'panel', x: 900, y: 560 },
        { type: 'tank', x: 1320, y: 470 },
        { type: 'fan', x: 1700, y: 160 }
      ],
      platforms: [
        { x: 0, y: 650, w: 2250, h: 70 },
        { x: 240, y: 530, w: 180, h: 24 },
        { x: 500, y: 410, w: 200, h: 24 },
        { x: 820, y: 510, w: 200, h: 24 },
        { x: 1100, y: 380, w: 240, h: 24 },
        { x: 1440, y: 280, w: 220, h: 24 },
        { x: 1740, y: 420, w: 220, h: 24 }
      ],
      conveyors: [
        { x: 460, y: 632, w: 260, h: 18, speed: -145 },
        { x: 1080, y: 632, w: 280, h: 18, speed: 145 },
        { x: 1620, y: 632, w: 240, h: 18, speed: -145 }
      ],
      barriers: [
        { id: 'b1', x: 1040, y: 480, w: 18, h: 170, open: false },
        { id: 'b2', x: 1920, y: 480, w: 18, h: 170, open: false }
      ],
      hazards: [
        { x: 350, y: 626, w: 80, h: 24 },
        { x: 800, y: 626, w: 90, h: 24 },
        { x: 1420, y: 626, w: 90, h: 24 }
      ],
      machines: [
        { id: 'term1', type: 'terminal', puzzle: 'instant', x: 570, y: 352, w: 48, h: 58, activated: false, opensBarrier: 'b1', label: 'Open Chamber Gate 1', hint: 'Gate Override' },
        { id: 'auto1', type: 'autoclave', puzzle: 'timing', x: 1180, y: 290, w: 72, h: 90, activated: false, label: 'Pressurize Autoclave A', hint: 'Timing Calibration' },
        { id: 'term2', type: 'terminal', puzzle: 'instant', x: 1520, y: 222, w: 48, h: 58, activated: false, opensBarrier: 'b2', label: 'Open Chamber Gate 2', hint: 'Gate Override' },
        { id: 'auto2', type: 'autoclave', puzzle: 'timing', x: 1810, y: 330, w: 72, h: 90, activated: false, label: 'Pressurize Autoclave B', hint: 'Timing Calibration' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 2110, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Sector Exit' }
      ],
      ores: [
        { x: 310, y: 490, collected: false },
        { x: 900, y: 470, collected: false },
        { x: 1480, y: 240, collected: false }
      ]
    },

    // LEVEL 5: DEEP CORE FACILITY
    {
      id: 5,
      badge: 'SECTOR 05',
      title: 'DEEP CORE FACILITY',
      story: 'The Central Cobalt Core is destabilizing. Ignite all core relays and stabilize the reactor!',
      summary: 'Central Cobalt Core stabilized. Full facility power and extraction achieved.',
      theme: 'core',
      width: 2400,
      spawn: { x: 70, y: 560 },
      props: [
        { type: 'panel', x: 160, y: 560 },
        { type: 'fan', x: 520, y: 160 },
        { type: 'core', x: 1140, y: 430 },
        { type: 'fan', x: 1640, y: 160 },
        { type: 'drill', x: 2040, y: 510 }
      ],
      platforms: [
        { x: 0, y: 650, w: 2400, h: 70 },
        { x: 220, y: 530, w: 170, h: 24 },
        { x: 460, y: 410, w: 190, h: 24 },
        { x: 740, y: 300, w: 190, h: 24 },
        { x: 1020, y: 430, w: 210, h: 24 },
        { x: 1320, y: 320, w: 210, h: 24 },
        { x: 1620, y: 450, w: 210, h: 24 },
        { x: 1920, y: 350, w: 200, h: 24 }
      ],
      conveyors: [
        { x: 420, y: 632, w: 260, h: 18, speed: 160 },
        { x: 980, y: 632, w: 280, h: 18, speed: -160 },
        { x: 1580, y: 632, w: 280, h: 18, speed: 160 }
      ],
      barriers: [
        { id: 'b1', x: 960, y: 480, w: 18, h: 170, open: false },
        { id: 'b2', x: 2120, y: 480, w: 18, h: 170, open: false }
      ],
      hazards: [
        { x: 300, y: 626, w: 80, h: 24 },
        { x: 720, y: 626, w: 90, h: 24 },
        { x: 1300, y: 626, w: 90, h: 24 },
        { x: 1900, y: 626, w: 90, h: 24 }
      ],
      machines: [
        { id: 'relay1', type: 'relay', puzzle: 'timing', x: 810, y: 242, w: 48, h: 58, activated: false, opensBarrier: 'b1', label: 'Ignite Core Relay 1', hint: 'Timing Calibration' },
        { id: 'auto1', type: 'autoclave', puzzle: 'timing', x: 1090, y: 340, w: 72, h: 90, activated: false, label: 'Stabilize Core Autoclave', hint: 'Timing Calibration' },
        { id: 'relay2', type: 'relay', puzzle: 'timing', x: 1400, y: 262, w: 48, h: 58, activated: false, label: 'Ignite Core Relay 2', hint: 'Timing Calibration' },
        { id: 'term1', type: 'terminal', puzzle: 'instant', x: 1990, y: 292, w: 48, h: 58, activated: false, opensBarrier: 'b2', label: 'Override Final Lock', hint: 'Final Override' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 2260, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Facility Exit' }
      ],
      ores: [
        { x: 290, y: 490, collected: false },
        { x: 540, y: 370, collected: false },
        { x: 1700, y: 410, collected: false },
        { x: 1960, y: 600, collected: false }
      ]
    }
  ];
}
