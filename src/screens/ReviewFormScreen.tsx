import { useState, type FormEvent } from "react";
import { Header } from "../components/Header";
import { StarInput } from "../components/Stars";
import { useToast } from "../components/Toast";
import { findStall } from "../data/sampleData";
import { canReview } from "../domain/orders";
import { isValidScores, SCORE_KEYS } from "../domain/ratings";
import { useI18n } from "../i18n/LanguageContext";
import { navigate, paths } from "../router";
import { useStore } from "../store/AppContext";
import type { Review, Scores } from "../types";
import { newId } from "../utils/id";
import { resizeImage } from "../utils/resizeImage";

const MAX_COMMENT = 300;

export function ReviewFormScreen({ orderId }: { orderId: string }) {
  const { t, tx } = useI18n();
  const { state, dispatch, now } = useStore();
  const toast = useToast();
  const order = state.orders.find((o) => o.id === orderId);
  const stall = order && findStall(order.stallId);

  const [name, setName] = useState(state.userName);
  const [scores, setScores] = useState<Partial<Scores>>({});
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState<{ dataUrl: string; bytes: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!order || !stall || !canReview(order, now)) {
    return (
      <>
        <Header title={t("review.title")} back={paths.orders()} />
        <main className="screen empty">
          <p>{t("review.notAllowed")}</p>
          <a className="btn" href={paths.orders()}>
            {t("done.toOrders")}
          </a>
        </main>
      </>
    );
  }

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      setPhoto(await resizeImage(file));
    } catch {
      setError(t("review.photoError"));
    } finally {
      setProcessing(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError(t("review.nameRequired"));
    if (!isValidScores(scores)) return setError(t("review.required"));
    const review: Review = {
      id: newId("r"),
      stallId: stall.id,
      orderId: order.id,
      reviewer: name.trim().slice(0, 30),
      createdAt: new Date().toISOString(),
      scores,
      comment: comment.trim() || undefined,
      photo: photo?.dataUrl,
    };
    dispatch({ type: "review/add", review });
    toast(t("review.thanks"), "success");
    navigate(paths.stall(stall.id, "reviews"), true);
  };

  return (
    <>
      <Header title={t("review.title")} back={paths.orders()} />
      <main className="screen">
        <form className="review-form" onSubmit={submit} noValidate>
          <div className="card review-target">
            <span className="big-emoji">{stall.emoji}</span>
            <div>
              <b>{tx(stall.name)}</b>
              <div className="muted small">
                {order.code} · {order.lines.map((l) => `${tx(l.name)}×${l.qty}`).join(", ")}
              </div>
            </div>
          </div>

          <section className="card">
            {SCORE_KEYS.map((k) => (
              <StarInput key={k} label={t(`score.${k}`)} value={scores[k] ?? 0} onChange={(v) => setScores((s) => ({ ...s, [k]: v }))} />
            ))}
          </section>

          <section className="card">
            <label className="field">
              <span>{t("review.name")}</span>
              <input value={name} maxLength={30} placeholder={t("review.namePh")} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="field">
              <span>
                {t("review.comment")} <span className="muted small">{comment.length}/{MAX_COMMENT}</span>
              </span>
              <textarea rows={3} value={comment} maxLength={MAX_COMMENT} placeholder={t("review.commentPh")} onChange={(e) => setComment(e.target.value)} />
            </label>
            <div className="field">
              <span>{t("review.photo")}</span>
              {photo ? (
                <div className="photo-preview">
                  <img src={photo.dataUrl} alt="" />
                  <div>
                    <div className="muted small">{t("review.photoSize", { kb: Math.round(photo.bytes / 1024) })}</div>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPhoto(null)}>
                      🗑 {t("review.removePhoto")}
                    </button>
                  </div>
                </div>
              ) : (
                <label className="photo-pick">
                  📷 {processing ? t("review.processing") : t("review.addPhoto")}
                  <input type="file" accept="image/*" hidden disabled={processing} onChange={(e) => { void onPhoto(e.target.files?.[0]); e.target.value = ""; }} />
                </label>
              )}
            </div>
          </section>

          {error && (
            <div className="alert" role="alert">
              {error}
            </div>
          )}
          <button type="submit" className="btn btn-block btn-lg" disabled={processing}>
            {t("review.submit")}
          </button>
        </form>
      </main>
    </>
  );
}
