/*
 * BT Odoy — website content
 * Edit this file to change all text, projects, colors, and timeline history.
 *
 * All projects and history below are SAMPLE CONTENT, not actual work.
 * Set `sample` to false after replacing them with real content.
 *
 * Timeline: list revisions from oldest to newest.
 * Projects: each history entry refers to a revision `id`.
 *   type: "add", "move", or "revise"
 *   x, y: position on the stage, 0–100 (left → right, upstage → downstage)
 *   angle: direction in degrees (0 = right, 90 = downstage, 180 = left, 270 = upstage)
 *   description, tools: optional updates that apply from that revision onward
 */
window.SITE_CONTENT = {
  sample: true,

  profile: {
    name: "BT Odoy",
    initials: "BO",
    headline: "Built for the stage. Drawn in code.",
    intro:
      "A personal portfolio at the intersection of software, design, lighting, and audio. Explore the plot, then move through time to see how the work takes shape.",
    drawingTitle: "Light & sound plot",
    footer: "BT Odoy — personal website prototype",
  },

  disciplines: {
    software: { label: "Software", prefix: "SW", color: "#72b8ff" },
    design: { label: "Design", prefix: "DS", color: "#f28dcc" },
    lighting: { label: "Lighting", prefix: "LX", color: "#ffca62" },
    audio: { label: "Audio", prefix: "AU", color: "#a5df83" },
  },

  timeline: [
    {
      id: "r1",
      hash: "a31c08e",
      date: "2021-04",
      title: "First hang",
      summary: "The first fixtures establish a shared space for code, graphics, and light.",
    },
    {
      id: "r2",
      hash: "b74d12f",
      date: "2022-03",
      title: "Bring in sound",
      summary: "Audio joins the plot alongside a new tool for running live cues.",
    },
    {
      id: "r3",
      hash: "c09e5a7",
      date: "2023-01",
      title: "Expand the visual language",
      summary: "New projections and lighting studies extend the vocabulary of the stage.",
    },
    {
      id: "r4",
      hash: "d62f90b",
      date: "2024-02",
      title: "Refocus",
      summary: "Existing work moves into new positions as the sound system becomes stereo.",
    },
    {
      id: "r5",
      hash: "e18a43d",
      date: "2025-01",
      title: "Connect the systems",
      summary: "Fixtures are repositioned to make room for software that talks to the stage.",
    },
    {
      id: "r6",
      hash: "f50b76a",
      date: "2025-11",
      title: "Full ensemble",
      summary: "A wider lighting installation and a spatial audio study complete the ensemble.",
    },
    {
      id: "r7",
      hash: "19cd2e4",
      date: "2026-06",
      title: "Current plot",
      summary: "The latest revision brings the four disciplines into one working drawing.",
    },
  ],

  projects: [
    {
      id: "afterimage",
      name: "Afterimage",
      discipline: "lighting",
      channel: "LX-01",
      fixture: "Ellipsoidal",
      role: "Lighting design",
      description: "A lighting study that traces the fading impression of a performer leaving the stage.",
      tools: ["Vectorworks", "DMX", "Lighting console"],
      history: [
        { revision: "r1", type: "add", x: 25, y: 14, angle: 90, note: "Hang the first ellipsoidal on the upstage truss." },
        { revision: "r2", type: "revise", angle: 70, note: "Soften the transitions and sync fades to the sound cues.", tools: ["Vectorworks", "DMX", "Lighting console", "OSC"] },
        { revision: "r5", type: "move", x: 13, y: 14, angle: 65, note: "Move stage right and angle the beam toward center stage." },
      ],
    },
    {
      id: "patchbay",
      name: "Patchbay",
      discipline: "software",
      channel: "SW-01",
      fixture: "Control node",
      role: "Software development",
      description: "A visual patch editor for routing signals between creative applications.",
      tools: ["TypeScript", "WebSocket", "Canvas"],
      history: [
        { revision: "r1", type: "add", x: 37.5, y: 81, angle: 270, note: "Create a small editor for connecting inputs and outputs." },
        { revision: "r4", type: "move", x: 37.5, y: 48, angle: 0, note: "Move the control node to midstage to connect with the other disciplines." },
        { revision: "r6", type: "revise", note: "Add live collaboration and a redesigned signal inspector.", description: "A collaborative patch editor for routing signals between creative applications and live stage systems.", tools: ["TypeScript", "WebSocket", "Canvas", "OSC"] },
      ],
    },
    {
      id: "paper-stage",
      name: "Paper Stage",
      discipline: "design",
      channel: "DS-01",
      fixture: "Projection",
      role: "Visual design",
      description: "A layered paper-cut visual identity for an imagined experimental performance.",
      tools: ["Figma", "Print", "Projection mapping"],
      history: [
        { revision: "r1", type: "add", x: 62.5, y: 48, angle: 90, note: "Introduce the paper-cut identity as a center-stage projection." },
        { revision: "r3", type: "revise", angle: 120, note: "Extend the identity into animated projection artwork.", description: "A layered paper-cut visual identity spanning printed programs and animated stage projections." },
      ],
    },
    {
      id: "room-tone",
      name: "Room Tone",
      discipline: "audio",
      channel: "AU-01",
      fixture: "Loudspeaker",
      role: "Sound design",
      description: "A sound composition assembled from recordings of empty rehearsal rooms.",
      tools: ["Field recording", "Reaper", "Ableton Live"],
      history: [
        { revision: "r2", type: "add", x: 13, y: 81, angle: 0, note: "Patch the first audio channel to a downstage loudspeaker." },
        { revision: "r4", type: "move", x: 13, y: 48, angle: 0, note: "Move the loudspeaker upstage to balance the stereo pair." },
        { revision: "r7", type: "revise", note: "Rebuild the mix with adaptive layers that respond to movement.", tools: ["Field recording", "Reaper", "Web Audio"] },
      ],
    },
    {
      id: "cue-runner",
      name: "Cue Runner",
      discipline: "software",
      channel: "SW-02",
      fixture: "Control node",
      role: "Software development",
      description: "A lightweight sequencer for triggering lighting and audio cues from one timeline.",
      tools: ["Python", "OSC", "SQLite"],
      history: [
        { revision: "r2", type: "add", x: 62.5, y: 81, angle: 270, note: "Add a sequencer for shared lighting and audio cues." },
        { revision: "r5", type: "move", x: 13, y: 81, angle: 300, note: "Relocate the sequencer beside the stage-right control position." },
      ],
    },
    {
      id: "gel-studies",
      name: "Gel Studies",
      discipline: "lighting",
      channel: "LX-02",
      fixture: "Wash light",
      role: "Lighting design",
      description: "A series of color experiments pairing theatrical gels with generative patterns.",
      tools: ["LED fixtures", "DMX", "TouchDesigner"],
      history: [
        { revision: "r3", type: "add", x: 62.5, y: 14, angle: 110, note: "Add a wash fixture for overlapping color experiments." },
        { revision: "r5", type: "move", x: 37.5, y: 14, angle: 90, note: "Move to center stage and widen the color wash." },
      ],
    },
    {
      id: "folded-signal",
      name: "Folded Signal",
      discipline: "design",
      channel: "DS-02",
      fixture: "Projection",
      role: "Motion design",
      description: "Kinetic typography that folds and unfolds in response to a musical score.",
      tools: ["After Effects", "Illustrator", "TouchDesigner"],
      history: [
        { revision: "r3", type: "add", x: 87, y: 48, angle: 90, note: "Add a kinetic typography projection on stage left." },
        { revision: "r7", type: "revise", angle: 60, note: "Adapt the typography system for live, generated scores.", description: "A live kinetic typography system that folds and unfolds in response to generated music.", tools: ["After Effects", "TouchDesigner", "GLSL"] },
      ],
    },
    {
      id: "stereo-field",
      name: "Stereo Field",
      discipline: "audio",
      channel: "AU-02",
      fixture: "Loudspeaker",
      role: "Audio engineering",
      description: "An interactive listening piece that lets visitors position themselves between two sound sources.",
      tools: ["Web Audio", "Max/MSP", "Speakers"],
      history: [
        { revision: "r4", type: "add", x: 87, y: 14, angle: 180, note: "Add the upstage-left audio channel to complete the stereo pair." },
        { revision: "r6", type: "revise", angle: 160, note: "Recalibrate the channel and add listener-controlled panning." },
      ],
    },
    {
      id: "open-circuit",
      name: "Open Circuit",
      discipline: "software",
      channel: "SW-03",
      fixture: "Control node",
      role: "Creative development",
      description: "A browser-based bridge between physical sensors and onstage visual effects.",
      tools: ["JavaScript", "Web MIDI", "Arduino"],
      history: [
        { revision: "r5", type: "add", x: 37.5, y: 81, angle: 270, note: "Connect sensor input to the stage through a browser-based bridge." },
      ],
    },
    {
      id: "horizon-line",
      name: "Horizon Line",
      discipline: "lighting",
      channel: "LX-03",
      fixture: "Wash light",
      role: "Lighting design",
      description: "A slow gradient of light that redraws the perceived depth of the stage.",
      tools: ["Vectorworks", "LED battens", "DMX"],
      history: [
        { revision: "r6", type: "add", x: 62.5, y: 14, angle: 115, note: "Hang a wide wash on the upstage-left truss." },
      ],
    },
    {
      id: "crossfade",
      name: "Crossfade",
      discipline: "audio",
      channel: "AU-03",
      fixture: "Stage monitor",
      role: "Sound design",
      description: "A multichannel soundscape blending synthesized tones with acoustic instruments.",
      tools: ["Ableton Live", "Synthesizers", "Dante"],
      history: [
        { revision: "r6", type: "add", x: 87, y: 81, angle: 180, note: "Patch a downstage monitor for the multichannel soundscape." },
      ],
    },
    {
      id: "contact-sheet",
      name: "Contact Sheet",
      discipline: "design",
      channel: "DS-03",
      fixture: "Projection",
      role: "Graphic design",
      description: "A modular editorial system for collecting sketches, photographs, and production notes.",
      tools: ["InDesign", "Figma", "Photography"],
      history: [
        { revision: "r7", type: "add", x: 62.5, y: 81, angle: 270, note: "Add the editorial design system to the downstage projection." },
      ],
    },
  ],
};
