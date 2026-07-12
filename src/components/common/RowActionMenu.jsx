import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical } from 'lucide-react';

const computePosition = (buttonEl, align) => {
  const rect = buttonEl.getBoundingClientRect();
  return {
    top: rect.bottom + window.scrollY + 6,
    left: (align === 'right' ? rect.right : rect.left) + window.scrollX,
  };
};

// Reusable kebab (three-dot) row action menu. Portaled into document.body so it can never be
// clipped by a table's overflow-hidden/overflow-x-auto wrapper, and positioned from the trigger
// button's own bounding box so it always lands next to the row that opened it.
const RowActionMenu = ({ items, isOpen, onToggle, onClose, align = 'right', label = 'Row actions' }) => {
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [position, setPosition] = useState(null);
  const [visible, setVisible] = useState(false);

  const visibleItems = items.filter((item) => item.visible !== false);

  useLayoutEffect(() => {
    if (isOpen && buttonRef.current) {
      setPosition(computePosition(buttonRef.current, align));
    }
  }, [isOpen, align]);

  // Reset the fade-in flag the moment isOpen flips closed, so the next open starts hidden again
  // (render-time state adjustment, not an effect - see the identical pattern in SessionManager.jsx).
  const [previousIsOpen, setPreviousIsOpen] = useState(isOpen);
  if (previousIsOpen !== isOpen) {
    setPreviousIsOpen(isOpen);
    if (!isOpen) {
      setVisible(false);
    }
  }

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const raf = window.requestAnimationFrame(() => setVisible(true));
    return () => window.cancelAnimationFrame(raf);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (buttonRef.current?.contains(event.target) || menuRef.current?.contains(event.target)) {
        return;
      }
      onClose();
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleReposition = () => {
      if (buttonRef.current) {
        setPosition(computePosition(buttonRef.current, align));
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [isOpen, onClose, align]);

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        ref={buttonRef}
        onClick={onToggle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={label}
        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && position
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              style={{
                position: 'absolute',
                top: position.top,
                left: position.left,
                transform: align === 'right' ? 'translateX(-100%)' : undefined,
              }}
              className={`z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg transition duration-150 ease-out ${
                visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
              }`}
            >
              {visibleItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onClose();
                    item.onClick();
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                    item.destructive ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.icon ? <item.icon size={15} /> : null}
                  {item.label}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
};

export default RowActionMenu;
