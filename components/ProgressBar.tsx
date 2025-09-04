export default function ProgressBar({ value = 0 }: { value?: number }) {
  return (
    <div className="w-full bg-gray-200 rounded h-4">
      <div
        style={{ width: `${value}%` }}
        className="h-4 bg-green-500 rounded"
      />
    </div>
  );
}
