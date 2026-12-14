import type { ReactNode } from "react";
import frame from "./DevicePreview.module.css";

type FrameProps = { children: ReactNode } & (
  | { name: "Desktop" | "Tablet" | "Phone"; listing?: false }
  | { name: "Phone"; listing: true }
);

export function DeviceFrame({ name, children, listing }: FrameProps) {
  return (
    <div className={listing ? `${frame.stage} ${frame.listing}` : frame.stage} data-device={name}>
      <div className={frame.hardware}>
        <div className={frame.rim}>
          <div className={frame.glass}>
            <span className={frame.camera} aria-hidden="true" />
            {children}
          </div>
        </div>
        {name === "Desktop" ? (
          <div className={frame.stand} aria-hidden="true" />
        ) : (
          <div className={frame.buttons} aria-hidden="true" />
        )}
        {name === "Tablet" && <div className={frame.stylus} aria-hidden="true" />}
      </div>
    </div>
  );
}
