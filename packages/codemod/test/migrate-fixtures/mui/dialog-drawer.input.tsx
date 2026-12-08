import { useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button, Drawer, Typography } from "@mui/material";

export function Overlays() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  return (
    <>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>ویرایش</DialogTitle>
        <DialogContent>
          <DialogContentText>تغییرها ذخیره شوند؟</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>نه</Button>
          <Button variant="contained" onClick={() => setOpen(false)}>بله</Button>
        </DialogActions>
      </Dialog>
      <Drawer anchor="right" open={menu} onClose={() => setMenu(false)}>
        <Typography variant="h6">منو</Typography>
        <p>پیوندها</p>
      </Drawer>
    </>
  );
}
