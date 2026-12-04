import { useEffect, useRef, useState } from "react";

function BottomSheet({ isOpen, onClose, title, subtitle, footer, children }) {
    const [dragY, setDragY] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const sheetIdRef = useRef(`sheet_${Math.random().toString(36).slice(2)}`);
    const activeRef = useRef(false);
    const onCloseRef = useRef(onClose);
    const dragStartRef = useRef({ y: 0, time: 0 });
    const dragYRef = useRef(0);

    onCloseRef.current = onClose;

    useEffect(() => {
        if (!isOpen) {
            setDragY(0);
            setIsDragging(false);
            dragYRef.current = 0;
            return undefined;
        }

        const sheetId = sheetIdRef.current;
        activeRef.current = true;

        // 배경 스크롤 잠금
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        // 안드로이드/브라우저 뒤로가기 가로채기용 히스토리 스택 추가
        if (window.history.state?.__sheetId !== sheetId) {
            window.history.pushState(
                { ...(window.history.state || {}), __sheetId: sheetId },
                ""
            );
        }

        const handlePopState = () => {
            if (activeRef.current && window.history.state?.__sheetId !== sheetId) {
                activeRef.current = false;
                onCloseRef.current?.();
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                onCloseRef.current?.();
            }
        };

        window.addEventListener("popstate", handlePopState);
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            activeRef.current = false;
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("popstate", handlePopState);
            window.removeEventListener("keydown", handleKeyDown);

            // X 버튼·저장·스와이프로 닫힌 경우 쌓아둔 가상 히스토리 정리
            setTimeout(() => {
                if (
                    !activeRef.current &&
                    window.history.state?.__sheetId === sheetId
                ) {
                    window.history.back();
                }
            }, 0);
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const handleTouchStart = (e) => {
        if (e.target.closest("button")) return;
        dragStartRef.current = {
            y: e.touches[0].clientY,
            time: Date.now()
        };
        dragYRef.current = 0;
        setIsDragging(true);
    };

    const handleTouchMove = (e) => {
        if (!isDragging) return;
        const delta = e.touches[0].clientY - dragStartRef.current.y;
        const clamped = delta > 0 ? delta : 0;
        dragYRef.current = clamped;
        setDragY(clamped);
    };

    const handleTouchEnd = () => {
        if (!isDragging) return;
        const moved = dragYRef.current;
        const elapsed = Math.max(1, Date.now() - dragStartRef.current.time);
        const velocity = moved / elapsed;

        setIsDragging(false);
        dragYRef.current = 0;
        setDragY(0);

        // 80px 이상 당기거나 빠르게 아래로 스와이프하면 닫기
        if (moved >= 80 || (moved >= 40 && velocity > 0.45)) {
            onCloseRef.current?.();
        }
    };

    return (
        <div className="sheet-backdrop" onClick={onClose}>
            <div
                className={`sheet-panel ${isDragging ? "dragging" : ""}`}
                style={
                    dragY > 0
                        ? { transform: `translateY(${dragY}px)` }
                        : undefined
                }
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="sheet-drag-zone"
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    onTouchCancel={handleTouchEnd}
                >
                    <div className="sheet-handle" />
                    <div className="sheet-header">
                        <div className="sheet-title-wrap">
                            <h2>{title}</h2>
                            {subtitle && (
                                <span className="sheet-subtitle">{subtitle}</span>
                            )}
                        </div>
                        <button
                            type="button"
                            className="icon-close-btn"
                            onClick={onClose}
                            aria-label="닫기"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                <div className="sheet-body">{children}</div>

                {footer && <div className="sheet-footer">{footer}</div>}
            </div>
        </div>
    );
}

export default BottomSheet;