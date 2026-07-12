import { useEffect } from "react";
import { toast } from "sonner";

/** Mounted once at the app root. Turns silent localStorage failures into a visible warning. */
export function StorageFailureToast() {
  useEffect(() => {
    const onFail = () => {
      toast.error("Couldn't save", {
        description: "Your browser's storage is full. Free up space (Settings → delete old projects/uploads) so new changes keep saving.",
        duration: 8000,
      });
    };
    window.addEventListener("inkforge:save-failed", onFail);
    return () => window.removeEventListener("inkforge:save-failed", onFail);
  }, []);
  return null;
}
