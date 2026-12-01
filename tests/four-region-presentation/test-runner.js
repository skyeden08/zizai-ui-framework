import { LayoutContainer } from "../../src/components/layout-container.js";
import { TopRegion } from "../../src/components/top-region.js";
import { LeftRegion } from "../../src/components/left-region.js";
import { MiddleRegion } from "../../src/components/middle-region.js";
import { RightRegion } from "../../src/components/right-region.js";

const singleRoot = document.querySelector("#single-fixtures");
const combinedRoot = document.querySelector("#combined-fixture");
const summary = document.querySelector("#test-summary");
const output = document.querySelector("#test-results");

let passed = 0;
let failed = 0;
const single = new Map();
const combined = new Map();

const definitions = [
  { id: "top", label: "上方區", tag: "zizai-top-region", Constructor: TopRegion },
  { id: "left", label: "左側區", tag: "zizai-left-region", Constructor: LeftRegion },
  { id: "middle", label: "中間區", tag: "zizai-middle-region", Constructor: MiddleRegion },
  { id: "right", label: "右側區", tag: "zizai-right-region", Constructor: RightRegion }
];

function define(name, Constructor) {
  if (!customElements.get(name)) customElements.define(name, Constructor);
}

function record(name, ok, detail = "") {
  const item = document.createElement("li");
  item.dataset.result = ok ? "pass" : "fail";
  item.textContent = `${ok ? "通過" : "失敗"}：${name}${detail ? `（${detail}）` : ""}`;
  output.append(item);
  if (ok) passed += 1;
  else failed += 1;
}

async function check(name, operation) {
  try {
    const result = await operation();
    record(name, result === true, result === true ? "" : String(result || "條件不成立"));
  } catch (error) {
    record(name, false, error instanceof Error ? error.message : String(error));
  }
}

function createRegion(definition) {
  const element = document.createElement(definition.tag);
  return element;
}

function shadowText(element) {
  return element?.shadowRoot?.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

function hasPlaceholder(element, text = "尚未建立") {
  return shadowText(element).includes(text);
}

function hasTextIn(element, selector, text = "尚未建立") {
  return Boolean(element?.shadowRoot?.querySelector(selector)?.textContent?.includes(text));
}

function addSingleFixtures() {
  for (const definition of definitions) {
    const card = document.createElement("section");
    card.className = "single-case";
    const title = document.createElement("h3");
    title.className = "case-title";
    title.textContent = `${definition.label}｜單獨呈現`;
    const mount = document.createElement("div");
    mount.className = "single-mount";
    const element = createRegion(definition);
    mount.append(element);
    card.append(title, mount);
    singleRoot.append(card);
    single.set(definition.id, element);
  }
}

function addCombinedFixture() {
  const container = document.createElement("zizai-layout-container");
  container.style.width = "100%";
  container.style.height = "100%";
  combinedRoot.append(container);
  for (const definition of definitions) {
    const element = createRegion(definition);
    container.append(element);
    if (definition.id !== "top") container.connectRegion(element);
    combined.set(definition.id, element);
  }
  return container;
}

function visible(element) {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function contentFor(id, element) {
  if (id === "left") return element.shadowRoot.querySelector("#left-region-content");
  if (id === "middle") return element.shadowRoot.querySelector("#region-content");
  if (id === "right") return element.shadowRoot.querySelector('[data-role="region-content"]');
  return null;
}

async function run() {
  for (const [name, Constructor] of [
    ["zizai-layout-container", LayoutContainer],
    ["zizai-top-region", TopRegion],
    ["zizai-left-region", LeftRegion],
    ["zizai-middle-region", MiddleRegion],
    ["zizai-right-region", RightRegion]
  ]) define(name, Constructor);

  addSingleFixtures();
  const container = addCombinedFixture();
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  record("單獨呈現｜四個獨立測試夾具均已建立", single.size === 4);
  record("單獨呈現｜上方區 Shadow DOM 與基本呈現存在",
    Boolean(single.get("top")?.shadowRoot?.querySelector('[role="banner"][aria-label="上方區"]')) &&
    hasPlaceholder(single.get("top"), "上方區內容尚未建立") &&
    !single.get("top").shadowRoot.querySelector('[data-role="collapse-toggle"]'));
  record("單獨呈現｜左側區基本呈現與尚未建立提示存在",
    Boolean(single.get("left")?.shadowRoot?.querySelector('[aria-label="左側區"]')) &&
    hasPlaceholder(single.get("left")) &&
    Boolean(single.get("left")?.shadowRoot?.querySelector('[data-role="collapse-toggle"]')));
  record("單獨呈現｜中間區基本呈現與尚未建立提示存在",
    Boolean(single.get("middle")?.shadowRoot?.querySelector('[aria-label="中間區對話方塊"]')) &&
    hasPlaceholder(single.get("middle")) &&
    Boolean(single.get("middle")?.shadowRoot?.querySelector('[data-role="dropdown-trigger"]')));
  record("單獨呈現｜中間區對話呈現位置與輸入位置各自存在",
    Boolean(single.get("middle")?.shadowRoot?.querySelector('[data-role="conversation-position"]')) &&
    Boolean(single.get("middle")?.shadowRoot?.querySelector('[data-role="input-position"]')) &&
    shadowText(single.get("middle")).includes("對話呈現位置") &&
    shadowText(single.get("middle")).includes("對話輸入位置") &&
    hasTextIn(single.get("middle"), '[data-role="conversation-position"] slot') &&
    hasTextIn(single.get("middle"), '[data-role="input-position"] slot'));
  record("單獨呈現｜右側區基本呈現與尚未建立提示存在",
    Boolean(single.get("right")?.shadowRoot?.querySelector('[aria-label="右側區（共視區）"]')) &&
    hasPlaceholder(single.get("right")));
  record("單獨呈現｜右側區下拉選單標頭、常用工具列、共視內容區三塊位置存在",
    Boolean(single.get("right")?.shadowRoot?.querySelector('[data-role="dropdown-header"]')) &&
    Boolean(single.get("right")?.shadowRoot?.querySelector('[data-role="common-toolbar"]')) &&
    Boolean(single.get("right")?.shadowRoot?.querySelector('[data-role="co-view-content"]')) &&
    hasTextIn(single.get("right"), '[data-role="dropdown-menu"]') &&
    hasTextIn(single.get("right"), '[data-role="common-toolbar-placeholder"]') &&
    hasTextIn(single.get("right"), '[data-role="co-view-content-placeholder"]'));

  for (const id of ["top", "left", "middle", "right"]) {
    record(`單獨呈現｜${definitions.find((item) => item.id === id).label}獨立測試區可見`,
      visible(single.get(id)));
  }

  for (const id of ["left", "middle", "right"]) {
    const element = single.get(id);
    const content = contentFor(id, element);
    const toggle = element.shadowRoot.querySelector('[data-role="collapse-toggle"]');
    await check(`單獨呈現｜${id} 區收合操作由自身控制`, () => {
      if (!content || !toggle) return "缺少區域自身的內容或收合控制";
      toggle.click();
      const collapsed = content.hidden === true;
      toggle.click();
      const expanded = content.hidden === false;
      return collapsed && expanded;
    });
  }

  for (const id of ["middle", "right"]) {
    const element = single.get(id);
    const trigger = element.shadowRoot.querySelector('[data-role="dropdown-trigger"]');
    const menu = element.shadowRoot.querySelector('[data-role="dropdown-menu"]');
    await check(`單獨呈現｜${id} 區下拉選單狀態由自身控制`, () => {
      if (!trigger || !menu) return "缺少下拉選單標頭或選單";
      trigger.click();
      const opened = menu.hidden === false;
      trigger.click();
      const closed = menu.hidden === true;
      return opened && closed;
    });
  }

  record("單獨呈現｜未建立容器介面時，各區仍可建立自身呈現",
    ["top", "left", "middle", "right"].every((id) =>
      Boolean(single.get(id)?.shadowRoot) &&
      !Object.prototype.hasOwnProperty.call(single.get(id), "containerInterface")
    ));

  record("組合呈現｜容器與四區均存在且各有獨立 Shadow DOM",
    Boolean(container.shadowRoot) &&
    ["top", "left", "middle", "right"].every((id) =>
      Boolean(combined.get(id)?.shadowRoot) &&
      combined.get(id).parentElement === container
    ));
  record("組合呈現｜容器只提供自身樣式與 slot，不包含四區內部呈現節點",
    container.shadowRoot.querySelector("slot") !== null &&
    container.shadowRoot.querySelectorAll("*").length === 2 &&
    ["top", "left", "middle", "right"].every((id) =>
      !container.shadowRoot.querySelector(combined.get(id).tagName)
    ));
  record("組合呈現｜上方區不接容器介面，左、中、右區各自接既有介面",
    !Object.prototype.hasOwnProperty.call(combined.get("top"), "containerInterface") &&
    ["left", "middle", "right"].every((id) =>
      Object.prototype.hasOwnProperty.call(combined.get(id), "containerInterface")
    ) &&
    container.getCoordinationSnapshot().length === 3);
  record("組合呈現｜四區各自基本呈現及尚未建立提示仍存在",
    hasPlaceholder(combined.get("top"), "上方區內容尚未建立") &&
    hasPlaceholder(combined.get("left")) &&
    hasTextIn(combined.get("middle"), '[data-role="conversation-position"] slot') &&
    hasTextIn(combined.get("middle"), '[data-role="input-position"] slot') &&
    hasTextIn(combined.get("right"), '[data-role="dropdown-menu"]') &&
    hasTextIn(combined.get("right"), '[data-role="common-toolbar-placeholder"]') &&
    hasTextIn(combined.get("right"), '[data-role="co-view-content-placeholder"]'));
  record("組合呈現｜右側區三塊內容位置同時存在",
    Boolean(combined.get("right").shadowRoot.querySelector('[data-role="dropdown-header"]')) &&
    Boolean(combined.get("right").shadowRoot.querySelector('[data-role="common-toolbar"]')) &&
    Boolean(combined.get("right").shadowRoot.querySelector('[data-role="co-view-content"]')));
  record("組合呈現｜中間區對話呈現位置與輸入位置同時存在",
    Boolean(combined.get("middle").shadowRoot.querySelector('[data-role="conversation-position"]')) &&
    Boolean(combined.get("middle").shadowRoot.querySelector('[data-role="input-position"]')));
  record("組合呈現｜四區在同一容器中均有可見版面區域",
    ["top", "left", "middle", "right"].every((id) => visible(combined.get(id))));

  const initialContents = new Map(
    ["left", "middle", "right"].map((id) => [id, contentFor(id, combined.get(id))])
  );
  const leftToggle = combined.get("left").shadowRoot.querySelector('[data-role="collapse-toggle"]');
  await check("組合呈現｜左側區操作只改變左側區自身內容，不改變中間區與右側區內容", () => {
    const middleBefore = initialContents.get("middle").hidden;
    const rightBefore = initialContents.get("right").hidden;
    leftToggle.click();
    const isolated = initialContents.get("left").hidden === true &&
      initialContents.get("middle").hidden === middleBefore &&
      initialContents.get("right").hidden === rightBefore;
    leftToggle.click();
    return isolated && initialContents.get("left").hidden === false;
  });

  const middleToggle = combined.get("middle").shadowRoot.querySelector('[data-role="collapse-toggle"]');
  await check("組合呈現｜中間區操作只改變中間區自身內容，不改變左側區與右側區內容", () => {
    const leftBefore = initialContents.get("left").hidden;
    const rightBefore = initialContents.get("right").hidden;
    middleToggle.click();
    const isolated = initialContents.get("middle").hidden === true &&
      initialContents.get("left").hidden === leftBefore &&
      initialContents.get("right").hidden === rightBefore;
    middleToggle.click();
    return isolated && initialContents.get("middle").hidden === false;
  });

  const rightToggle = combined.get("right").shadowRoot.querySelector('[data-role="collapse-toggle"]');
  await check("組合呈現｜右側區操作只改變右側區自身內容，不改變左側區與中間區內容", () => {
    const leftBefore = initialContents.get("left").hidden;
    const middleBefore = initialContents.get("middle").hidden;
    rightToggle.click();
    const isolated = initialContents.get("right").hidden === true &&
      initialContents.get("left").hidden === leftBefore &&
      initialContents.get("middle").hidden === middleBefore;
    rightToggle.click();
    return isolated && initialContents.get("right").hidden === false;
  });

  await check("組合呈現｜中間區下拉選單操作不改變右側區下拉選單狀態", () => {
    const middleTrigger = combined.get("middle").shadowRoot.querySelector('[data-role="dropdown-trigger"]');
    const middleMenu = combined.get("middle").shadowRoot.querySelector('[data-role="dropdown-menu"]');
    const rightMenu = combined.get("right").shadowRoot.querySelector('[data-role="dropdown-menu"]');
    const rightBefore = rightMenu.hidden;
    middleTrigger.click();
    const isolated = middleMenu.hidden === false && rightMenu.hidden === rightBefore;
    middleTrigger.click();
    return isolated && middleMenu.hidden === true;
  });

  await check("組合呈現｜右側區下拉選單操作不改變中間區下拉選單狀態", () => {
    const middleMenu = combined.get("middle").shadowRoot.querySelector('[data-role="dropdown-menu"]');
    const rightTrigger = combined.get("right").shadowRoot.querySelector('[data-role="dropdown-trigger"]');
    const rightMenu = combined.get("right").shadowRoot.querySelector('[data-role="dropdown-menu"]');
    const middleBefore = middleMenu.hidden;
    rightTrigger.click();
    const isolated = rightMenu.hidden === false && middleMenu.hidden === middleBefore;
    rightTrigger.click();
    return isolated && rightMenu.hidden === true;
  });

  record("組合呈現｜容器協調紀錄只包含左、中、右區的區域層級介面，不含上方區",
    container.getCoordinationSnapshot().length === 3 &&
    !container.getCoordinationSnapshot().some((entry) => entry.regionId === "top-region"));

  record("組合呈現｜各區內部呈現仍位於各自 Shadow DOM，容器未接管區域內容",
    ["top", "left", "middle", "right"].every((id) =>
      combined.get(id).shadowRoot.querySelector(".region-frame, .surface") !== null
    ));

  summary.textContent = `測試結束：${passed} 項通過，${failed} 項失敗。`;
  summary.dataset.testStatus = failed === 0 ? "passed" : "failed";
}

run().catch((error) => {
  record("測試程式未預期中止", false, error instanceof Error ? error.message : String(error));
  summary.textContent = `測試中止：${passed} 項通過，${failed} 項失敗。`;
  summary.dataset.testStatus = "failed";
});
