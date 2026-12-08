import { useState } from "react";
import {
  Box,
} from "@mui/material";

import { IconMail, IconLock, IconEyeOff, IconEye } from "@kashi-ui/icons/react";
import { Input, Button, Card } from "@kashi-ui/react";

export function SignupForm({ errors, submitted }: { errors: Record<string, string>; submitted: boolean }) {
  const [show, setShow] = useState(false);
  // TODO(kashi-migrate): sx.p: فقط مقدار پایه (xs) نوشته شد؛ نقطه‌های شکست دیگر را با media query در CSS بنویسید: p: { xs: 3, sm: 4 }
  return (
    <Card style={{ padding: "var(--k-space-6)", borderRadius: "24px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--k-space-4)" }}>
        <Input
          label="ایمیل"
          addonStart={<IconMail style={{ color: "var(--k-text-tertiary)" }} />}
          error={submitted ? errors.email : undefined}
        />
        <Input
          label="رمز عبور"
          type={show ? "text" : "password"}
          addonStart={<IconLock />}
          addonEnd={<Button onClick={() => setShow(!show)} iconOnly variant="tertiary" aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"} aria-pressed={show}>
                    {show ? <IconEyeOff /> : <IconEye />}
                  </Button>}
          error={submitted ? errors.password : undefined}
          hint={submitted ? undefined : "حداقل ۸ کاراکتر"}
          revealable={false}
        />
        {/* TODO(kashi-migrate): sx: حالت «&:hover» در style درون‌خطی ممکن نیست؛ با className و CSS بنویسید: "&:hover": { background: "#6D28D9" } */}
        <Button variant="primary" style={{ borderRadius: "12px" }}>
          ثبت‌نام
        </Button>
        {/* TODO(kashi-migrate): <Box> تبدیل نشد: sx.display: مقدار واکنش‌گرا (breakpoint) را با media query در CSS بنویسید */}
        <Box sx={{ display: { xs: "none", md: "block" } }}>فقط دسکتاپ</Box>
      </div>
    </Card>
  );
}
