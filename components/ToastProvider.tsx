import { Toaster } from "react-hot-toast";
import React, { PropsWithChildren } from "react";

export default function ToastProvider({ children }: PropsWithChildren) {
  return (
    <>
      {children}
      <Toaster position="top-right" />
    </>
  );
}
