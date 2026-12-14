import { useI18n } from "../i18n/LanguageContext";
import { useStore } from "../store/AppContext";
import type { Stall } from "../types";

const pad = (n: number) => String(n).padStart(2, "0");

/** Khung camera bếp (mô phỏng): nhãn "Trực tiếp" + đồng hồ chạy theo giây. */
export function KitchenCamera({ stall }: { stall: Stall }) {
  const { t, tx, date } = useI18n();
  const { now } = useStore();
  const clock = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  return (
    <div className="camera" style={{ ["--stall" as string]: stall.color }}>
      <div className="camera-scene" aria-hidden>
        <div className="camera-hood" />
        <div className="camera-counter">
          <span className="chef">👨‍🍳</span>
          <span className="pot">
            🍲
            <span className="steam s1" />
            <span className="steam s2" />
            <span className="steam s3" />
          </span>
          <span className="dish">{stall.menu[0]?.emoji}</span>
          <span className="chef chef2">👩‍🍳</span>
        </div>
      </div>
      <div className="camera-scan" aria-hidden />
      <div className="camera-live">
        <span className="dot" />
        {t("camera.live")}
      </div>
      <time className="camera-clock" dateTime={now.toISOString()}>
        {date(now)} {clock}
      </time>
      <div className="camera-name">
        CAM-{stall.code}1 · {t("camera.name")} · {tx(stall.name)}
      </div>
    </div>
  );
}
