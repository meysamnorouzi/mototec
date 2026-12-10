import { CardSkeletons } from "@/components/live-notice";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 pt-36">
      <div className="skeleton h-10 w-64 rounded-full" />
      <div className="skeleton mt-4 h-4 w-96 max-w-full rounded-full" />
      <CardSkeletons count={4} className="mt-12 grid-cols-2" />
    </div>
  );
}
