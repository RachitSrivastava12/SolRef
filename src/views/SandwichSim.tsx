import type { ReactNode } from "react";
import Layout from "../components/Layout";
import SandwichSimBody from "../components/SandwichSimBody";

export default function SandwichSim({ body }: { body?: ReactNode } = {}) {
  return <Layout>{body ?? <SandwichSimBody />}</Layout>;
}
