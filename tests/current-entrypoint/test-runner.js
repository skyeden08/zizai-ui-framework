const app = document.querySelector("#app");
const summary = document.querySelector("#test-summary");
const results = document.querySelector("#test-results");

let passed = 0;
let failed = 0;

function check(name, condition, detail = "") {
  const item = document.createElement("li");
  item.dataset.result = condition ? "pass" : "fail";
  item.textContent = `${condition ? "通過" : "未通過"}：${name}${detail ? `（${detail}）` : ""}`;
  results.append(item);

  if (condition) passed += 1;
  else failed += 1;
}

const regionDefinitions = [
  ["上方區", "zizai-top-region"],
  ["左側區", "zizai-left-region"],
  ["中間區", "zizai-middle-region"],
  ["右側區", "zizai-right-region"]
];

function directChildCount(parent, selector) {
  return parent
    ? parent.querySelectorAll(`:scope > ${selector}`).length
    : 0;
}

function getContainer() {
  return app?.querySelector(":scope > zizai-layout-container") ?? null;
}

function getRegion(container, tagName) {
  return container?.querySelector(`:scope > ${tagName}`) ?? null;
}

async function runTests() {
  check("#app 掛載位置存在", app instanceof HTMLElement);

  // A distinct module URL forces the current entry module body to execute.
  await import("../../src/main.js?run=1");
  check("現行 src/main.js 可載入", true);

  const container = getContainer();
  check("#app 已掛載版面容器", container instanceof HTMLElement);

  check("版面容器 Shadow DOM 已建立", Boolean(container?.shadowRoot));

  const regions = new Map();
  for (const [label, tagName] of regionDefinitions) {
    const region = getRegion(container, tagName);
    regions.set(tagName, region);

    check(`${label}存在`, region instanceof HTMLElement);
    check(`${label} Shadow DOM 已建立`, Boolean(region?.shadowRoot));
  }

  const topRegion = regions.get("zizai-top-region");
  check(
    "上方區未接容器介面",
    topRegion instanceof HTMLElement &&
      !Object.prototype.hasOwnProperty.call(topRegion, "containerInterface")
  );

  for (const [label, tagName] of regionDefinitions.slice(1)) {
    const region = regions.get(tagName);
    check(
      `${label}已接容器介面`,
      region instanceof HTMLElement &&
        Object.prototype.hasOwnProperty.call(region, "containerInterface")
    );
  }

  // A second, distinct module URL reruns main.js without changing src/.
  await import("../../src/main.js?run=2");

  const containerCount = directChildCount(app, "zizai-layout-container");
  const currentContainer = getContainer();
  check(
    "重複執行入口後仍只有一個版面容器",
    containerCount === 1,
    `目前數量：${containerCount}`
  );

  let allRegionsUnique = Boolean(currentContainer);
  const regionCounts = [];

  for (const [label, tagName] of regionDefinitions) {
    const count = directChildCount(currentContainer, tagName);
    regionCounts.push(`${label}：${count}`);
    if (count !== 1) allRegionsUnique = false;
  }

  check(
    "重複執行入口後四個區域各只有一個",
    allRegionsUnique,
    regionCounts.join("；")
  );
}

try {
  await runTests();
  summary.textContent = `測試結束：${passed} 項通過，${failed} 項未通過。`;
  summary.dataset.testStatus = failed === 0 ? "passed" : "failed";
} catch (error) {
  failed += 1;
  summary.textContent = `測試中止：${error instanceof Error ? error.message : String(error)}`;
  summary.dataset.testStatus = "failed";

  const item = document.createElement("li");
  item.dataset.result = "fail";
  item.textContent = summary.textContent;
  results.append(item);
}
