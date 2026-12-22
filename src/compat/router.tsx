// Minimal stand-in for the subset of react-router-dom that SolRef components
// use. Under Astro every page is a real document, so navigation is a plain
// <a href>. Astro's Vite config aliases "react-router-dom" to this module.
//
// Route data (pathname, search, params) comes from a RouteContext that each
// statically rendered view is wrapped in (see withRoute). In the browser,
// islands fall back to window.location.
import {
  createContext, forwardRef, useContext, useMemo, useState, useCallback,
  type AnchorHTMLAttributes, type ComponentType, type ReactNode,
} from "react";

export interface RouteInfo {
  pathname: string;
  search?: string;
  hash?: string;
  params?: Record<string, string>;
}

const RouteContext = createContext<RouteInfo | null>(null);

function currentRoute(ctx: RouteInfo | null): Required<RouteInfo> {
  if (ctx) return { search: "", hash: "", params: {}, ...ctx };
  if (typeof window !== "undefined") {
    return { pathname: window.location.pathname, search: window.location.search, hash: window.location.hash, params: {} };
  }
  return { pathname: "/", search: "", hash: "", params: {} };
}

export function RouteProvider({ route, children }: { route: RouteInfo; children: ReactNode }) {
  return <RouteContext.Provider value={route}>{children}</RouteContext.Provider>;
}

/** Wrap a view so Astro can pass route data as a plain prop. */
export function withRoute<P extends object>(View: ComponentType<P>) {
  function Routed({ route, ...props }: P & { route: RouteInfo }) {
    return (
      <RouteProvider route={route}>
        <View {...(props as P)} />
      </RouteProvider>
    );
  }
  Routed.displayName = `withRoute(${View.displayName ?? View.name ?? "View"})`;
  return Routed;
}

type To = string | { pathname?: string; search?: string; hash?: string };
const href = (to: To) => (typeof to === "string" ? to : `${to.pathname ?? ""}${to.search ?? ""}${to.hash ?? ""}`);

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: To; replace?: boolean; state?: unknown };

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, replace: _replace, state: _state, ...rest }, ref) {
  return <a ref={ref} href={href(to)} {...rest} />;
});

type NavLinkProps = Omit<LinkProps, "className"> & {
  className?: string | ((s: { isActive: boolean; isPending: boolean }) => string);
  end?: boolean;
};

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink({ to, className, end, ...rest }, ref) {
  const { pathname } = useLocation();
  const target = href(to);
  const isActive = end ? pathname === target : pathname === target || pathname.startsWith(`${target}/`);
  const cls = typeof className === "function" ? className({ isActive, isPending: false }) : className;
  return <Link ref={ref} to={to} className={cls} aria-current={isActive ? "page" : undefined} {...rest} />;
});

export function useLocation() {
  const { pathname, search, hash } = currentRoute(useContext(RouteContext));
  return { pathname, search, hash, state: null, key: "static" };
}

export function useParams<T extends Record<string, string>>() {
  return currentRoute(useContext(RouteContext)).params as Partial<T>;
}

export function useNavigate() {
  return useCallback((to: To | number) => {
    if (typeof window === "undefined") return;
    if (typeof to === "number") window.history.go(to);
    else window.location.assign(href(to));
  }, []);
}

export function useSearchParams(): [URLSearchParams, (next: URLSearchParams | Record<string, string>, opts?: { replace?: boolean }) => void] {
  const ctx = useContext(RouteContext);
  const [search, setSearch] = useState(() => currentRoute(ctx).search);
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const set = useCallback((next: URLSearchParams | Record<string, string>, _opts?: { replace?: boolean }) => {
    const value = next instanceof URLSearchParams ? next : new URLSearchParams(next);
    const qs = value.toString();
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
    }
    setSearch(qs ? `?${qs}` : "");
  }, []);
  return [params, set];
}

// Router containers are no-ops: each Astro page is its own document.
export const BrowserRouter = ({ children }: { children: ReactNode }) => <>{children}</>;
