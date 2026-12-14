import { useState } from "react";
import { BottomSheet } from "../components/BottomSheet";
import { StarInput } from "../components/Stars";
import { useToast } from "../components/Toast";
import { findStall } from "../data/sampleData";
import { canReview } from "../domain/orders";
import { isValidScores, SCORE_KEYS } from "../domain/ratings";
import { useI18n } from "../i18n/LanguageContext";
import { navigate, paths } from "../router";
import { useAccount, useStore } from "../store/AppContext";
import type { Review, Scores } from "../types";
import { newId } from "../utils/id";
import { resizeImage } from "../utils/resizeImage";

const MAX_COMMENT = 300;

/** Form đánh giá dạng bottom sheet, mở từ đơn "Đã nhận đồ". */
export function ReviewSheet({ orderId, onClose }: { orderId: string; onClose: () => void }) {
  const { t, tx } = useI18n();
  const { dispatch, now } = useStore();
  const { user, data } = useAccount();
  const toast = useToast();
  const order = data.orders.find((o) => o.id === orderId);
  const stall = order && findStall(order.stallId);

  const [name, setName] = useState(user?.displayName ?? "");
  const [scores, setScores] = useState<Partial<Scores>>({});
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState<{ dataUrl: string; bytes: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!order || !stall || !canReview(order, now)) {
    return (
      <BottomSheet title={t("review.title")} onClose={onClose}>
        <p className="empty">{t("review.notAllowed")}</p>
      </BottomSheet>
    );
  }

  const complete = isValidScores(scores);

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

  const submit = () => {
    if (!isValidScores(scores)) return;
    const review: Review = {
      id: newId("r"),
      stallId: stall.id,
      orderId: order.id,
      reviewer: (name.trim() || user?.displayName || "—").slice(0, 30),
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
    <BottomSheet
      title={t("review.title")}
      onClose={onClose}
      footer={
        <>
          {!complete && <p className="muted small center">{t("review.needAll")}</p>}
          <div className="sheet-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              {t("common.cancel")}
            </button>
            <button type="button" className="btn" disabled={!complete || processing} onClick={submit}>
              {t("review.submit")}
            </button>
          </div>
        </>
      }
    >
      <div className="review-target">
        <span className="big-emoji">{stall.emoji}</span>
        <div>
          <b>{tx(stall.name)}</b>
          <div className="muted small">
            {order.code} · {order.lines.map((l) => `${tx(l.name)}×${l.qty}`).join(", ")}
          </div>
        </div>
      </div>
      <div className="stars-box">
        {SCORE_KEYS.map((k) => (
          <StarInput key={k} label={t(`score.${k}`)} value={scores[k] ?? 0} onChange={(v) => setScores((s) => ({ ...s, [k]: v }))} />
        ))}
      </div>
      <label className="field">
        <span>{t("review.name")}</span>
        <input value={name} maxLength={30} placeholder={user?.displayName} onChange={(e) => setName(e.target.value)} />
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
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={processing}
              onChange={(e) => {
                void onPhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}
    </BottomSheet>
  );
}
