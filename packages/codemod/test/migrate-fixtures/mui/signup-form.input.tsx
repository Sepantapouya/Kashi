import { useState } from "react";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
} from "@mui/material";

import EmailIcon from "@mui/icons-material/Email";
import LockOutlined from "@mui/icons-material/LockOutlined";
import { Visibility, VisibilityOff } from "@mui/icons-material";

const fieldStyles = {
  "& .MuiOutlinedInput-root": { borderRadius: "12px" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#7C3AED" },
};

export function SignupForm({ errors, submitted }: { errors: Record<string, string>; submitted: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <Paper sx={{ p: { xs: 3, sm: 4 }, borderRadius: "24px" }}>
      <Stack spacing={2}>
        <TextField
          label="ایمیل"
          fullWidth
          error={submitted && !!errors.email}
          helperText={submitted ? errors.email : ""}
          sx={fieldStyles}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <EmailIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          label="رمز عبور"
          type={show ? "text" : "password"}
          error={submitted && !!errors.password}
          helperText={submitted ? errors.password : "حداقل ۸ کاراکتر"}
          sx={fieldStyles}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <LockOutlined fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShow(!show)} edge="end">
                    {show ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        <Button variant="contained" sx={{ borderRadius: "12px", "&:hover": { background: "#6D28D9" } }}>
          ثبت‌نام
        </Button>
        <Box sx={{ display: { xs: "none", md: "block" } }}>فقط دسکتاپ</Box>
      </Stack>
    </Paper>
  );
}
