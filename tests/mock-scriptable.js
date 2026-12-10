"use strict";

class Size {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }
}

class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}

class Color {
  constructor(value, alpha = 1) {
    this.value = value;
    this.alpha = alpha;
  }
}

class Font {
  constructor(size, weight) {
    this.size = size;
    this.weight = weight;
  }
  static systemFont(size) { return new Font(size, "regular"); }
  static mediumSystemFont(size) { return new Font(size, "medium"); }
  static semiboldSystemFont(size) { return new Font(size, "semibold"); }
  static boldSystemFont(size) { return new Font(size, "bold"); }
}

class LinearGradient {
  constructor() {
    this.colors = [];
    this.locations = [];
    this.startPoint = new Point(0, 0);
    this.endPoint = new Point(1, 1);
  }
}

class WidgetText {
  constructor(value) {
    this.type = "text";
    this.value = String(value);
    this.font = Font.systemFont(10);
    this.textColor = new Color("#ffffff");
    this.textOpacity = 1;
    this.lineLimit = 1;
    this.minimumScaleFactor = 1;
    this.alignment = "left";
  }
  centerAlignText() { this.alignment = "center"; }
  leftAlignText() { this.alignment = "left"; }
  rightAlignText() { this.alignment = "right"; }
}

function charWidth(char, size) {
  if (/[0-9]/.test(char)) return size * 0.61;
  if (char === ":") return size * 0.29;
  if (char === ".") return size * 0.28;
  if (char === "·") return size * 0.4;
  if (char === "—" || char === "–") return size * 0.75;
  if (char === " ") return size * 0.29;
  if (char === "✦") return size * 0.9;
  if (char === "%") return size * 0.8;
  if (/[А-ЯЁ]/.test(char)) return size * 0.66;
  if (/[а-яё]/.test(char)) return size * 0.54;
  return size * 0.55;
}

function textWidth(text, font) {
  let width = 0;
  for (const char of text) width += charWidth(char, font.size);
  if (font.weight === "bold" || font.weight === "semibold") width *= 1.035;
  return width;
}

class WidgetStack {
  constructor(kind = "stack") {
    this.type = kind;
    this.children = [];
    this.layout = "vertical";
    this.spacing = 0;
    this.padding = { top: 0, left: 0, bottom: 0, right: 0 };
    this.size = null;
    this.backgroundColor = null;
    this.backgroundGradient = null;
    this.cornerRadius = 0;
    this.borderWidth = 0;
    this.borderColor = null;
  }
  layoutHorizontally() { this.layout = "horizontal"; }
  layoutVertically() { this.layout = "vertical"; }
  centerAlignContent() { this.alignment = "center"; }
  topAlignContent() { this.alignment = "top"; }
  bottomAlignContent() { this.alignment = "bottom"; }
  setPadding(top, left, bottom, right) {
    this.padding = { top, left, bottom, right };
  }
  addText(value) {
    const node = new WidgetText(value);
    this.children.push(node);
    return node;
  }
  addStack() {
    const node = new WidgetStack("stack");
    this.children.push(node);
    return node;
  }
  addSpacer(length) {
    const node = new WidgetStack("spacer");
    if (length !== undefined) node.size = new Size(length, length);
    this.children.push(node);
    return node;
  }
  presentSmall() { return Promise.resolve(); }
  presentMedium() { return Promise.resolve(); }
  presentLarge() { return Promise.resolve(); }
}

class ListWidget extends WidgetStack {
  constructor() {
    super("widget");
    this.refreshAfterDate = null;
  }
}

function naturalWidth(node) {
  if (node.type === "text") return textWidth(node.value, node.font);
  if (node.type === "spacer") return node.size ? node.size.width : 0;

  const horizontalPadding = node.padding.left + node.padding.right;
  if (node.size && node.size.width > 0 && node.type !== "widget") {
    return node.size.width;
  }
  if (node.layout === "horizontal") {
    let width = 0;
    node.children.forEach((child, index) => {
      if (index > 0) width += node.spacing;
      width += naturalWidth(child);
    });
    return width + horizontalPadding;
  }
  let max = 0;
  for (const child of node.children) max = Math.max(max, naturalWidth(child));
  return max + horizontalPadding;
}

function naturalHeight(node) {
  if (node.type === "text") return node.font.size * 1.22;
  if (node.type === "spacer") return node.size ? node.size.height : 0;
  const verticalPadding = node.padding.top + node.padding.bottom;
  if (node.size && node.size.height > 0 && node.type !== "widget") {
    return node.size.height;
  }
  if (node.layout === "horizontal") {
    let max = 0;
    for (const child of node.children) max = Math.max(max, naturalHeight(child));
    return max + verticalPadding;
  }
  let height = 0;
  node.children.forEach((child, index) => {
    if (index > 0) height += node.spacing;
    height += naturalHeight(child);
  });
  return height + verticalPadding;
}

function flatten(node, path, result, availableWidth, availableHeight) {
  const record = {
    path,
    type: node.type,
    width: naturalWidth(node),
    height: naturalHeight(node),
    availableWidth,
    availableHeight,
    text: node.type === "text" ? node.value : undefined,
    font: node.type === "text" ? node.font.size : undefined,
    padding: node.padding,
    layout: node.layout,
  };
  result.push(record);

  if (node.type === "text" || node.type === "spacer") return;

  const innerWidth = Math.max(0, availableWidth - node.padding.left - node.padding.right);
  const innerHeight = Math.max(0, availableHeight - node.padding.top - node.padding.bottom);

  if (node.layout === "horizontal") {
    let used = 0;
    const widths = node.children.map((child) => naturalWidth(child));
    const fixed = widths.reduce((sum, width) => sum + width, 0) + node.spacing * Math.max(0, node.children.length - 1);
    const flexible = Math.max(0, innerWidth - fixed);
    let flexibleCount = 0;
    node.children.forEach((child) => {
      if (child.type === "spacer" && !child.size) flexibleCount += 1;
    });
    node.children.forEach((child, index) => {
      let childWidth = widths[index];
      if (child.type === "spacer" && !child.size && flexibleCount > 0) {
        childWidth = flexible / flexibleCount;
      }
      flatten(
        child,
        `${path}.${index}`,
        result,
        childWidth,
        Math.max(0, innerHeight - node.padding.top - node.padding.bottom)
      );
      used += childWidth;
    });
    record.usedWidth = used;
    record.overflowX = Math.max(0, used - innerWidth);
  } else {
    let used = 0;
    for (let index = 0; index < node.children.length; index += 1) {
      const child = node.children[index];
      used += naturalHeight(child);
      if (index > 0) used += node.spacing;
      flatten(child, `${path}.${index}`, result, innerWidth, Math.max(0, naturalHeight(child)));
    }
    record.usedHeight = used;
    record.overflowY = Math.max(0, used - innerHeight);
  }
}

function inspect(widget, family) {
  const dimensions = {
    small: { width: 158, height: 158 },
    medium: { width: 338, height: 158 },
    large: { width: 338, height: 354 },
  }[family];
  const result = [];
  flatten(widget, "root", result, dimensions.width, dimensions.height);
  return { dimensions, nodes: result };
}

function layout(widget, width, height) {
  widget.geom = { x: 0, y: 0, width, height };

  function place(node, x, y, w, h) {
    node.geom = { x, y, width: w, height: h };
    if (node.type === "text" || node.type === "spacer") return;

    const innerX = x + node.padding.left;
    const innerY = y + node.padding.top;
    const innerW = Math.max(0, w - node.padding.left - node.padding.right);
    const innerH = Math.max(0, h - node.padding.top - node.padding.bottom);

    if (node.layout === "horizontal") {
      const widths = node.children.map((child) => {
        if (child.type === "spacer") return child.size ? child.size.width : 0;
        if (child.size && child.size.width > 0) return child.size.width;
        return naturalWidth(child);
      });
      const fixed = widths.reduce((sum, value) => sum + value, 0) + node.spacing * Math.max(0, node.children.length - 1);
      const flexCount = node.children.filter((child) => child.type === "spacer" && !child.size).length;
      const extra = Math.max(0, innerW - fixed);
      const flexWidth = flexCount > 0 ? extra / flexCount : 0;

      let cursor = innerX;
      let maxHeight = 0;
      node.children.forEach((child, index) => {
        let childWidth = widths[index];
        if (child.type === "spacer" && !child.size) childWidth = flexWidth;
        let childHeight;
        if (child.type === "spacer") childHeight = child.size ? child.size.height : innerH;
        else if (child.size && child.size.height > 0) childHeight = child.size.height;
        else childHeight = naturalHeight(child);

        let childY = innerY;
        if (node.alignment === "center") childY = innerY + Math.max(0, (innerH - childHeight) / 2);
        if (node.alignment === "bottom") childY = innerY + Math.max(0, innerH - childHeight);

        place(child, cursor, childY, childWidth, childHeight);
        cursor += childWidth + node.spacing;
        maxHeight = Math.max(maxHeight, childHeight);
      });
    } else {
      const heights = node.children.map((child) => {
        if (child.type === "spacer") return child.size ? child.size.height : 0;
        if (child.size && child.size.height > 0) return child.size.height;
        return naturalHeight(child);
      });
      const fixed = heights.reduce((sum, value) => sum + value, 0) + node.spacing * Math.max(0, node.children.length - 1);
      const flexCount = node.children.filter((child) => child.type === "spacer" && !child.size).length;
      const extra = Math.max(0, innerH - fixed);
      const flexHeight = flexCount > 0 ? extra / flexCount : 0;

      let cursor = innerY;
      node.children.forEach((child, index) => {
        let childHeight = heights[index];
        if (child.type === "spacer" && !child.size) childHeight = flexHeight;
        let childWidth = innerW;
        if (child.size && child.size.width > 0) childWidth = child.size.width;
        place(child, innerX, cursor, childWidth, childHeight);
        cursor += childHeight + node.spacing;
      });
    }
  }

  place(widget, 0, 0, width, height);
  return widget;
}

function serialize(node) {
  const output = {
    type: node.type,
    x: node.geom ? node.geom.x : 0,
    y: node.geom ? node.geom.y : 0,
    width: node.geom ? node.geom.width : 0,
    height: node.geom ? node.geom.height : 0,
    layout: node.layout,
    padding: node.padding,
    spacing: node.spacing,
    cornerRadius: node.cornerRadius,
    borderWidth: node.borderWidth,
    backgroundColor: node.backgroundColor,
    borderColor: node.borderColor,
    alignment: node.alignment,
    text: node.type === "text" ? node.value : null,
    font: node.type === "text" ? node.font : null,
    textColor: node.type === "text" ? node.textColor : null,
    textOpacity: node.type === "text" ? node.textOpacity : 1,
    textAlignment: node.type === "text" ? node.alignment : null,
    children: node.children ? node.children.map(serialize) : [],
  };
  return output;
}

function renderTree(widget, family) {
  const dimensions = {
    small: { width: 158, height: 158 },
    medium: { width: 338, height: 158 },
    large: { width: 338, height: 354 },
  }[family];
  layout(widget, dimensions.width, dimensions.height);
  return { dimensions, tree: serialize(widget) };
}

module.exports = {
  Size,
  Point,
  Color,
  Font,
  LinearGradient,
  WidgetText,
  WidgetStack,
  ListWidget,
  textWidth,
  inspect,
  renderTree,
  serialize,
};
