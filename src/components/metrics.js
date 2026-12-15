import React from "react";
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

function EmbeddedMetricCard({ title, sourceUrl, provider, providerUrl, variant, widgetUrl, widgetTitle, width, height }) {
  return h(
    "article",
    { className: "metric-card metric-card--embed" },
    h("p", { className: "metric-card__title" },
      h("a", {
        href: sourceUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "metric-card__source-link",
      }, title),
      provider ? h(React.Fragment, null, " · ", h("a", {
        href: providerUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "metric-card__source-link",
      }, provider)) : null
    ),
    h("div", { className: "metric-card__number-window metric-card__number-window--" + variant },
      h("iframe", {
        src: widgetUrl,
        title: widgetTitle,
        width,
        height,
        className: "metric-card__number-frame",
        scrolling: "no",
      })
    )
  );
}

function VixCard() {
  return h(EmbeddedMetricCard, {
    title: "VIX (CBOE) · BrixNation",
    sourceUrl: "https://www.brixnation.com/free-vix-widget.html",
    variant: "vix",
    widgetUrl: "https://www.brixnation.com/vix-gauge-widget.html",
    widgetTitle: "VIX daily close — BrixNation",
    width: 340,
    height: 380,
  });
}

function CryptoFearGreedCard() {
  return h(EmbeddedMetricCard, {
    title: "Crypto恐慌/贪婪指数 · Alternative.me",
    sourceUrl: "https://alternative.me/crypto/fear-and-greed-index/",
    provider: "Coin Mood Index",
    providerUrl: "https://www.coinmoodindex.com/widget/",
    variant: "crypto",
    widgetUrl: "https://www.coinmoodindex.com/embed/?theme=dark",
    widgetTitle: "Crypto Fear & Greed Index — Coin Mood Index, data by Alternative.me",
    width: 340,
    height: 270,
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
