interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

export default function FeedbackModal({
  open,
  onClose,
  onSubmit,
}: FeedbackModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center">
      <div className="bg-white p-4 rounded w-full max-w-md">
        <h3 className="font-semibold mb-2">Feedback</h3>
        <textarea className="w-full border rounded h-28 mb-2" />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-3 py-1 border rounded">
            Close
          </button>
          <button
            onClick={onSubmit}
            className="px-3 py-1 bg-blue-600 text-white rounded"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
