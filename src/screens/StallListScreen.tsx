import { useMemo } from "react";
import { Header } from "../components/Header";
import { MiniCamera } from "../components/KitchenCamera";
import { Stars } from "../components/Stars";
import { STALLS, SAMPLE_REVIEWS } from "../data/sampleData";
import { stallsByHygiene } from "../domain/ratings";
import { useI18n } from "../i18n/LanguageContext";
import { paths } from "../router";
import { useStore } from "../store/AppContext";

export function StallListScreen() {
  const { t, tx } = useI18n();
  const { state } = useStore();
  const list = useMemo(() => stallsByHygiene(STALLS, [...state.reviews, ...SAMPLE_REVIEWS]), [state.reviews]);

  return (
    <>
      <Header title={t("stalls.title")} />
      <main className="screen">
        <p className="note">🧼 {t("stalls.sortNote")}</p>
        <ul className="stall-list">
          {list.map(({ stall, summary }, i) => (
            <li key={stall.id}>
              <a className="stall-card" href={paths.stall(stall.id)} style={{ ["--stall" as string]: stall.color }}>
                <MiniCamera stall={stall} />
                <div className="stall-info">
                  <div className="stall-name">
                    <span className="rank">{i + 1}</span>
                    {stall.emoji} {tx(stall.name)}
                  </div>
                  <div className="muted small">
                    {tx(stall.genre)} · {t("stalls.open")} {stall.openHours}
                  </div>
                  <div className="stall-rating">
                    <Stars value={summary.overall} />
                    <span className="small">
                      {summary.overall.toFixed(1)} ({summary.count} {t("common.reviews")})
                    </span>
                  </div>
                </div>
                <div className="hygiene" title={t("stalls.hygiene")}>
                  <span className="hygiene-label">{t("stalls.hygiene")}</span>
                  <span className="hygiene-score">{summary.count ? summary.hygiene.toFixed(1) : "–"}</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
