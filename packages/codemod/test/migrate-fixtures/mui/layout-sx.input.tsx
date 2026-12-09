import { Box, Stack, Typography, Container } from "@mui/material";

export function Layout() {
  return (
    <Container maxWidth="md">
      <Box sx={{ p: 2, mt: 1, bgcolor: "background.paper", borderRadius: 2, color: "text.secondary", width: 1 / 2 }}>
        <Typography variant="h4" component="h1" gutterBottom>عنوان</Typography>
        <Typography variant="body2" color="text.secondary">متن</Typography>
      </Box>
      <Stack spacing={1} sx={{ "&:hover": { opacity: 0.8 } }}>
        <Box component="span" sx={{ display: { xs: "none", md: "block" } }}>پاسخ‌گرا</Box>
      </Stack>
    </Container>
  );
}
