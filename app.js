(() => {
  "use strict";

  const data = window.SITE_CONTENT || {};
  const profile = data.profile || {};
  const disciplines = data.disciplines || {};
  const timeline = data.timeline || [];
  const projects = data.projects || [];
  const disciplineKeys = Object.keys(disciplines);
  const $ = (id) => document.getElementById(id);
  const SVG_NS = "http://www.w3.org/2000/svg";
  const mobileQuery = window.matchMedia("(max-width: 760px)");

  const revisionIndex = new Map(timeline.map((revision, index) => [revision.id, index]));
  const activeFilters = new Set(disciplineKeys);
  let current = Math.max(0, timeline.length - 1);
  let selectedId = null;
  let playTimer = null;
  let returnFocus = null;
  let mobile = mobileQuery.matches;

  const actionLabels = { add: "Added", move: "Moved", revise: "Revised" };
  const actionSymbols = { add: "+", move: "↗", revise: "~" };

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    apply(node, attrs, children);
    return node;
  }

  function svg(tag, attrs = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    apply(node, attrs, children);
    return node;
  }

  function apply(node, attrs, children) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === "class") node.setAttribute("class", value);
      else if (key === "text") node.textContent = value;
      else if (key === "style") node.style.cssText = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? "" : String(value));
    }
    for (const child of [].concat(children)) {
      if (child !== null && child !== undefined) node.append(child);
    }
  }

  function discipline(project) {
    return disciplines[project.discipline] || { label: project.discipline || "Other", color: "#ffffff", prefix: "" };
  }

  function colorStyle(project) {
    return `--discipline: ${discipline(project).color};`;
  }

  function formatDate(date) {
    if (!date) return "—";
    const parts = String(date).split("-").map(Number);
    if (!parts[0] || !parts[1]) return String(date);
    return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
      .format(new Date(Date.UTC(parts[0], parts[1] - 1, 1)));
  }

  function historyOf(project) {
    return (project.history || [])
      .filter((entry) => revisionIndex.has(entry.revision))
      .slice()
      .sort((a, b) => revisionIndex.get(a.revision) - revisionIndex.get(b.revision));
  }

  function stateOf(project, index = current) {
    let state = null;
    for (const entry of historyOf(project)) {
      const at = revisionIndex.get(entry.revision);
      if (at > index) break;
      if (!state) {
        state = {
          project,
          x: 50,
          y: 50,
          angle: 90,
          description: project.description || "",
          tools: project.tools || [],
          first: timeline[at],
          versions: 0,
        };
      }
      const previous = { x: state.x, y: state.y, angle: state.angle };
      for (const key of ["x", "y", "angle", "description", "tools"]) {
        if (entry[key] !== undefined) state[key] = entry[key];
      }
      state.last = timeline[at];
      state.change = entry;
      state.changedNow = at === index;
      state.previous = previous;
      state.versions += 1;
    }
    return state;
  }

  function allStates(index = current) {
    return projects.map((project) => stateOf(project, index)).filter(Boolean);
  }

  function visibleStates() {
    return allStates().filter((state) => activeFilters.has(state.project.discipline));
  }

  function layout() {
    if (mobile) {
      return { width: 420, height: 570, stage: { x: 22, y: 36, w: 344, h: 500 } };
    }
    const rect = $("drawing-wrap").getBoundingClientRect();
    const ratio = rect.width && rect.height ? rect.width / rect.height : 1000 / 590;
    // Match the drawing to its container so the sheet uses the available space.
    const height = 590;
    const width = Math.round(Math.max(850, Math.min(1600, height * ratio)));
    return { width, height, stage: { x: 66, y: 48, w: width - 132, h: 414 } };
  }

  // On narrow screens the plan is rotated so that upstage is on the left
  // and the audience is on the right. Labels remain upright.
  function point(x, y) {
    const { stage } = layout();
    if (mobile) {
      return {
        x: stage.x + (y / 100) * stage.w,
        y: stage.y + (x / 100) * stage.h,
      };
    }
    return {
      x: stage.x + (x / 100) * stage.w,
      y: stage.y + (y / 100) * stage.h,
    };
  }

  function direction(angle) {
    const radians = (angle * Math.PI) / 180;
    const dx = Math.cos(radians);
    const dy = Math.sin(radians);
    return mobile ? (Math.atan2(dx, dy) * 180) / Math.PI : angle;
  }

  function text(x, y, content, attrs = {}) {
    return svg("text", { x, y, text: content, ...attrs });
  }

  function line(x1, y1, x2, y2, attrs = {}) {
    return svg("line", { x1, y1, x2, y2, ...attrs });
  }

  function drawBackground() {
    const { width, height, stage } = layout();
    const drawing = $("drawing");
    drawing.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const bg = $("background");
    bg.replaceChildren();

    bg.append(
      svg("rect", { x: 0, y: 0, width, height, fill: "url(#minor-grid)" }),
      svg("rect", { x: 0, y: 0, width, height, fill: "url(#major-grid)" }),
      svg("rect", { x: 8, y: 8, width: width - 16, height: height - 16, class: "sheet-border" })
    );

    const right = stage.x + stage.w;
    const bottom = stage.y + stage.h;
    bg.append(svg("rect", { x: stage.x, y: stage.y, width: stage.w, height: stage.h, class: "stage-outline" }));

    // Trusses follow the three main hanging positions.
    for (const [i, y] of [14, 48, 81].entries()) {
      const a = point(0, y);
      const b = point(100, y);
      const truss = svg("g", { class: "truss" });
      if (!mobile) {
        truss.append(line(a.x, a.y - 5, b.x, b.y - 5), line(a.x, a.y + 5, b.x, b.y + 5));
        let d = `M${a.x} ${a.y + 5}`;
        for (let x = a.x, n = 0; x < b.x; x += 16, n += 1) {
          d += `L${Math.min(x + 16, b.x)} ${n % 2 === 0 ? a.y - 5 : a.y + 5}`;
        }
        truss.append(svg("path", { d }));
        truss.append(text(stage.x - 12, a.y + 3, `T${i + 1}`, { "text-anchor": "end", class: "draft-label" }));
      } else {
        truss.append(line(a.x - 4, a.y, a.x - 4, b.y), line(a.x + 4, a.y, a.x + 4, b.y));
        truss.append(text(a.x, stage.y - 12, `T${i + 1}`, { "text-anchor": "middle", class: "draft-label" }));
      }
      bg.append(truss);
    }

    if (!mobile) {
      const center = point(50, 0).x;
      bg.append(
        line(center, stage.y, center, bottom + 12, { class: "center-line" }),
        text(stage.x + 12, stage.y + 18, "UPSTAGE", { class: "draft-label" }),
        text(right - 12, stage.y + 18, "CYCLORAMA", { "text-anchor": "end", class: "draft-label" }),
        text(stage.x, bottom + 21, "STAGE RIGHT", { class: "draft-label" }),
        text(right, bottom + 21, "STAGE LEFT", { "text-anchor": "end", class: "draft-label" }),
        text(center + 8, bottom + 21, "CENTER LINE", { class: "draft-label" })
      );

      // Side wings.
      for (const x of [stage.x, right - 18]) {
        for (const y of [stage.y + 105, stage.y + 245]) {
          bg.append(svg("rect", { x, y, width: 18, height: 48, fill: "url(#hatch)", class: "wing" }));
        }
      }

      // Proscenium and audience seating.
      bg.append(
        line(stage.x - 20, bottom, right + 20, bottom, { class: "proscenium" }),
        line(stage.x - 20, bottom + 6, right + 20, bottom + 6, { class: "stage-outline" })
      );

      const seats = svg("g", { class: "seating" });
      for (let row = 0; row < 3; row += 1) {
        const y = bottom + 35 + row * 25;
        for (let col = 0; col < 24; col += 1) {
          if (col === 11 || col === 12) continue;
          const x = stage.x + 30 + col * ((stage.w - 80) / 23);
          seats.append(svg("path", { d: `M${x} ${y}h20v8h-20z` }));
        }
      }
      bg.append(seats);
      bg.append(
        svg("rect", { x: center - 54, y: bottom + 48, width: 108, height: 25, class: "label-mask" }),
        text(center, bottom + 65, "AUDIENCE", { "text-anchor": "middle", class: "draft-label audience-label" })
      );

      // Dimension line above the stage.
      bg.append(
        line(stage.x, 27, right, 27, { class: "dimension" }),
        line(stage.x, 21, stage.x, 34, { class: "dimension" }),
        line(right, 21, right, 34, { class: "dimension" }),
        svg("rect", { x: center - 100, y: 17, width: 200, height: 18, class: "label-mask" }),
        text(center, 30, "PERFORMANCE AREA", { "text-anchor": "middle", class: "draft-label" })
      );

      // Registration marks.
      for (const [x, y] of [[24, 24], [width - 24, 24], [24, height - 24], [width - 24, height - 24]]) {
        bg.append(svg("path", { d: `M${x - 6} ${y}h12M${x} ${y - 6}v12`, class: "registration" }));
      }
      bg.append(
        text(right + 30, stage.y + 8, "N", { "text-anchor": "middle", class: "draft-label" }),
        svg("path", { d: `M${right + 30} ${stage.y + 18}v32m-6 9 6-9 6 9`, class: "registration" })
      );
    } else {
      bg.append(
        line(stage.x, point(50, 0).y, right + 8, point(50, 0).y, { class: "center-line" }),
        line(right + 5, stage.y - 8, right + 5, bottom + 8, { class: "proscenium" }),
        text(stage.x, height - 17, "UPSTAGE ←", { class: "draft-label" }),
        text(right, height - 17, "AUDIENCE →", { "text-anchor": "end", class: "draft-label" })
      );
      const audienceX = right + 29;
      bg.append(
        text(audienceX, height / 2, "AUDIENCE", {
          "text-anchor": "middle",
          class: "draft-label audience-label",
          transform: `rotate(90 ${audienceX} ${height / 2})`,
        })
      );
      for (let i = 0; i < 12; i += 1) {
        const y = stage.y + 12 + i * 41;
        bg.append(svg("path", { d: `M${right + 12} ${y}h5v22h-5`, class: "seating" }));
      }
    }
  }

  function beamShape(state) {
    const angle = (direction(state.angle) * Math.PI) / 180;
    const kind = state.project.discipline;
    const scale = mobile ? 0.72 : 1;
    const length = (kind === "lighting" ? 125 : kind === "design" ? 100 : kind === "audio" ? 85 : 70) * scale;
    const spread = (kind === "lighting" ? 23 : kind === "design" ? 30 : kind === "audio" ? 32 : 12) * Math.PI / 180;
    const group = svg("g", { class: `beam beam-${kind}`, style: colorStyle(state.project) });

    if (kind === "audio") {
      for (const fraction of [0.45, 0.72, 1]) {
        const r = length * fraction;
        const x1 = Math.cos(angle - spread) * r;
        const y1 = Math.sin(angle - spread) * r;
        const x2 = Math.cos(angle + spread) * r;
        const y2 = Math.sin(angle + spread) * r;
        group.append(svg("path", { d: `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}`, class: "sound-wave" }));
      }
    } else {
      const x1 = Math.cos(angle - spread) * length;
      const y1 = Math.sin(angle - spread) * length;
      const x2 = Math.cos(angle + spread) * length;
      const y2 = Math.sin(angle + spread) * length;
      group.append(
        svg("path", { d: `M0 0L${x1} ${y1}L${x2} ${y2}Z`, class: "beam-fill" }),
        line(0, 0, Math.cos(angle) * length, Math.sin(angle) * length, { class: "beam-axis" })
      );
    }
    return group;
  }

  function symbol(state) {
    const kind = state.project.discipline;
    const angle = direction(state.angle);
    const group = svg("g", { class: "symbol" });
    const rotated = svg("g", { transform: `rotate(${angle})` });

    if (kind === "lighting") {
      rotated.append(
        svg("path", { d: "M-8-23H-23V23H-8", class: "symbol-detail" }),
        svg("path", { d: "M-15-13H8L21-19V19L8 13H-15Z", class: "symbol-body" }),
        line(10, -13, 10, 13, { class: "symbol-detail" })
      );
    } else if (kind === "audio") {
      rotated.append(
        svg("path", { d: "M-18-10H-7L15-23V23L-7 10H-18Z", class: "symbol-body" }),
        line(21, -15, 21, 15, { class: "symbol-detail" })
      );
    } else if (kind === "design") {
      group.append(
        svg("path", { d: "M0-23L20-11.5V11.5L0 23L-20 11.5V-11.5Z", class: "symbol-body" }),
        svg("path", { d: "M-8 7L0-9L8 7Z", class: "symbol-detail" })
      );
    } else {
      group.append(
        svg("rect", { x: -20, y: -18, width: 40, height: 36, rx: 2, class: "symbol-body" }),
        svg("path", { d: "M-7-7L-13 0L-7 7M7-7L13 0L7 7M3-10L-3 10", class: "symbol-detail" })
      );
    }
    group.append(rotated);
    if (mobile) group.setAttribute("transform", "scale(.82)");
    return group;
  }

  function renderFilters() {
    const container = $("filters");
    const focused = document.activeElement?.dataset?.filter;
    container.replaceChildren();

    const all = el("button", {
      type: "button",
      class: "filter filter-all",
      "data-filter": "all",
      "aria-pressed": String(activeFilters.size === disciplineKeys.length),
      text: "All",
      onclick: () => {
        disciplineKeys.forEach((key) => activeFilters.add(key));
        render();
      },
    });
    container.append(all);

    for (const key of disciplineKeys) {
      const item = disciplines[key];
      container.append(el("button", {
        type: "button",
        class: "filter",
        "data-filter": key,
        style: `--discipline: ${item.color};`,
        "aria-pressed": String(activeFilters.has(key)),
        onclick: () => {
          // From the default "all" view, selecting a discipline isolates it.
          // Additional selections combine disciplines.
          if (activeFilters.size === disciplineKeys.length && disciplineKeys.length > 1) {
            activeFilters.clear();
            activeFilters.add(key);
          } else if (activeFilters.has(key)) {
            activeFilters.delete(key);
          } else {
            activeFilters.add(key);
          }
          render();
        },
      }, [
        el("span", { class: "swatch", "aria-hidden": "true" }),
        document.createTextNode(item.label),
      ]));
    }
    if (focused) {
      const next = [...container.querySelectorAll("[data-filter]")].find((node) => node.dataset.filter === focused);
      next?.focus({ preventScroll: true });
    }
  }

  function openCue(id, trigger) {
    stopPlaying();
    const project = projects.find((item) => item.id === id);
    if (!project || !stateOf(project)) return;
    if (!$("cue-sheet").open) returnFocus = trigger || document.activeElement;
    selectedId = id;
    renderCue();
    if (!$("cue-sheet").open) $("cue-sheet").showModal();
    $("cue-sheet").scrollTop = 0;
  }

  function renderPlot() {
    const states = visibleStates();
    const fixtureLayer = $("fixtures");
    const beamLayer = $("beams");
    const ghostLayer = $("ghosts");
    const focusedId = document.activeElement?.getAttribute?.("data-project");
    const focusWasFixture = fixtureLayer.contains(document.activeElement);

    const existing = new Map([...fixtureLayer.children].map((node) => [node.dataset.project, node]));
    const existingBeams = new Map([...beamLayer.children].map((node) => [node.dataset.project, node]));
    const visibleIds = new Set(states.map((state) => state.project.id));

    for (const [id, node] of existing) {
      if (!visibleIds.has(id)) node.remove();
    }
    for (const [id, node] of existingBeams) {
      if (!visibleIds.has(id)) node.remove();
    }
    ghostLayer.replaceChildren();

    for (const state of states) {
      const project = state.project;
      const p = point(state.x, state.y);
      let node = existing.get(project.id);
      let beam = existingBeams.get(project.id);
      const isNew = !node;

      if (isNew) {
        node = svg("g", {
          class: "fixture",
          role: "button",
          tabindex: "0",
          "data-project": project.id,
        });
        node.addEventListener("click", () => openCue(project.id, node));
        node.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openCue(project.id, node);
          }
        });
        const highlight = (on) => {
          document.querySelectorAll("[data-project]").forEach((item) => {
            if (item.dataset.project === project.id) item.classList.toggle("is-highlighted", on);
          });
        };
        node.addEventListener("mouseenter", () => highlight(true));
        node.addEventListener("mouseleave", () => highlight(false));
        node.addEventListener("focus", () => highlight(true));
        node.addEventListener("blur", () => highlight(false));
        fixtureLayer.append(node);
      }
      if (!beam) {
        beam = svg("g", { class: "beam-position", "data-project": project.id });
        beamLayer.append(beam);
      }

      node.setAttribute("style", `${colorStyle(project)} transform: translate(${p.x}px, ${p.y}px);`);
      beam.setAttribute("style", `transform: translate(${p.x}px, ${p.y}px);`);
      node.classList.toggle("changed", state.changedNow);
      node.classList.toggle("entering", isNew);
      beam.classList.toggle("changed", state.changedNow);
      node.setAttribute("aria-label", `${project.name}, ${discipline(project).label}, channel ${project.channel}. Open cue sheet.`);

      const labelY = mobile ? 34 : 41;
      node.replaceChildren(
        svg("circle", { cx: 0, cy: 0, r: mobile ? 29 : 31, class: "hit-area" }),
        svg("circle", { cx: 0, cy: 0, r: mobile ? 25 : 29, class: "focus-ring" }),
        symbol(state),
        text(0, labelY, project.channel, { "text-anchor": "middle", class: "fixture-channel" }),
        text(0, labelY + (mobile ? 14 : 16), project.name, { "text-anchor": "middle", class: "fixture-name" })
      );

      if (state.changedNow) {
        const badgeX = mobile ? 21 : 25;
        const badgeY = mobile ? -21 : -24;
        node.append(
          svg("circle", { cx: badgeX, cy: badgeY, r: mobile ? 8 : 9, class: "change-badge" }),
          text(badgeX, badgeY + 3.5, actionSymbols[state.change.type] || "~", {
            "text-anchor": "middle",
            class: "change-badge-text",
          })
        );
      }

      beam.replaceChildren(beamShape(state));

      if (state.changedNow && state.change.type === "move") {
        const old = point(state.previous.x, state.previous.y);
        const ghost = svg("g", { class: "ghost", style: colorStyle(project) });
        const distance = Math.hypot(p.x - old.x, p.y - old.y) || 1;
        const trim = Math.min(mobile ? 29 : 34, distance / 3);
        const endX = p.x - ((p.x - old.x) / distance) * trim;
        const endY = p.y - ((p.y - old.y) / distance) * trim;
        ghost.append(
          line(old.x, old.y, endX, endY, { class: "move-path", "marker-end": "url(#arrow)" }),
          svg("circle", { cx: old.x, cy: old.y, r: mobile ? 15 : 19, class: "ghost-circle" }),
          text(old.x, old.y + (mobile ? 29 : 34), "PREV.", { "text-anchor": "middle", class: "ghost-label" })
        );
        ghostLayer.append(ghost);
      }
    }

    if (focusWasFixture && focusedId) {
      const replacement = [...fixtureLayer.children].find((node) => node.dataset.project === focusedId);
      if (replacement) replacement.focus({ preventScroll: true });
      else $("plot").focus({ preventScroll: true });
    }

    const total = allStates().length;
    $("plot-count").textContent = `${states.length} OF ${total} CHANNELS`;
    const empty = $("empty-state");
    empty.hidden = states.length > 0;
    if (!states.length) {
      const action = $("empty-action");
      if (!projects.length || !timeline.length) {
        $("empty-message").textContent = "No projects have been added to this plot yet.";
        action.hidden = true;
      } else if (total === 0) {
        $("empty-message").textContent = "No fixtures are on the plot at this revision.";
        action.hidden = false;
        action.textContent = "Go to latest revision";
        action.dataset.action = "latest";
      } else {
        $("empty-message").textContent = activeFilters.size
          ? "No projects in the selected disciplines exist at this revision."
          : "All disciplines are hidden.";
        action.hidden = false;
        action.textContent = "Show all disciplines";
        action.dataset.action = "filters";
      }
    }

    $("plot-hint").textContent = mobile
      ? "Tap a fixture to open its cue sheet. Plan rotated: audience at right."
      : "Select a fixture or audio channel to open its cue sheet.";
  }

  function renderSchedule() {
    const list = $("schedule-list");
    const focused = list.contains(document.activeElement) ? document.activeElement.dataset.project : null;
    const states = visibleStates();
    list.replaceChildren();
    $("schedule-count").textContent = String(states.length).padStart(2, "0");

    if (!states.length) {
      list.append(el("li", { class: "schedule-empty", text: "No channels to display." }));
    }

    for (const state of states) {
      const project = state.project;
      const button = el("button", {
        type: "button",
        class: `schedule-row${state.changedNow ? " changed" : ""}`,
        style: colorStyle(project),
        "data-project": project.id,
        "aria-label": `${project.name}, ${project.channel}, last changed in ${state.last.hash}`,
        onclick: (event) => openCue(project.id, event.currentTarget),
      }, [
        el("span", { class: "schedule-hash", text: state.last.hash }),
        el("span", { class: "schedule-project" }, [
          el("span", { class: "schedule-name", text: project.name }),
          el("span", { class: "schedule-type", text: `${discipline(project).label} · ${project.fixture || ""}` }),
        ]),
        el("span", { class: "schedule-channel", text: project.channel }),
      ]);
      list.append(el("li", {}, [button]));
      if (focused === project.id) button.focus({ preventScroll: true });
    }
    // Focusing before insertion does nothing; restore focus after the list is built.
    if (focused) {
      const replacement = [...list.querySelectorAll("[data-project]")].find((node) => node.dataset.project === focused);
      replacement?.focus({ preventScroll: true });
    }
  }

  function changesAt(index) {
    return allStates(index).filter((state) => state.changedNow);
  }

  function renderTimeline() {
    const revision = timeline[current];
    const slider = $("time-slider");
    slider.max = String(Math.max(0, timeline.length - 1));
    slider.value = String(current);
    slider.disabled = timeline.length < 2;
    slider.setAttribute("aria-valuetext", revision ? `${formatDate(revision.date)}: ${revision.title}` : "No revisions");
    slider.style.setProperty("--progress", `${timeline.length > 1 ? (current / (timeline.length - 1)) * 100 : 0}%`);

    $("prev").disabled = current <= 0;
    $("next").disabled = current >= timeline.length - 1;
    $("latest").disabled = current >= timeline.length - 1;
    $("play").disabled = timeline.length < 2;

    $("revision-hash").textContent = revision ? revision.hash : "—";
    $("revision-title").textContent = revision ? revision.title : "No revisions";
    $("revision-summary").textContent = revision ? revision.summary || "" : "Add revisions to begin the timeline.";
    $("title-revision").textContent = revision ? String(current + 1).padStart(2, "0") : "—";
    $("title-date").textContent = revision ? formatDate(revision.date) : "—";

    const changes = $("change-list");
    const focusedChange = changes.contains(document.activeElement) ? document.activeElement.dataset.project : null;
    changes.replaceChildren();
    for (const state of changesAt(current)) {
      const project = state.project;
      changes.append(el("button", {
        type: "button",
        class: "change-chip",
        style: colorStyle(project),
        "data-project": project.id,
        title: `${actionLabels[state.change.type] || "Changed"}: ${project.name}`,
        "aria-label": `${actionLabels[state.change.type] || "Changed"} ${project.name}. Open cue sheet.`,
        onclick: (event) => openCue(project.id, event.currentTarget),
      }, [
        el("span", { "aria-hidden": "true", text: actionSymbols[state.change.type] || "~" }),
        document.createTextNode(project.name),
      ]));
    }
    if (focusedChange) {
      [...changes.children].find((node) => node.dataset.project === focusedChange)?.focus({ preventScroll: true });
    }

    const blame = $("blame");
    const focusedBlame = blame.contains(document.activeElement) ? document.activeElement.dataset.blame : null;
    blame.replaceChildren();
    blame.style.setProperty("--columns", String(Math.max(1, timeline.length)));

    blame.append(el("div", { class: "blame-corner", text: "DISCIPLINE" }));
    timeline.forEach((item, index) => {
      blame.append(el("button", {
        type: "button",
        class: `blame-date${index === current ? " current" : ""}${index > current ? " future" : ""}`,
        "data-blame": `date-${index}`,
        "aria-label": `Show ${formatDate(item.date)}: ${item.title}`,
        "aria-current": index === current ? "step" : null,
        onclick: () => setTime(index),
      }, [
        el("span", { class: "date-dot", "aria-hidden": "true" }),
        el("span", { class: "date-text" }, mobile
          ? formatDate(item.date).split(" ").map((part) => el("span", { class: "date-part", text: part }))
          : [document.createTextNode(formatDate(item.date))]),
      ]));
    });

    for (const key of disciplineKeys) {
      const item = disciplines[key];
      blame.append(el("div", {
        class: "blame-lane",
        style: `--discipline: ${item.color};`,
      }, [
        el("span", { class: "swatch", "aria-hidden": "true" }),
        document.createTextNode(item.label),
      ]));

      let last = null;
      timeline.forEach((revisionItem, index) => {
        const changed = projects.some((project) =>
          project.discipline === key && historyOf(project).some((entry) => entry.revision === revisionItem.id)
        );
        if (changed) last = revisionItem;
        const description = last
          ? `${item.label}, ${formatDate(revisionItem.date)}: last changed by ${last.hash}, ${last.title}`
          : `${item.label}, ${formatDate(revisionItem.date)}: no changes yet`;
        blame.append(el("button", {
          type: "button",
          class: [
            "blame-cell",
            last ? "filled" : "",
            changed ? "changed" : "",
            index === current ? "current" : "",
            index > current ? "future" : "",
          ].filter(Boolean).join(" "),
          style: `--discipline: ${item.color};`,
          "data-blame": `${key}-${index}`,
          title: description,
          "aria-label": description,
          "aria-current": index === current ? "step" : null,
          onclick: () => setTime(index),
        }, [
          el("span", { class: "blame-hash", text: last ? last.hash : "—" }),
          el("span", { class: "blame-mobile", "aria-hidden": "true", text: changed ? "●" : last ? "·" : "" }),
        ]));
      });
    }

    if (focusedBlame) {
      [...blame.querySelectorAll("[data-blame]")]
        .find((node) => node.dataset.blame === focusedBlame)
        ?.focus({ preventScroll: true });
    }
  }

  function spec(label, value) {
    return el("div", {}, [
      el("dt", { text: label }),
      el("dd", { text: value || "—" }),
    ]);
  }

  function renderCue() {
    const project = projects.find((item) => item.id === selectedId);
    if (!project) return;
    const state = stateOf(project);
    if (!state) {
      closeCue();
      return;
    }
    const dialog = $("cue-sheet");
    dialog.style.setProperty("--discipline", discipline(project).color);
    $("cue-channel").textContent = project.channel;
    $("cue-discipline").textContent = discipline(project).label;
    $("cue-title").textContent = project.name;
    $("cue-description").textContent = state.description;
    $("cue-specs").replaceChildren(
      spec("Role", project.role),
      spec("Fixture type", project.fixture),
      spec("First hung", formatDate(state.first.date)),
      spec("Last change", `${state.last.hash} · ${formatDate(state.last.date)}`),
      spec("Stage position", `X ${Number(state.x).toFixed(1)} / Y ${Number(state.y).toFixed(1)}`),
      spec("Direction", `${state.angle}°`)
    );
    $("cue-tools").replaceChildren(...(state.tools || []).map((tool) => el("li", { text: tool })));
    $("cue-context").textContent = timeline[current]
      ? `Showing this project as of ${formatDate(timeline[current].date)} — ${timeline[current].title}.`
      : "";

    const history = historyOf(project).reverse();
    $("history-count").textContent = `${history.length} ${history.length === 1 ? "COMMIT" : "COMMITS"}`;
    const list = $("history-list");
    const focusedHistory = list.contains(document.activeElement) ? document.activeElement.dataset.revision : null;
    list.replaceChildren();

    for (const entry of history) {
      const index = revisionIndex.get(entry.revision);
      const revision = timeline[index];
      const future = index > current;
      const button = el("button", {
        type: "button",
        class: `history-entry${future ? " future" : ""}${index === current ? " current" : ""}`,
        "data-revision": revision.id,
        "aria-current": index === current ? "step" : null,
        onclick: () => setTime(index),
      }, [
        el("span", { class: "history-meta" }, [
          el("span", { class: "history-hash", text: revision.hash }),
          el("span", { text: formatDate(revision.date) }),
          el("span", { class: "history-action", text: actionLabels[entry.type] || "Changed" }),
        ]),
        el("span", { class: "history-note", text: entry.note || revision.title }),
        future ? el("span", { class: "history-later", text: "Later revision" }) : null,
        index === current ? el("span", { class: "history-later", text: "Viewing this revision" }) : null,
      ]);
      list.append(el("li", { class: future ? "future" : "" }, [button]));
    }
    if (focusedHistory) {
      [...list.querySelectorAll("[data-revision]")]
        .find((node) => node.dataset.revision === focusedHistory)
        ?.focus({ preventScroll: true });
    }

    const visible = visibleStates();
    const navigable = visible.some((item) => item.project.id === project.id) && visible.length > 1;
    $("cue-prev").disabled = !navigable;
    $("cue-next").disabled = !navigable;
    $("cue-footer-note").textContent = data.sample ? "SAMPLE CONTENT — fictional project and history" : profile.name || "";
  }

  function closeCue() {
    if ($("cue-sheet").open) $("cue-sheet").close();
  }

  function navigateCue(delta) {
    const visible = visibleStates();
    const index = visible.findIndex((state) => state.project.id === selectedId);
    if (index < 0 || !visible.length) return;
    selectedId = visible[(index + delta + visible.length) % visible.length].project.id;
    renderCue();
  }

  function render() {
    renderFilters();
    renderPlot();
    renderSchedule();
    renderTimeline();
    if ($("cue-sheet").open) renderCue();
  }

  function setTime(index, options = {}) {
    if (!options.fromPlayback) stopPlaying();
    if (!timeline.length) return;
    current = Math.max(0, Math.min(timeline.length - 1, index));
    render();
    const revision = timeline[current];
    $("announcer").textContent = `${formatDate(revision.date)}: ${revision.title}. ${allStates().length} projects on the plot.`;
  }

  function updatePlayButton() {
    const playing = playTimer !== null;
    $("play-label").textContent = playing ? "Pause" : "Play";
    $("play").setAttribute("aria-label", playing ? "Pause timeline" : "Play timeline");
    $("play-icon").setAttribute("d", playing ? "M5 4h3v12H5zM12 4h3v12h-3z" : "M6 4l10 6-10 6z");
  }

  function stopPlaying() {
    if (playTimer !== null) {
      clearInterval(playTimer);
      playTimer = null;
    }
    updatePlayButton();
  }

  function togglePlaying() {
    if (playTimer !== null) {
      stopPlaying();
      return;
    }
    if (timeline.length < 2) return;
    if (current >= timeline.length - 1) setTime(0);
    playTimer = setInterval(() => {
      if (current >= timeline.length - 1) {
        stopPlaying();
        return;
      }
      setTime(current + 1, { fromPlayback: true });
      if (current >= timeline.length - 1) stopPlaying();
    }, 1800);
    updatePlayButton();
  }

  function init() {
    const name = profile.name || "Personal website";
    document.title = `${name} — ${profile.drawingTitle || "Light & sound plot"}`;
    $("brand-name").textContent = name;
    $("page-title").textContent = profile.headline || name;
    $("intro-text").textContent = profile.intro || "";
    $("plot-title").textContent = profile.drawingTitle || "Light & sound plot";
    $("title-owner").textContent = name;
    $("title-status").textContent = data.sample ? "PROTOTYPE · SAMPLE DATA ONLY" : profile.footer || "";
    for (const id of ["sample-badge", "timeline-sample", "cue-sample"]) $(id).hidden = !data.sample;

    for (const [key, item] of Object.entries(disciplines)) {
      document.documentElement.style.setProperty(`--${key}`, item.color);
    }

    $("prev").addEventListener("click", () => setTime(current - 1));
    $("next").addEventListener("click", () => setTime(current + 1));
    $("latest").addEventListener("click", () => setTime(timeline.length - 1));
    $("play").addEventListener("click", togglePlaying);
    $("time-slider").addEventListener("input", (event) => setTime(Number(event.target.value)));
    $("empty-action").addEventListener("click", (event) => {
      if (event.currentTarget.dataset.action === "latest") setTime(timeline.length - 1);
      else {
        disciplineKeys.forEach((key) => activeFilters.add(key));
        render();
      }
    });

    $("cue-close").addEventListener("click", closeCue);
    $("cue-prev").addEventListener("click", () => navigateCue(-1));
    $("cue-next").addEventListener("click", () => navigateCue(1));
    $("cue-sheet").addEventListener("click", (event) => {
      if (event.target !== $("cue-sheet")) return;
      const rect = $("cue-sheet").getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        closeCue();
      }
    });
    $("cue-sheet").addEventListener("close", () => {
      const id = selectedId;
      selectedId = null;
      let target = returnFocus;
      if (!target || !target.isConnected) {
        target = [...document.querySelectorAll(".fixture, .schedule-row")].find((node) => node.dataset.project === id);
      }
      if (target && target.isConnected) target.focus({ preventScroll: true });
      else $("plot").focus({ preventScroll: true });
      returnFocus = null;
    });

    mobileQuery.addEventListener("change", (event) => {
      mobile = event.matches;
      // Reset layers so symbols don't animate across different coordinate systems.
      $("fixtures").replaceChildren();
      $("beams").replaceChildren();
      drawBackground();
      render();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopPlaying();
    });

    drawBackground();
    render();
    // The rendered timeline can change the space available to the drawing.
    drawBackground();
    renderPlot();

    let lastLayout = JSON.stringify(layout());
    let resizeFrame = null;
    new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        const nextLayout = JSON.stringify(layout());
        if (nextLayout === lastLayout) return;
        lastLayout = nextLayout;
        drawBackground();
        // Reposition existing elements without replaying entry animations.
        for (const state of visibleStates()) {
          const p = point(state.x, state.y);
          for (const layer of [$("fixtures"), $("beams")]) {
            const node = [...layer.children].find((item) => item.dataset.project === state.project.id);
            if (node) {
              node.style.transition = "none";
              node.style.transform = `translate(${p.x}px, ${p.y}px)`;
            }
          }
        }
        renderPlot();
        requestAnimationFrame(() => {
          document.querySelectorAll(".fixture, .beam-position").forEach((node) => {
            node.style.transition = "";
          });
        });
      });
    }).observe($("drawing-wrap"));
  }

  init();
})();
