import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Link, NavLink, useLocation, useParams, withRoute } from "../../src/compat/router";

function Probe() {
  const { pathname } = useLocation();
  const { id } = useParams<{ id: string }>();
  return <span data-path={pathname} data-id={id}><Link to="/docs/pda" className="x">PDA</Link><NavLink to="/docs">Docs</NavLink></span>;
}

describe("react-router-dom shim", () => {
  it("renders Link as a plain anchor and passes route data through withRoute", () => {
    const Routed = withRoute(Probe);
    const html = renderToStaticMarkup(<Routed route={{ pathname: "/docs/alpenglow", params: { id: "alpenglow" } }} />);
    expect(html).toContain('href="/docs/pda"');
    expect(html).toContain('class="x"');
    expect(html).toContain('data-path="/docs/alpenglow"');
    expect(html).toContain('data-id="alpenglow"');
    expect(html).toContain('aria-current="page"'); // NavLink to /docs is active under /docs/*
  });

  it("supports object `to` values", () => {
    const html = renderToStaticMarkup(<Link to={{ pathname: "/docs", search: "?cat=MEV" }}>x</Link>);
    expect(html).toContain('href="/docs?cat=MEV"');
  });
});
