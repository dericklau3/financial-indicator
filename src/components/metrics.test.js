import { describe, expect, test } from "bun:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Metrics } from "./metrics.js";

describe("Metrics", () => {
  test("renders TradingView breadth widgets below the sentiment cards", () => {
    const html = renderToStaticMarkup(
      React.createElement(Metrics, {
        metrics: {
          vix: 18.43,
          cnnFearGreed: 63,
          cryptoFearGreed: 31,
        },
      })
    );

    expect(html).toContain("VIX (CBOE)");
    expect(html).not.toContain('data-symbol="CBOE:VIX"');
    expect(html).toContain("Alternative.me");
    expect(html).toContain('src="https://www.brixnation.com/vix-gauge-widget.html"');
    expect(html).toContain('src="https://www.coinmoodindex.com/embed/?theme=dark"');
    expect(html).toContain("metric-card__number-window--vix");
    expect(html).toContain("metric-card__number-window--crypto");
    expect(html).toContain("Coin Mood Index");
    expect(html).not.toContain("fear-and-greed-index.png");
    expect(html).not.toContain("proxy.cors.dev");
    expect(html).not.toContain("api.alternative.me");
    expect(html).not.toContain("18.43");
    expect(html).not.toContain("备用缓存");
    expect(html).not.toContain('>31<');
    expect(html).not.toContain('>63<');
    expect(html).toContain('src="https://fearalert.app/embed/fear-greed?theme=dark"');
    expect(html).toContain("metric-card__number-window--cnn");
    expect(html).toContain("FearAlert");
    expect(html).toContain("Nasdaq Comp Stocks Above 20-Day Average");
    expect(html).toContain("S&amp;P 500 Stocks Above 20-Day Average");
    expect(html).toContain("S&amp;P 500 Stocks Above 50-Day Average");
    expect(html).toContain('data-symbol="INDEX:NCTW"');
    expect(html).toContain('data-symbol="INDEX:S5TW"');
    expect(html).toContain('data-symbol="INDEX:S5FI"');
  });
});
