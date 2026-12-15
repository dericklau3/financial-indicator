import React from "react";
import { loadCryptoFearGreed } from "../data/crypto-fear-greed.js";
import { loadVixSnapshot } from "../data/vix.js";
const h = React.createElement;
const formatPercent = (value) => (typeof value === "number" ? value.toFixed(0) : "--");

const breadthWidgets = [
  {
    symbol: "INDEX:NCTW",
    label: "NCTW",
    title: "Nasdaq Comp Stocks Above 20-Day Average",
    pageUrl: "https://www.tradingview.com/symbols/INDEX-NCTW/",
  },
  {
    symbol: "INDEX:S5TW",
    label: "S5TW",
    title: "S&P 500 Stocks Above 20-Day Average",
    pageUrl: "https://www.tradingview.com/symbols/INDEX-S5TW/",
  },
  {
    symbol: "INDEX:S5FI",
    label: "S5FI",
    title: "S&P 500 Stocks Above 50-Day Average",
    pageUrl: "https://www.tradingview.com/symbols/INDEX-S5FI/",
  },
];

function TradingViewQuote({ widget }) {
  const containerRef = React.useRef(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    container.innerHTML = "";

    const widgetHost = document.createElement("div");
    widgetHost.className = "tradingview-widget-container__widget";
    container.appendChild(widgetHost);

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js";
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbol: widget.symbol,
      width: "100%",
      isTransparent: true,
      colorTheme: "dark",
      locale: "en",
    });
    script.onerror = () => {
      const link = document.createElement("a");
      link.className = "tradingview-card__fallback";
      link.href = widget.pageUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "行情加载失败，打开 TradingView";
      widgetHost.replaceChildren(link);
    };
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [widget.symbol]);

  return h(
    "div",
    {
      className: "tradingview-card__body tradingview-widget-container",
      "data-symbol": widget.symbol,
      ref: containerRef,
    },
    h(
      "a",
      {
        className: "tradingview-card__fallback",
        href: widget.pageUrl,
        target: "_blank",
        rel: "noopener noreferrer",
      },
      "打开 TradingView"
    )
  );
}

function TradingViewCard({ widget }) {
  return h(
    "article",
    { className: "tradingview-card" },
    h(
      "a",
      {
        className: "tradingview-card__header",
        href: widget.pageUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        title: "打开 TradingView 页面",
      },
      h("span", { className: "tradingview-card__symbol" }, widget.label),
      h("span", { className: "tradingview-card__title" }, widget.title)
    ),
    h(TradingViewQuote, { widget })
  );
}

function MetricCard({ title, value, sourceUrl, detail }) {
  return h(
    "article",
    { className: "metric-card" },
    h(
      "p",
      { className: "metric-card__title" },
      h("a", {
        href: sourceUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "metric-card__source-link",
        title: "打开数据来源",
      }, title)
    ),
    h("p", { className: "metric-card__value" }, value),
    detail ? h("p", { className: "metric-card__delta" }, detail) : null
  );
}

function VixCard() {
  const [snapshot, setSnapshot] = React.useState(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    let controller;
    let timeout;
    let inFlight = false;
    async function refresh() {
      if (inFlight) return;
      inFlight = true;
      controller = new AbortController();
      timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const next = await loadVixSnapshot(fetch, { signal: controller.signal });
        if (active) {
          setSnapshot(next);
          setFailed(false);
        }
      } catch (_err) {
        if (active) setFailed(true);
      } finally {
        clearTimeout(timeout);
        inFlight = false;
      }
    }
    refresh();
    const interval = setInterval(refresh, 5 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(interval);
      clearTimeout(timeout);
      controller?.abort();
    };
  }, []);

  if (failed && !snapshot) {
    return h("article", { className: "metric-card" },
      h("p", { className: "metric-card__title" },
        h("a", {
          href: "https://www.brixnation.com/free-vix-widget.html",
          target: "_blank", rel: "noopener noreferrer",
          className: "metric-card__source-link",
        }, "VIX (CBOE) · BrixNation")),
      h("iframe", {
        src: "https://www.brixnation.com/vix-gauge-widget.html",
        title: "BrixNation VIX daily close gauge",
        width: "100%", height: 340,
        style: { border: 0, display: "block" },
      }),
      h("p", { className: "metric-card__delta" }, "Yahoo 行情暂不可用 · 备用组件为日收盘数据")
    );
  }

  return h(MetricCard, {
    title: "VIX (CBOE)",
    value: snapshot ? snapshot.value.toFixed(2) : "--",
    sourceUrl: "https://finance.yahoo.com/quote/%5EVIX/",
    detail: snapshot
      ? `${snapshot.timestamp.slice(0, 16).replace("T", " ")} UTC · Yahoo${failed ? " · 刷新失败" : ""}`
      : "加载中…",
  });
}

function CryptoFearGreedCard() {
  const [snapshot, setSnapshot] = React.useState(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    let controller;
    let timeout;
    async function refresh() {
      controller = new AbortController();
      timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const next = await loadCryptoFearGreed(fetch, { signal: controller.signal });
        if (active) {
          setSnapshot(next);
          setFailed(false);
        }
      } catch (_err) {
        if (active) setFailed(true);
      } finally {
        clearTimeout(timeout);
      }
    }
    refresh();
    const interval = setInterval(refresh, 15 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(interval);
      clearTimeout(timeout);
      controller?.abort();
    };
  }, []);

  const detail = snapshot
    ? `${snapshot.date} (UTC)${failed ? " · 刷新失败" : ""}`
    : failed ? "数据加载失败，请打开来源查看" : "加载中…";

  return h(MetricCard, {
    title: "Crypto恐慌/贪婪指数 · Alternative.me",
    value: formatPercent(snapshot?.value),
    sourceUrl: "https://alternative.me/crypto/fear-and-greed-index/",
    detail,
  });
}

export function Metrics({ metrics }) {
  return h(
    React.Fragment,
    null,
    h(
      "section",
      { className: "metrics" },
      h(VixCard),
      h(MetricCard, {
        title: "CNN恐慌/贪婪指数",
        value: formatPercent(metrics?.cnnFearGreed),
        sourceUrl: "https://www.cnn.com/markets/fear-and-greed",
      }),
      h(CryptoFearGreedCard)
    ),
    h(
      "section",
      { className: "tradingview-breadth", "aria-label": "TradingView breadth indicators" },
      breadthWidgets.map((widget) =>
        h(TradingViewCard, { key: widget.symbol, widget })
      )
    )
  );
}
