import { useEffect } from "react";
import { applyPageSeo } from "./applySeo";
import { resolvePageSeo } from "./pages";

type SeoHeadProps = {
  pathname: string;
};

export default function SeoHead({ pathname }: SeoHeadProps) {
  useEffect(() => {
    applyPageSeo(resolvePageSeo(pathname), pathname);
  }, [pathname]);

  return null;
}
