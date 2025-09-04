import { Toaster } from "react-hot-toast";

export default function ToastProvider({ children }: any) {
  return (
    <>
      {children}
      <Toaster position="top-right" />
    </>
  );
}
