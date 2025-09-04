export default function StudentFeedback({ feedbacks }) {
  return (
    <div className="mt-4">
      <h3 className="font-bold">Feedback</h3>
      {feedbacks.length === 0 ? (
        <p>No feedback yet</p>
      ) : (
        feedbacks.map((f) => (
          <div key={f.id} className="border p-2 mt-2 rounded">
            <p>
              <strong>Teacher:</strong> {f.teacher.name}
            </p>
            <p>{f.comment}</p>
            <p className="text-xs text-gray-500">
              {new Date(f.createdAt).toLocaleString()}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
