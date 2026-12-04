import { formatWorkoutDetail } from "../data/recommendData";

// 운동 삭제 + 내 루틴 삭제 + 1RM 목표 삭제 + 비회원/로그아웃 확인 공용 모달
function ConfirmModal({
    config,
    targetItem,
    onConfirm,
    onCancel
}) {
    const active = config || (targetItem
        ? {
              title: "이 기록을 삭제할까요?",
              itemName: targetItem.name,
              itemDetail: formatWorkoutDetail(targetItem),
              confirmLabel: "삭제하기",
              tone: "danger"
          }
        : null);

    if (!active) return null;

    const handleConfirm = () => {
        if (typeof active.onConfirm === "function") {
            active.onConfirm();
        } else {
            onConfirm?.();
        }
    };

    const isDanger = active.tone !== "primary";

    return (
        <div className="modal-backdrop" onClick={onCancel}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <h3>{active.title}</h3>
                {active.description && (
                    <p className="modal-desc">{active.description}</p>
                )}
                {(active.itemName || active.itemDetail) && (
                    <div className="modal-record-preview">
                        {active.itemName && <strong>{active.itemName}</strong>}
                        {active.itemDetail && <span>{active.itemDetail}</span>}
                    </div>
                )}
                <div className="modal-actions">
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={onCancel}
                    >
                        {active.cancelLabel || "취소"}
                    </button>
                    <button
                        type="button"
                        className={isDanger ? "btn-danger" : "btn-primary-modal"}
                        onClick={handleConfirm}
                    >
                        {active.confirmLabel || "확인"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;
