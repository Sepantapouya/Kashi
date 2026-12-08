import { useState } from "react";
import { Button, Dialog, Drawer } from "@kashi-ui/react";

export function Overlays() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  return (
    <>
      <Dialog open={open} onOpenChange={(open) => { if (!open) setOpen(false); }} title="ویرایش" footer={<>
          <Button onClick={() => setOpen(false)} variant="tertiary">نه</Button>
          <Button onClick={() => setOpen(false)} variant="primary">بله</Button>
        </>}>
        <p>تغییرها ذخیره شوند؟</p>
      </Dialog>
      <Drawer open={menu} onOpenChange={(open) => { if (!open) setMenu(false); }} title="منو">
        <p>پیوندها</p>
      </Drawer>
    </>
  );
}
