import { viewerCount } from "../domain/camera";
import { useI18n } from "../i18n/LanguageContext";
import { useStore } from "../store/AppContext";
import type { Stall } from "../types";

const pad = (n: number) => String(n).padStart(2, "0");

function Scene({ stall }: { stall: Stall }) {
  return (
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
  );
}

/** Khung camera bếp (mô phỏng): nhãn "Trực tiếp", đồng hồ chạy theo giây, số người đang xem. */
export function KitchenCamera({ stall }: { stall: Stall }) {
  const { t, tx, date } = useI18n();
  const { now } = useStore();
  const clock = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  return (
    <div className="camera" style={{ ["--stall" as string]: stall.color }}>
      <Scene stall={stall} />
      <div className="camera-scan" aria-hidden />
      <div className="camera-live">
        <span className="dot" />
        {t("camera.live")}
      </div>
      <time className="camera-clock" dateTime={now.toISOString()}>
        {date(now)} {clock}
      </time>
      <div className="camera-viewers">👁 {t("camera.viewers", { n: viewerCount(stall.id, now) })}</div>
      <div className="camera-name">
        CAM-{stall.code}1 · {tx(stall.name)}
      </div>
      <div className="camera-sim">{t("camera.simulated")}</div>
    </div>
  );
}

/** Ảnh camera nhỏ trên danh sách quầy. */
export function MiniCamera({ stall }: { stall: Stall }) {
  const { t } = useI18n();
  return (
    <div className="camera camera-mini" style={{ ["--stall" as string]: stall.color }} title={t("camera.simulated")}>
      <Scene stall={stall} />
      <div className="camera-scan" aria-hidden />
      <div className="camera-live">
        <span className="dot" />
      </div>
    </div>
  );
}
