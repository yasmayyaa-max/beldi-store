import Link from "next/link";
import { Logo } from "@/components/Brand";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-[720px] flex-col items-center px-5 py-28 text-center">
      <Logo size={72} className="text-green" />
      <h1 className="display mt-8 text-[clamp(2.1rem,5vw,3.25rem)] leading-tight text-green">
        الصفحة غير موجودة
      </h1>
      <p className="mt-4 text-[1.05rem] leading-relaxed text-ink/75">
        الصفحة اللي بغيتو ما كايناش. يمكنكم الرجوع للرئيسية أو تصفح جميع المنتجات البلدية.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn btn-green">
          الصفحة الرئيسية
        </Link>
        <Link href="/products" className="btn btn-outline">
          جميع المنتجات
        </Link>
      </div>
    </section>
  );
}
