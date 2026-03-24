import { toast } from "sonner";

export const ADMIN_TOAST_MS = 2000;

export function adminToastSuccess(message: string) {
  return toast.success(message, { duration: ADMIN_TOAST_MS });
}

export function adminToastError(message: string) {
  return toast.error(message, { duration: ADMIN_TOAST_MS });
}
