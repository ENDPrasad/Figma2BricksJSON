// Utility: Convert Figma RGB object to HEX
function rgbToHex(color) {
  if (!color) return "#000000";
  const r = Math.round((color.r || 0) * 255);
  const g = Math.round((color.g || 0) * 255);
  const b = Math.round((color.b || 0) * 255);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Enhanced Bricks styles extraction
function getBricksStyles(node) {
  const fills = node.fills && node.fills[0] ? node.fills[0] : null;
  const strokes = node.strokes && node.strokes[0] ? node.strokes[0] : null;

  return {
    _display: node.layoutMode || "NONE",
    _direction: node.layoutMode === "VERTICAL" ? "column" : "row",
    _justifyContent: node.primaryAxisAlign || "flex-start",
    _alignItems: node.counterAxisAlign || "flex-start",
    _width: node.width ? node.width + "px" : "auto",
    _height: node.height ? node.height + "px" : "auto",
    _padding: node.padding || { top: 0, right: 0, bottom: 0, left: 0 },
    _background: fills && fills.type === "SOLID" ? { color: rgbToHex(fills.color) } : {},
    _border: strokes
      ? {
          color: rgbToHex(strokes.color),
          width: node.strokeWeight || 0,
          radius: node.cornerRadius || 0
        }
      : { width: 0, color: "#000000", radius: 0 },
    _overflow: node.clipsContent ? "hidden" : "visible",
    _position: node.absoluteTransform ? "absolute" : "relative",
    _zIndex: node.zIndex || 0,
    _typography:
      node.type === "TEXT"
        ? {
            color: fills ? rgbToHex(fills.color) : "#000000",
            "font-family": node.fontName ? node.fontName.family : "Inter",
            "font-weight": node.fontName ? node.fontName.style : "Regular",
            "font-size": node.fontSize ? node.fontSize + "px" : "16px",
            "line-height": node.lineHeight
              ? node.lineHeight.value + (node.lineHeight.unit === "PIXELS" ? "px" : "em")
              : "1.2em",
            "text-align": node.textAlignHorizontal ? node.textAlignHorizontal.toLowerCase() : "left"
          }
        : {}
  };
}

// Recursive function to map nodes
function mapNode(node, parentId = 0, componentMapping = {}) {
  const id = node.id;
  const mapped = {
    name: node.type.toLowerCase(),
    componentType: componentMapping[id] || "section", // default to section if not mapped
    settings: getBricksStyles(node),
    children: [],
    parent: parentId,
    id
  };

  if (node.children && node.children.length > 0) {
    mapped.children = node.children.map(child => mapNode(child, id, componentMapping));
  }

  return mapped;
}

// Store temporary component mapping
let componentMapping = {};

// Listen to UI messages
figma.ui.onmessage = msg => {
  if (msg.type === "set-component-type") {
    const nodeId = msg.nodeId;
    const type = msg.componentType;
    componentMapping[nodeId] = type;
    figma.notify(`✅ Component type set for node ${nodeId}: ${type}`);
  }

  if (msg.type === "convert-json") {
    const selection = figma.currentPage.selection;
    if (selection.length === 0) {
      figma.notify("❌ Please select a frame to convert.");
      return;
    }

    const frame = selection[0];
    const content = mapNode(frame, 0, componentMapping);

    figma.ui.postMessage({
      type: "show-json",
      json: JSON.stringify(
        {
          sourceUrl: "",
          source: "Fig2JSON",
          version: "1.0.0",
          content: Array.isArray(content) ? content : [content]
        },
        null,
        2
      )
    });
  }
};

// Main: show UI
figma.showUI(__html__, { width: 600, height: 500 });

// Send current selection info to UI
function sendSelection() {
  const selection = figma.currentPage.selection;
  if (selection.length > 0) {
    const node = selection[0];
    figma.ui.postMessage({
      type: "selected-node",
      id: node.id,
      name: node.name
    });
  } else {
    figma.ui.postMessage({
      type: "selected-node",
      id: null,
      name: "None"
    });
  }
}

// Listen to UI messages
figma.ui.onmessage = msg => {
  if (msg.type === "request-selection") {
    sendSelection();
  }

  if (msg.type === "set-component-type") {
    const nodeId = msg.nodeId;
    const type = msg.componentType;
    componentMapping[nodeId] = type;
    figma.notify(`✅ Component type set for node ${nodeId}: ${type}`);
  }

  if (msg.type === "convert-json") {
    const selection = figma.currentPage.selection;
    if (selection.length === 0) {
      figma.notify("❌ Please select a frame to convert.");
      return;
    }

    const frame = selection[0];
    const content = mapNode(frame, 0, componentMapping);

    figma.ui.postMessage({
      type: "show-json",
      json: JSON.stringify(
        {
          sourceUrl: "",
          source: "Fig2JSON",
          version: "1.0.0",
          content: Array.isArray(content) ? content : [content]
        },
        null,
        2
      )
    });
  }
};

// Optional: Update UI whenever selection changes in Figma
figma.on("selectionchange", () => {
  sendSelection();
});

