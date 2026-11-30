import { LayoutContainer } from "../../src/components/layout-container.js";
import { LeftRegion } from "../../src/components/left-region.js";
import { MiddleRegion } from "../../src/components/middle-region.js";
import { RightRegion } from "../../src/components/right-region.js?rev=phase9-right-region-2";

let started = false;

async function startTests() {
  if (started) return;
  started = true;

  const results = document.getElementById("results");
  const fixture = document.getElementById("fixture");
  const lines = [];
  let completed = 0;
  let passed = 0;
  let failed = 0;

  const render = (message = "") => {
    if (!results) return;
    results.textContent = [...lines,
      `已完成：${completed} 項；通過：${passed}；未通過：${failed}`,
      message
    ].filter(Boolean).join("\n");
    results.dataset.status = message.startsWith("ERROR") ? "error" : "running";
  };

  const record = (name, condition, detail = "") => {
    completed += 1;
    if (condition) {
      passed += 1;
      lines.push(`PASS  ${name}`);
    } else {
      failed += 1;
      lines.push(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
    }
    render();
  };

  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const width = element => element.getBoundingClientRect().width;
  const near = (a, b, tolerance = 2) => Math.abs(a - b) <= tolerance;

  function defineElement(name, constructor) {
    if (!customElements.get(name)) customElements.define(name, constructor);
  }

  function fillRegion(region, slotName = "") {
    for (let index = 0; index < 36; index += 1) {
      const paragraph = document.createElement("p");
      paragraph.textContent = `${region.localName} 測試內容 ${index + 1}：形成獨立垂直捲動範圍。`;
      if (slotName) paragraph.slot = slotName;
      region.append(paragraph);
    }
  }

  function drag(handle, pointerId, startX, endX) {
    handle.setPointerCapture = () => {};
    handle.dispatchEvent(new PointerEvent("pointerdown", {
      bubbles: true, cancelable: true, pointerId, pointerType: "mouse",
      isPrimary: true, button: 0, buttons: 1, clientX: startX
    }));
    handle.dispatchEvent(new PointerEvent("pointermove", {
      bubbles: true, cancelable: true, pointerId, pointerType: "mouse",
      isPrimary: true, button: 0, buttons: 1, clientX: endX
    }));
    handle.dispatchEvent(new PointerEvent("pointerup", {
      bubbles: true, cancelable: true, pointerId, pointerType: "mouse",
      isPrimary: true, button: 0, clientX: endX
    }));
  }

  try {
    if (!results || !fixture) throw new Error("缺少測試結果區或掛載區");
    if (typeof PointerEvent !== "function") throw new Error("瀏覽器不支援 PointerEvent");

    defineElement("zizai-layout-container", LayoutContainer);
    defineElement("zizai-left-region", LeftRegion);
    defineElement("zizai-middle-region", MiddleRegion);
    defineElement("zizai-right-region", RightRegion);

    const container = document.createElement("zizai-layout-container");
    container.style.height = "36rem";
    const left = document.createElement("zizai-left-region");
    const middle = document.createElement("zizai-middle-region");
    const right = document.createElement("zizai-right-region");

    container.append(left, middle, right);
    fixture.replaceChildren(container);
    container.connectRegion(left);
    container.connectRegion(middle);
    container.connectRegion(right);
    await frame();
    await frame();

    const root = right.shadowRoot;
    const regionFrame = root?.querySelector(".region-frame");
    const dropdownHeader = root?.querySelector('[data-role="dropdown-header"]');
    const dropdownTrigger = root?.querySelector('[data-role="dropdown-trigger"]');
    const dropdownMenu = root?.querySelector('[data-role="dropdown-menu"]');
    const toolbar = root?.querySelector('[data-role="common-toolbar"]');
    const toolbarPlaceholder = root?.querySelector('[data-role="common-toolbar-placeholder"]');
    const content = root?.querySelector('[data-role="region-content"]');
    const coView = root?.querySelector('[data-role="co-view-content"]');
    const coViewSlot = root?.querySelector('slot[name="co-view-content"]');
    const coViewPlaceholder = root?.querySelector('[data-role="co-view-content-placeholder"]');
    const collapseToggle = root?.querySelector('[data-role="collapse-toggle"]');
    const initialWidths = [width(left), width(middle), width(right)];

    record(
      "右側區可獨立載入並建立自身呈現邊界",
      root instanceof ShadowRoot &&
        !!regionFrame &&
        regionFrame.tagName === "SECTION" &&
        regionFrame.classList.contains("region-frame") &&
        regionFrame.getAttribute("aria-label") === "右側區（共視區）" &&
        regionFrame.dataset.rightRegionVersion === "common-toolbar-1"
    );

    record(
      "右側區自身具有下拉標頭、常用工具列及共視內容掛載位置",
      !!dropdownHeader && !!dropdownTrigger && !!dropdownMenu &&
        !!toolbar && !!toolbarPlaceholder && !!content &&
        !!coView && !!coViewSlot && !!coViewPlaceholder &&
        coViewSlot.name === "co-view-content" &&
        coView.contains(coViewSlot) &&
        coViewSlot.contains(coViewPlaceholder)
    );

    record(
      "右側區未預設內容分類、下拉選項或常用工具項目",
      dropdownTrigger?.textContent.trim() === "尚未建立" &&
        dropdownMenu?.querySelectorAll("button, a, input, select, [role='menuitem'], [data-dropdown-option]").length === 0 &&
        toolbarPlaceholder?.textContent.trim() === "尚未建立" &&
        toolbar?.querySelectorAll("button, a, img, svg, input, select, [data-tool], [data-action]").length === 0 &&
        coViewPlaceholder?.textContent.trim() === "尚未建立" &&
        !root.querySelector("[data-category], [data-content-type], [data-role='content-category']")
    );

    record(
      "右側區可作為獨立區域組裝於容器，容器不接管右側區呈現結構",
      container.querySelector(":scope > zizai-right-region") === right &&
        container.shadowRoot.querySelector("slot") !== null &&
        root.contains(regionFrame) &&
        container.shadowRoot.querySelector(".region-frame, .dropdown-header, .common-toolbar, .co-view-content, [data-role='dropdown-header'], [data-role='common-toolbar'], [data-role='co-view-content']") === null
    );

    const control = document.createElement("button");
    control.type = "button";
    control.slot = "co-view-content";
    control.textContent = "區域內部操作測試";
    const output = document.createElement("output");
    output.slot = "co-view-content";
    output.textContent = "0";
    right.append(control, output);

    let regionHandled = 0;
    let containerHandled = 0;
    let valueObservedByContainer = null;
    control.addEventListener("click", () => {
      regionHandled += 1;
      output.textContent = String(regionHandled);
    });
    container.addEventListener("click", () => {
      containerHandled += 1;
      valueObservedByContainer = output.textContent;
    });
    const event = new MouseEvent("click", {
      bubbles: true, composed: true, cancelable: true
    });
    control.dispatchEvent(event);
    const assigned = coViewSlot?.assignedElements() || [];

    record(
      "右側區自身呈現及內部操作獨立於容器",
      assigned.includes(control) && assigned.includes(output) &&
        regionHandled === 1 && output.textContent === "1" &&
        containerHandled === 1 && valueObservedByContainer === "1" &&
        !event.defaultPrevented &&
        container.shadowRoot.querySelector("output, button") === null &&
        !container.hasAttribute("data-operation-state")
    );

    const rightSource = await (await fetch(
      new URL("../../src/components/right-region.js?rev=phase9-right-region-2", import.meta.url)
    )).text();
    record(
      "未建立裝置／情境適配或中間區跨區連接",
      !/@media|matchMedia|innerWidth|mobile|tablet|deviceType/i.test(rightSource) &&
        !/zizai-middle-region|conversation|sendMessage|message-list|result-transfer|cross-region/i.test(rightSource) &&
        root.querySelector("[data-device], [data-responsive], [data-conversation-bridge], [slot='conversation']") === null
    );

    let collapsed = false;
    let expanded = false;
    if (collapseToggle && content) {
      collapseToggle.click();
      const collapsedState = container.getCoordinationSnapshot()
        .find(entry => entry.regionId === "right-region");
      collapsed = content.hidden &&
        collapseToggle.getAttribute("aria-expanded") === "false" &&
        collapsedState?.regionStateRequest?.collapsed === true;
      collapseToggle.click();
      const expandedState = container.getCoordinationSnapshot()
        .find(entry => entry.regionId === "right-region");
      expanded = !content.hidden &&
        collapseToggle.getAttribute("aria-expanded") === "true" &&
        expandedState?.regionStateRequest?.collapsed === false;
    }
    record("既有右側區區域級收合與展開仍正常", collapsed && expanded);

    let widthAdjustment = false;
    const middleHandle = middle.shadowRoot.querySelector('[data-role="resize-handle"]');
    if (middleHandle) {
      const leftBefore = width(left);
      const middleBefore = width(middle);
      const rightBefore = width(right);
      drag(middleHandle, 87, 300, 270);
      await frame();
      widthAdjustment =
        width(middle) < middleBefore - 8 &&
        width(right) > rightBefore + 8 &&
        near(width(left), leftBefore);
    }
    record("既有中／右分隔線調整右側區寬度正常，左側區不受影響", widthAdjustment);

    fillRegion(left);
    fillRegion(middle, "conversation");
    fillRegion(right, "co-view-content");
    await frame();

    const leftContent = left.shadowRoot.querySelector(".region-content");
    const middleContent = middle.shadowRoot.querySelector(".region-content");
    const rightMaxScroll = Math.max(0, content.scrollHeight - content.clientHeight);
    leftContent.scrollTop = 0;
    middleContent.scrollTop = 0;
    content.scrollTop = Math.min(rightMaxScroll * 0.4, rightMaxScroll);
    await frame();

    record(
      "右側區保有自身獨立垂直捲動位置",
      getComputedStyle(content).overflowY === "auto" &&
        rightMaxScroll > 0 &&
        content.scrollTop > 0 &&
        leftContent.scrollTop === 0 &&
        middleContent.scrollTop === 0
    );

    record(
      "左、中、右區初始寬度維持 2:4:4",
      initialWidths.every(value => value > 0) &&
        near(initialWidths[1] / initialWidths[0], 2, 0.05) &&
        near(initialWidths[2] / initialWidths[0], 2, 0.05),
      `實際寬度：${initialWidths.map(value => value.toFixed(1)).join(" / ")}`
    );

    render(failed === 0 ? "測試結束：尚待瀏覽器實測確認" : "測試結束：有項目未通過");
    results.dataset.status = failed === 0 ? "ready-for-browser-test" : "failed";
  } catch (error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    lines.push(`ERROR  ${message}`);
    render(`ERROR 已中止：${message}`);
    if (results) results.dataset.status = "error";
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startTests, { once: true });
} else {
  startTests();
}
