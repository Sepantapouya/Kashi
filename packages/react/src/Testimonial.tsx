"use client";

import type { ReactNode } from "react";
import { Avatar } from "./Avatar.js";
import { cx } from "./cx.js";
import { Rating } from "./Rating.js";

export interface TestimonialProps {
  /** متن نظر */
  children: ReactNode;
  name: string;
  /** سمت و شرکت، مثل «مدیر محصول، ترب» */
  role?: ReactNode;
  /** نشانی عکس؛ بدون آن حروف اول نام، و null یعنی بدون آواتار */
  avatar?: string | null;
  /** ۰ تا ۵ */
  rating?: number;
  /** نشان شرکت بالای نظر */
  logo?: ReactNode;
  /** صفحهٔ اصل نظر */
  href?: string;
  /** «plain» بدون کادر، «large» نقل‌قول درشت وسط صفحه @default "card" */
  variant?: "card" | "plain" | "large";
  className?: string;
}

/** نظر مشتری با نام، سمت و امتیاز؛ نشانه‌گذاری نقل‌قول واقعی دارد */
export function Testimonial({ children, name, role, avatar, rating, logo, href, variant = "card", className }: TestimonialProps) {
  return (
    <figure className={cx("k-testimonial", variant !== "card" && `k-testimonial--${variant}`, className)}>
      {logo && <div className="k-testimonial__logo">{logo}</div>}
      {rating !== undefined && <Rating readOnly value={rating} size="sm" />}
      <blockquote className="k-testimonial__quote" cite={href} dir="auto">{typeof children === "string" ? <p>{children}</p> : children}</blockquote>
      <figcaption className="k-testimonial__person">
        {avatar !== null && <span aria-hidden="true"><Avatar name={name} src={avatar} color="auto" /></span>}
        <span className="k-testimonial__who">
          {href ? <a className="k-testimonial__name" href={href}>{name}</a> : <span className="k-testimonial__name">{name}</span>}
          {role && <span className="k-testimonial__role">{role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
