import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import LoadingButton from "@mui/lab/LoadingButton";

export function Actions({ busy, onSave }: { busy: boolean; onSave: () => void }) {
  return (
    <>
      <Button variant="contained" onClick={onSave}>ذخیره</Button>
      <Button variant="outlined" size="large" fullWidth>بیشتر</Button>
      <Button variant="text" color="error" href="/delete">حذف</Button>
      <Button color="secondary" disabled>غیرفعال</Button>
      <LoadingButton loading={busy} variant="contained">ارسال</LoadingButton>
      <IconButton aria-label="بستن" size="small" onClick={onSave}>×</IconButton>
      <Button component="span" variant="contained" color="warning">هشدار</Button>
    </>
  );
}
