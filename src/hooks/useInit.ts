import { useEffect, useState } from "react";
import * as DataService from "@/services/data";

export function useInit() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      await DataService.seedDemoData();
      if (mounted) setReady(true);
    }
    init();
    return () => { mounted = false; };
  }, []);

  return ready;
}
