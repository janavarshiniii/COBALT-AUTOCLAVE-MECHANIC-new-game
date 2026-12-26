// 5 Progressively Challenging Levels for COBALT AUTOCLAVE MECHANIC
function createLevels() {
  return [
    // LEVEL 1: MINING ENTRANCE (Easy)
    {
      id: 1,
      badge: 'SECTOR 01',
      title: 'THE ABANDONED MINE',
      difficulty: 'Easy',
      story: 'Find 3 missing power cells and restart the abandoned autoclave machine.',
      summary: 'Abandoned mine power cells recovered and autoclave restarted.',
      theme: 'abandoned',
      palette: { bgTop: '#120b07', bgMid: '#24160e', bgBot: '#301d12', accent: '#f58220', rock: '#331f14', pipe: '#7c3f16' },
      width: 1850,
      timeLimit: null,
      spawn: { x: 80, y: 560 },
      checkpoints: [
        { x: 960, y: 590, active: false }
      ],
      keys: [
        { id: 'power_key', name: 'Power Key', x: 340, y: 495, collected: false, color: '#f58220' }
      ],
      props: [
        { type: 'drill', x: 180, y: 510 },
        { type: 'fan', x: 460, y: 180 },
        { type: 'panel', x: 760, y: 560 },
        { type: 'drill', x: 1180, y: 510 },
        { type: 'fan', x: 1480, y: 180 }
      ],
      platforms: [
        { x: 0, y: 650, w: 680, h: 70 },
        { x: 750, y: 650, w: 520, h: 70 },
        { x: 1340, y: 650, w: 510, h: 70 },
        { x: 260, y: 540, w: 200, h: 24 },
        { x: 560, y: 440, w: 220, h: 24 },
        { x: 900, y: 520, w: 220, h: 24 },
        { x: 1240, y: 420, w: 230, h: 24 }
      ],
      movingPlatforms: [],
      conveyors: [
        { x: 420, y: 632, w: 240, h: 18, speed: 95 },
        { x: 1020, y: 632, w: 220, h: 18, speed: -90 }
      ],
      barriers: [],
      hazards: [
        { x: 820, y: 626, w: 70, h: 24 }
      ],
      machines: [
        { id: 'gen1', type: 'relay', puzzle: 'instant', requiresItem: 'power_key', x: 640, y: 382, w: 48, h: 58, activated: false, label: 'Activate Main Generator', hint: 'Requires Power Key' },
        { id: 'relay2', type: 'relay', puzzle: 'timing', x: 1330, y: 362, w: 48, h: 58, activated: false, label: 'Calibrate Conveyor Relay', hint: 'Timing Calibration' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 1700, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Sector Exit' }
      ],
      ores: [
        { x: 350, y: 600, collected: false },
        { x: 990, y: 480, collected: false }
      ]
    },

    // LEVEL 2: COOLANT PROCESSING BAY (Easy-Medium)
    {
      id: 2,
      badge: 'SECTOR 02',
      title: 'THE TOXIC PROCESSING ZONE',
      difficulty: 'Easy-Medium',
      story: 'Activate 3 ventilation systems in order (1 → 2 → 3) and unlock the sealed processing chamber.',
      summary: 'Toxic vapor cleared and processing chamber unsealed.',
      theme: 'toxic',
      palette: { bgTop: '#07120d', bgMid: '#0e241b', bgBot: '#153024', accent: '#10b981', rock: '#182b23', pipe: '#eab308' },
      width: 2050,
      timeLimit: null,
      spawn: { x: 70, y: 560 },
      checkpoints: [
        { x: 1080, y: 590, active: false }
      ],
      keys: [],
      props: [
        { type: 'tank', x: 160, y: 470 },
        { type: 'tank', x: 660, y: 470 },
        { type: 'fan', x: 980, y: 160 },
        { type: 'tank', x: 1320, y: 470 },
        { type: 'panel', x: 1740, y: 560 }
      ],
      platforms: [
        { x: 0, y: 650, w: 800, h: 70 },
        { x: 860, y: 650, w: 500, h: 70, slippery: true },
        { x: 1420, y: 650, w: 630, h: 70 },
        { x: 240, y: 540, w: 180, h: 24 },
        { x: 520, y: 430, w: 200, h: 24 },
        { x: 1140, y: 460, w: 240, h: 24, slippery: true },
        { x: 1520, y: 520, w: 220, h: 24 }
      ],
      movingPlatforms: [
        { x: 780, y: 380, w: 140, h: 20, startX: 760, endX: 980, startY: 380, endY: 380, speed: 95, dx: 0, dy: 0 }
      ],
      conveyors: [
        { x: 420, y: 632, w: 260, h: 18, speed: -110 }
      ],
      barriers: [
        { id: 'b1', x: 1460, y: 480, w: 18, h: 170, open: false }
      ],
      hazards: [
        { x: 690, y: 626, w: 70, h: 24 },
        { x: 1280, y: 626, w: 70, h: 24 }
      ],
      machines: [
        { id: 'v1', type: 'valve', puzzle: 'instant', orderGroup: 'valves', orderIndex: 1, x: 290, y: 482, w: 46, h: 58, activated: false, label: 'Open Coolant Valve 1', hint: 'Order: 1st Valve' },
        { id: 'v2', type: 'valve', puzzle: 'instant', orderGroup: 'valves', orderIndex: 2, x: 590, y: 372, w: 46, h: 58, activated: false, label: 'Open Coolant Valve 2', hint: 'Order: 2nd Valve' },
        { id: 'v3', type: 'valve', puzzle: 'instant', orderGroup: 'valves', orderIndex: 3, x: 1220, y: 402, w: 46, h: 58, activated: false, opensBarrier: 'b1', label: 'Open Coolant Valve 3', hint: 'Order: 3rd Valve' },
        { id: 'auto1', type: 'autoclave', puzzle: 'timing', x: 1600, y: 430, w: 72, h: 90, activated: false, label: 'Balance Coolant Pressure', hint: 'Pressure Puzzle' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 1920, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Sector Exit' }
      ],
      ores: [
        { x: 310, y: 600, collected: false },
        { x: 860, y: 340, collected: false }
      ]
    },

    // LEVEL 3: SAMPLE RECOVERY ZONE (Medium)
    {
      id: 3,
      badge: 'SECTOR 03',
      title: 'THE MAGNETIC CAVERN',
      difficulty: 'Medium',
      story: 'Restore the magnetic power generator and collect 3 access cards to clear the cavern.',
      summary: 'Magnetic generator restored and energy cores secured.',
      theme: 'magnetic',
      palette: { bgTop: '#0a081a', bgMid: '#181236', bgBot: '#121f3d', accent: '#a855f7', rock: '#1e1b4b', pipe: '#60a5fa' },
      width: 2200,
      timeLimit: null,
      spawn: { x: 70, y: 560 },
      checkpoints: [
        { x: 1120, y: 590, active: false }
      ],
      keys: [
        { id: 'card_1', name: 'Access Card A', x: 310, y: 485, collected: false, color: '#00e5ff' },
        { id: 'card_2', name: 'Access Card B', x: 910, y: 275, collected: false, color: '#00e5ff' },
        { id: 'card_3', name: 'Access Card C', x: 1510, y: 295, collected: false, color: '#00e5ff' }
      ],
      props: [
        { type: 'rack', x: 150, y: 490 },
        { type: 'scanner', x: 640, y: 510 },
        { type: 'rack', x: 980, y: 490 },
        { type: 'fan', x: 1280, y: 160 },
        { type: 'scanner', x: 1740, y: 510 }
      ],
      platforms: [
        { x: 0, y: 650, w: 920, h: 70 },
        { x: 1000, y: 650, w: 540, h: 70 },
        { x: 1620, y: 650, w: 580, h: 70 },
        { x: 220, y: 530, w: 190, h: 24 },
        { x: 520, y: 420, w: 180, h: 24 },
        { x: 820, y: 320, w: 200, h: 24 },
        { x: 1420, y: 340, w: 210, h: 24 },
        { x: 1760, y: 470, w: 200, h: 24 }
      ],
      movingPlatforms: [
        { x: 1120, y: 410, w: 140, h: 20, startX: 1080, endX: 1320, startY: 410, endY: 410, speed: 115, dx: 0, dy: 0 }
      ],
      conveyors: [
        { x: 420, y: 632, w: 240, h: 18, speed: 135 },
        { x: 1160, y: 632, w: 260, h: 18, speed: -135 }
      ],
      barriers: [
        { id: 'scan1', x: 660, y: 480, w: 18, h: 170, open: false, timed: true, cycle: 3.6, activeRatio: 0.5 },
        { id: 'b1', x: 1680, y: 480, w: 18, h: 170, open: false }
      ],
      hazards: [
        { x: 340, y: 626, w: 70, h: 24 },
        { x: 1440, y: 626, w: 80, h: 24 }
      ],
      machines: [
        { id: 'term1', type: 'terminal', puzzle: 'instant', requiresItem: 'card_1', x: 580, y: 362, w: 48, h: 58, activated: false, label: 'Verify Card A', hint: 'Requires Access Card A' },
        { id: 'term2', type: 'terminal', puzzle: 'timing', requiresItem: 'card_2', x: 1490, y: 282, w: 48, h: 58, activated: false, opensBarrier: 'b1', label: 'Unlock Storage Chamber', hint: 'Requires Card B + Timing' },
        { id: 'relay2', type: 'relay', puzzle: 'instant', requiresItem: 'card_3', x: 1830, y: 412, w: 48, h: 58, activated: false, label: 'Dispatch Cobalt Sample', hint: 'Requires Access Card C' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 2060, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Sector Exit' }
      ],
      ores: [
        { x: 290, y: 600, collected: false },
        { x: 1200, y: 370, collected: false },
        { x: 1850, y: 600, collected: false }
      ]
    },

    // LEVEL 4: AUTOCLAVE CHAMBER (Medium-Hard)
    {
      id: 4,
      badge: 'SECTOR 04',
      title: 'THE PRESSURE CHAMBER',
      difficulty: 'Medium-Hard',
      story: 'Stabilize the pressure chambers before the timer runs out and avoid high-pressure steam!',
      summary: 'High-pressure chambers stabilized and Deep Core entrance unlocked.',
      theme: 'pressure',
      palette: { bgTop: '#170808', bgMid: '#2b1010', bgBot: '#1c1917', accent: '#f59e0b', rock: '#331414', pipe: '#dc2626' },
      width: 2300,
      timeLimit: 150,
      spawn: { x: 70, y: 560 },
      checkpoints: [
        { x: 1180, y: 590, active: false }
      ],
      keys: [],
      props: [
        { type: 'tank', x: 180, y: 470 },
        { type: 'fan', x: 560, y: 160 },
        { type: 'panel', x: 900, y: 560 },
        { type: 'tank', x: 1360, y: 470 },
        { type: 'fan', x: 1740, y: 160 }
      ],
      platforms: [
        { x: 0, y: 650, w: 960, h: 70 },
        { x: 1040, y: 650, w: 600, h: 70 },
        { x: 1720, y: 650, w: 580, h: 70 },
        { x: 240, y: 530, w: 180, h: 24 },
        { x: 500, y: 410, w: 200, h: 24 },
        { x: 820, y: 510, w: 200, h: 24 },
        { x: 1120, y: 380, w: 240, h: 24 },
        { x: 1460, y: 270, w: 220, h: 24 },
        { x: 1800, y: 420, w: 220, h: 24 }
      ],
      movingPlatforms: [
        { x: 740, y: 320, w: 130, h: 20, startX: 740, endX: 980, startY: 320, endY: 320, speed: 125, dx: 0, dy: 0 },
        { x: 1660, y: 340, w: 120, h: 20, startX: 1660, endX: 1660, startY: 280, endY: 440, speed: 95, dx: 0, dy: 0 }
      ],
      conveyors: [
        { x: 460, y: 632, w: 260, h: 18, speed: -145 },
        { x: 1120, y: 632, w: 280, h: 18, speed: 145 }
      ],
      barriers: [
        { id: 'b1', x: 1060, y: 480, w: 18, h: 170, open: false },
        { id: 'b2', x: 1980, y: 480, w: 18, h: 170, open: false }
      ],
      hazards: [
        { x: 350, y: 626, w: 80, h: 24, timed: true, cycle: 3.0, activeRatio: 0.5 },
        { x: 800, y: 626, w: 90, h: 24, timed: true, cycle: 3.0, activeRatio: 0.5 },
        { x: 1460, y: 626, w: 90, h: 24, timed: true, cycle: 2.8, activeRatio: 0.55 }
      ],
      machines: [
        { id: 'term1', type: 'terminal', puzzle: 'instant', x: 570, y: 352, w: 48, h: 58, activated: false, opensBarrier: 'b1', label: 'Open Chamber Gate 1', hint: 'Gate Override' },
        { id: 'auto1', type: 'autoclave', puzzle: 'timing', x: 1200, y: 290, w: 72, h: 90, activated: false, label: 'Sync Autoclave A', hint: 'Timing Calibration' },
        { id: 'term2', type: 'terminal', puzzle: 'instant', x: 1540, y: 212, w: 48, h: 58, activated: false, opensBarrier: 'b2', label: 'Open Chamber Gate 2', hint: 'Gate Override' },
        { id: 'auto2', type: 'autoclave', puzzle: 'timing', x: 1870, y: 330, w: 72, h: 90, activated: false, label: 'Sync Autoclave B', hint: 'Timing Calibration' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 2160, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Sector Exit' }
      ],
      ores: [
        { x: 310, y: 490, collected: false },
        { x: 900, y: 470, collected: false },
        { x: 1500, y: 230, collected: false }
      ]
    },

    // LEVEL 5: DEEP CORE FACILITY (Hard)
    {
      id: 5,
      badge: 'SECTOR 05',
      title: 'THE DEEP CORE',
      difficulty: 'Hard',
      story: 'Activate the main autoclave reactor, stabilize its energy system, and escape the mine!',
      summary: 'Main autoclave reactor stabilized. Final mining operation complete!',
      theme: 'core',
      palette: { bgTop: '#040914', bgMid: '#071428', bgBot: '#0b223d', accent: '#00e5ff', rock: '#0c1e38', pipe: '#fbbf24' },
      width: 2600,
      timeLimit: 180,
      spawn: { x: 70, y: 560 },
      checkpoints: [
        { x: 920, y: 590, active: false },
        { x: 1780, y: 590, active: false }
      ],
      keys: [
        { id: 'core_key', name: 'Core Override Key', x: 1410, y: 275, collected: false, color: '#f58220' }
      ],
      props: [
        { type: 'panel', x: 160, y: 560 },
        { type: 'fan', x: 520, y: 160 },
        { type: 'core', x: 1180, y: 430 },
        { type: 'fan', x: 1700, y: 160 },
        { type: 'drill', x: 2140, y: 510 }
      ],
      platforms: [
        { x: 0, y: 650, w: 820, h: 70 },
        { x: 900, y: 650, w: 680, h: 70 },
        { x: 1660, y: 650, w: 940, h: 70 },
        { x: 220, y: 530, w: 170, h: 24 },
        { x: 460, y: 410, w: 190, h: 24 },
        { x: 740, y: 300, w: 190, h: 24 },
        { x: 1060, y: 430, w: 210, h: 24 },
        { x: 1350, y: 320, w: 210, h: 24 },
        { x: 1700, y: 450, w: 210, h: 24 },
        { x: 2020, y: 350, w: 200, h: 24 }
      ],
      movingPlatforms: [
        { x: 940, y: 320, w: 120, h: 20, startX: 930, endX: 1060, startY: 320, endY: 320, speed: 120, dx: 0, dy: 0 },
        { x: 1580, y: 380, w: 120, h: 20, startX: 1580, endX: 1580, startY: 300, endY: 480, speed: 110, dx: 0, dy: 0 }
      ],
      conveyors: [
        { x: 420, y: 632, w: 260, h: 18, speed: 160 },
        { x: 1040, y: 632, w: 280, h: 18, speed: -160 },
        { x: 1820, y: 632, w: 280, h: 18, speed: 160 }
      ],
      barriers: [
        { id: 'b_timed', x: 700, y: 480, w: 18, h: 170, open: false, timed: true, cycle: 3.2, activeRatio: 0.5 },
        { id: 'b1', x: 1000, y: 480, w: 18, h: 170, open: false },
        { id: 'b2', x: 2280, y: 480, w: 18, h: 170, open: false }
      ],
      hazards: [
        { x: 300, y: 626, w: 80, h: 24, timed: true, cycle: 2.8, activeRatio: 0.5 },
        { x: 1360, y: 626, w: 90, h: 24, timed: true, cycle: 2.8, activeRatio: 0.5 },
        { x: 2120, y: 626, w: 90, h: 24 }
      ],
      machines: [
        { id: 'stab1', type: 'relay', puzzle: 'timing', x: 810, y: 242, w: 48, h: 58, activated: false, opensBarrier: 'b1', label: 'Stabiliser Unit 1', hint: 'Timing Calibration' },
        { id: 'stab2', type: 'autoclave', puzzle: 'timing', x: 1130, y: 340, w: 72, h: 90, activated: false, label: 'Stabiliser Unit 2', hint: 'Timing Calibration' },
        { id: 'stab3', type: 'relay', puzzle: 'timing', x: 1780, y: 392, w: 48, h: 58, activated: false, label: 'Stabiliser Unit 3', hint: 'Timing Calibration' },
        { id: 'core_console', type: 'terminal', puzzle: 'timing', requiresItem: 'core_key', x: 2090, y: 292, w: 48, h: 58, activated: false, opensBarrier: 'b2', label: 'Activate Deep Core', hint: 'Requires Core Key + Timing' },
        { id: 'lift', type: 'lift', puzzle: 'instant', x: 2440, y: 550, w: 78, h: 100, activated: false, label: 'Enter Extraction Lift', hint: 'Facility Exit' }
      ],
      ores: [
        { x: 290, y: 490, collected: false },
        { x: 540, y: 370, collected: false },
        { x: 1780, y: 600, collected: false },
        { x: 2100, y: 600, collected: false }
      ]
    }
  ];
}
