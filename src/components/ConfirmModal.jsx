import { formatWorkoutDetail } from "../data/recommendData";

function ConfirmModal({ targetItem, onConfirm, onCancel }) {
    if (!targetItem) return null;

    return (
        <div className="modal-backdrop" onClick={onCancel}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <h3>이 기록을 삭제할까요?</h3>
                <div className="modal-record-preview">
                    <strong>{targetItem.name}</strong>
                    <span>{formatWorkoutDetail(targetItem)}</span>
                </div>
                <div className="modal-actions">
                    <button type="button" className="btn-secondary" onClick={onCancel}>
                        취소
                    </button>
                    <button type="button" className="btn-danger" onClick={onConfirm}>
                        삭제하기
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;
