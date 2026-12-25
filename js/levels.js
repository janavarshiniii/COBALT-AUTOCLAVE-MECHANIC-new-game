// 5 Progressive Levels for COBALT: THE DEEP CORE
function createLevels() {
  return [
    // LEVEL 1: DEEP CORE IGNITION
    {
      id: 1,
      badge: 'SECTOR 01',
      title: 'DEEP CORE IGNITION',
      summary: 'Primary power relays restored and initial cobalt samples secured.',
      width: 1700,
      spawn: { x: 80, y: 560 },
      platforms: [
        { x: 0, y: 650, w: 1700, h: 70 },
        { x: 260, y: 540, w: 200, h: 24 },
        { x: 540, y: 440, w: 220, h: 24 },
        { x: 860, y: 520, w: 220, h: 24 },
        { x: 1180, y: 420, w: 220, h: 24 }
      ],
      conveyors: [
        { x: 540, y: 632, w: 260, h: 18, speed: 90 }
      ],
      barriers: [],
      hazards: [
        { x: 930, y: 626, w: 70, h: 24 }
      ],
      machines: [
        { id: 'relay1', type: 'relay', x: 620, y: 382, w: 46, h: 58, activated: false, label: 'Activate Relay Alpha' },
        { id: 'relay2', type: 'relay', x: 1260, y: 362, w: 46, h: 58, activated: false, label: 'Activate Relay Beta' },
        { id: 'lift', type: 'lift', x: 1560, y: 550, w: 76, h: 100, activated: false, label: 'Enter Extraction Lift' }
      ],
      ores: [
        { x: 340, y: 500, collected: false },
        { x: 950, y: 480, collected: false }
      ]
    },

    // LEVEL 2: CONVEYOR FOUNDRY
    {
      id: 2,
      badge: 'SECTOR 02',
      title: 'CONVEYOR FOUNDRY',
      summary: 'Foundry conveyor lines synchronized and autoclave chamber stabilized.',
      width: 1950,
      spawn: { x: 70, y: 560 },
      platforms: [
        { x: 0, y: 650, w: 1950, h: 70 },
        { x: 240, y: 540, w: 180, h: 24 },
        { x: 500, y: 440, w: 200, h: 24 },
        { x: 820, y: 350, w: 200, h: 24 },
        { x: 1120, y: 460, w: 240, h: 24 },
        { x: 1460, y: 540, w: 200, h: 24 }
      ],
      conveyors: [
        { x: 420, y: 632, w: 280, h: 18, speed: -120 },
        { x: 1020, y: 632, w: 300, h: 18, speed: 130 }
      ],
      barriers: [
        { id: 'b1', x: 1400, y: 480, w: 18, h: 170, open: false }
      ],
      hazards: [
        { x: 760, y: 626, w: 80, h: 24 },
        { x: 1330, y: 626, w: 60, h: 24 }
      ],
      machines: [
        { id: 'term1', type: 'terminal', x: 890, y: 292, w: 46, h: 58, activated: false, opensBarrier: 'b1', label: 'Disable Security Barrier' },
        { id: 'auto1', type: 'autoclave', x: 1520, y: 450, w: 72, h: 90, activated: false, label: 'Stabilize Autoclave' },
        { id: 'lift', type: 'lift', x: 1820, y: 550, w: 76, h: 100, activated: false, label: 'Enter Extraction Lift' }
      ],
      ores: [
        { x: 310, y: 500, collected: false },
        { x: 580, y: 400, collected: false },
        { x: 1220, y: 420, collected: false }
      ]
    },

    // LEVEL 3: THERMAL VENTILATION
    {
      id: 3,
      badge: 'SECTOR 03',
      title: 'THERMAL VENTILATION',
      summary: 'Thermal vents cooled and deep strata ventilation restored.',
      width: 2100,
      spawn: { x: 70, y: 560 },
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
        { x: 420, y: 632, w: 240, h: 18, speed: 140 },
        { x: 1120, y: 632, w: 260, h: 18, speed: -140 }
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
        { id: 'relay1', type: 'relay', x: 840, y: 262, w: 46, h: 58, activated: false, label: 'Activate Cooling Relay 1' },
        { id: 'term1', type: 'terminal', x: 1460, y: 282, w: 46, h: 58, activated: false, opensBarrier: 'b1', label: 'Unlock Vent Gate' },
        { id: 'relay2', type: 'relay', x: 1750, y: 412, w: 46, h: 58, activated: false, label: 'Activate Cooling Relay 2' },
        { id: 'lift', type: 'lift', x: 1970, y: 550, w: 76, h: 100, activated: false, label: 'Enter Extraction Lift' }
      ],
      ores: [
        { x: 290, y: 490, collected: false },
        { x: 550, y: 380, collected: false },
        { x: 1160, y: 390, collected: false }
      ]
    },

    // LEVEL 4: AUTOCLAVE MATRIX
    {
      id: 4,
      badge: 'SECTOR 04',
      title: 'AUTOCLAVE MATRIX',
      summary: 'Dual autoclave chambers pressurized and cobalt slurry refined.',
      width: 2250,
      spawn: { x: 70, y: 560 },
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
        { x: 460, y: 632, w: 260, h: 18, speed: -150 },
        { x: 1080, y: 632, w: 280, h: 18, speed: 150 },
        { x: 1620, y: 632, w: 240, h: 18, speed: -150 }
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
        { id: 'term1', type: 'terminal', x: 570, y: 352, w: 46, h: 58, activated: false, opensBarrier: 'b1', label: 'Open Matrix Gate 1' },
        { id: 'auto1', type: 'autoclave', x: 1180, y: 290, w: 72, h: 90, activated: false, label: 'Pressurize Autoclave A' },
        { id: 'term2', type: 'terminal', x: 1520, y: 222, w: 46, h: 58, activated: false, opensBarrier: 'b2', label: 'Open Matrix Gate 2' },
        { id: 'auto2', type: 'autoclave', x: 1810, y: 330, w: 72, h: 90, activated: false, label: 'Pressurize Autoclave B' },
        { id: 'lift', type: 'lift', x: 2110, y: 550, w: 76, h: 100, activated: false, label: 'Enter Extraction Lift' }
      ],
      ores: [
        { x: 310, y: 490, collected: false },
        { x: 900, y: 470, collected: false },
        { x: 1480, y: 240, collected: false }
      ]
    },

    // LEVEL 5: THE DEEP CORE
    {
      id: 5,
      badge: 'SECTOR 05',
      title: 'THE DEEP CORE',
      summary: 'Deep Core Reactor stabilized. Full cobalt extraction achieved.',
      width: 2400,
      spawn: { x: 70, y: 560 },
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
        { x: 420, y: 632, w: 260, h: 18, speed: 170 },
        { x: 980, y: 632, w: 280, h: 18, speed: -170 },
        { x: 1580, y: 632, w: 280, h: 18, speed: 170 }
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
        { id: 'relay1', type: 'relay', x: 810, y: 242, w: 46, h: 58, activated: false, opensBarrier: 'b1', label: 'Ignite Core Relay 1' },
        { id: 'auto1', type: 'autoclave', x: 1090, y: 340, w: 72, h: 90, activated: false, label: 'Stabilize Core Autoclave' },
        { id: 'relay2', type: 'relay', x: 1400, y: 262, w: 46, h: 58, activated: false, label: 'Ignite Core Relay 2' },
        { id: 'term1', type: 'terminal', x: 1990, y: 292, w: 46, h: 58, activated: false, opensBarrier: 'b2', label: 'Override Final Lock' },
        { id: 'lift', type: 'lift', x: 2260, y: 550, w: 76, h: 100, activated: false, label: 'Enter Extraction Lift' }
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
