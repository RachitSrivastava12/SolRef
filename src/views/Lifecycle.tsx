import type { ReactNode } from "react";
import Layout from "../components/Layout";
import LifecycleBody from "../components/LifecycleBody";

export default function Lifecycle({ body }: { body?: ReactNode } = {}) {
  return <Layout>{body ?? <LifecycleBody />}</Layout>;
}
